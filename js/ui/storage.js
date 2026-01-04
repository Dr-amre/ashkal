/* ===================================================
   ASHKAL - Storage Manager
   IndexedDB wrapper for projects and settings
   =================================================== */

(function () {
    'use strict';

    class StorageManager {
        constructor() {
            this.dbName = 'AshkalDB';
            this.dbVersion = 1;
            this.db = null;
            this.stores = {
                projects: 'projects',
                settings: 'settings',
                history: 'history'
            };
        }

        /**
         * Initialize IndexedDB
         */
        async init() {
            return new Promise((resolve, reject) => {
                const request = indexedDB.open(this.dbName, this.dbVersion);

                request.onerror = () => {
                    console.error('Failed to open IndexedDB');
                    reject(request.error);
                };

                request.onsuccess = () => {
                    this.db = request.result;
                    resolve(this);
                };

                request.onupgradeneeded = (event) => {
                    const db = event.target.result;

                    // Projects store
                    if (!db.objectStoreNames.contains(this.stores.projects)) {
                        const projectStore = db.createObjectStore(this.stores.projects, {
                            keyPath: 'id'
                        });
                        projectStore.createIndex('name', 'name', { unique: false });
                        projectStore.createIndex('updatedAt', 'updatedAt', { unique: false });
                    }

                    // Settings store
                    if (!db.objectStoreNames.contains(this.stores.settings)) {
                        db.createObjectStore(this.stores.settings, { keyPath: 'key' });
                    }

                    // History store (for undo/redo)
                    if (!db.objectStoreNames.contains(this.stores.history)) {
                        const historyStore = db.createObjectStore(this.stores.history, {
                            keyPath: 'id',
                            autoIncrement: true
                        });
                        historyStore.createIndex('projectId', 'projectId', { unique: false });
                        historyStore.createIndex('timestamp', 'timestamp', { unique: false });
                    }
                };
            });
        }

        // ==================== Projects ====================

        /**
         * Save project
         */
        async saveProject(project) {
            const projectData = {
                id: project.id || `project-${Date.now()}`,
                name: project.name || 'Untitled Project',
                settings: project.settings,
                createdAt: project.createdAt || Date.now(),
                updatedAt: Date.now(),
                thumbnail: project.thumbnail || null
            };

            return this.put(this.stores.projects, projectData);
        }

        /**
         * Get project by ID
         */
        async getProject(id) {
            return this.get(this.stores.projects, id);
        }

        /**
         * Get all projects
         */
        async getAllProjects() {
            return this.getAll(this.stores.projects);
        }

        /**
         * Get recent projects (sorted by updatedAt)
         */
        async getRecentProjects(limit = 10) {
            const projects = await this.getAllProjects();
            return projects
                .sort((a, b) => b.updatedAt - a.updatedAt)
                .slice(0, limit);
        }

        /**
         * Delete project
         */
        async deleteProject(id) {
            return this.delete(this.stores.projects, id);
        }

        // ==================== Settings ====================

        /**
         * Save setting
         */
        async saveSetting(key, value) {
            return this.put(this.stores.settings, { key, value, updatedAt: Date.now() });
        }

        /**
         * Get setting
         */
        async getSetting(key, defaultValue = null) {
            const result = await this.get(this.stores.settings, key);
            return result ? result.value : defaultValue;
        }

        /**
         * Save multiple settings
         */
        async saveSettings(settings) {
            for (const [key, value] of Object.entries(settings)) {
                await this.saveSetting(key, value);
            }
        }

        /**
         * Get all settings
         */
        async getAllSettings() {
            const items = await this.getAll(this.stores.settings);
            const settings = {};
            items.forEach(item => {
                settings[item.key] = item.value;
            });
            return settings;
        }

        // ==================== Auto-save ====================

        /**
         * Auto-save current state
         */
        async autoSave(settings) {
            return this.saveSetting('autosave', {
                settings,
                timestamp: Date.now()
            });
        }

        /**
         * Get auto-saved state
         */
        async getAutoSave() {
            return this.getSetting('autosave');
        }

        /**
         * Clear auto-save
         */
        async clearAutoSave() {
            return this.delete(this.stores.settings, 'autosave');
        }

        // ==================== History ====================

        /**
         * Add history entry
         */
        async addHistory(projectId, state) {
            const entry = {
                projectId,
                state,
                timestamp: Date.now()
            };

            // Keep only last 50 entries per project
            await this.trimHistory(projectId, 50);

            return this.put(this.stores.history, entry);
        }

        /**
         * Get project history
         */
        async getHistory(projectId, limit = 50) {
            return new Promise((resolve, reject) => {
                const transaction = this.db.transaction(this.stores.history, 'readonly');
                const store = transaction.objectStore(this.stores.history);
                const index = store.index('projectId');
                const request = index.getAll(projectId);

                request.onsuccess = () => {
                    const results = request.result
                        .sort((a, b) => b.timestamp - a.timestamp)
                        .slice(0, limit);
                    resolve(results);
                };
                request.onerror = () => reject(request.error);
            });
        }

        /**
         * Trim history to keep only recent entries
         */
        async trimHistory(projectId, maxEntries) {
            const history = await this.getHistory(projectId, 1000);
            if (history.length > maxEntries) {
                const toDelete = history.slice(maxEntries);
                for (const entry of toDelete) {
                    await this.delete(this.stores.history, entry.id);
                }
            }
        }

        // ==================== Core Operations ====================

        /**
         * Put item in store
         */
        put(storeName, item) {
            return new Promise((resolve, reject) => {
                const transaction = this.db.transaction(storeName, 'readwrite');
                const store = transaction.objectStore(storeName);
                const request = store.put(item);

                request.onsuccess = () => resolve(item);
                request.onerror = () => reject(request.error);
            });
        }

        /**
         * Get item from store
         */
        get(storeName, key) {
            return new Promise((resolve, reject) => {
                const transaction = this.db.transaction(storeName, 'readonly');
                const store = transaction.objectStore(storeName);
                const request = store.get(key);

                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
        }

        /**
         * Get all items from store
         */
        getAll(storeName) {
            return new Promise((resolve, reject) => {
                const transaction = this.db.transaction(storeName, 'readonly');
                const store = transaction.objectStore(storeName);
                const request = store.getAll();

                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            });
        }

        /**
         * Delete item from store
         */
        delete(storeName, key) {
            return new Promise((resolve, reject) => {
                const transaction = this.db.transaction(storeName, 'readwrite');
                const store = transaction.objectStore(storeName);
                const request = store.delete(key);

                request.onsuccess = () => resolve(true);
                request.onerror = () => reject(request.error);
            });
        }

        /**
         * Clear all data from store
         */
        clear(storeName) {
            return new Promise((resolve, reject) => {
                const transaction = this.db.transaction(storeName, 'readwrite');
                const store = transaction.objectStore(storeName);
                const request = store.clear();

                request.onsuccess = () => resolve(true);
                request.onerror = () => reject(request.error);
            });
        }

        /**
         * Get storage usage estimate
         */
        async getStorageEstimate() {
            if (navigator.storage && navigator.storage.estimate) {
                return navigator.storage.estimate();
            }
            return { usage: 0, quota: 0 };
        }

        /**
         * Export all data
         */
        async exportAllData() {
            const data = {
                projects: await this.getAllProjects(),
                settings: await this.getAllSettings(),
                exportedAt: Date.now(),
                version: this.dbVersion
            };

            const json = JSON.stringify(data, null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            link.download = `ashkal-backup-${Date.now()}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            URL.revokeObjectURL(url);
        }

        /**
         * Import data from backup
         */
        async importData(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = async (e) => {
                    try {
                        const data = JSON.parse(e.target.result);

                        // Import projects
                        if (data.projects) {
                            for (const project of data.projects) {
                                project.id = `imported-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                                project.importedAt = Date.now();
                                await this.saveProject(project);
                            }
                        }

                        // Import settings (optional, don't overwrite existing)
                        if (data.settings) {
                            for (const [key, value] of Object.entries(data.settings)) {
                                const existing = await this.getSetting(key);
                                if (!existing) {
                                    await this.saveSetting(key, value);
                                }
                            }
                        }

                        resolve({
                            projectsImported: data.projects?.length || 0,
                            settingsImported: Object.keys(data.settings || {}).length
                        });
                    } catch (err) {
                        reject(new Error('Invalid backup file'));
                    }
                };
                reader.onerror = () => reject(new Error('Failed to read file'));
                reader.readAsText(file);
            });
        }
    }

    // Create global instance
    window.StorageManager = new StorageManager();

    // Export for module usage
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = StorageManager;
    }
})();
