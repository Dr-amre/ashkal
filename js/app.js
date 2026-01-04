/* ===================================================
   TOOLIZY - Main Application
   Typography & Motion Graphics Generator
   =================================================== */

(function () {
    'use strict';

    class AshkalApp {
        constructor() {
            this.renderer = null;
            this.controls = null;
            this.storage = null;
            this.presets = null;
            this.recorder = null;
            this.isInitialized = false;
            this.autoSaveInterval = null;
        }

        /**
         * Initialize the application
         */
        async init() {
            console.log('🎨 Ashkal - Typography & Motion Graphics Generator');
            console.log('   Initializing...');

            try {
                // Initialize storage first
                if (window.StorageManager) {
                    this.storage = await window.StorageManager.init();
                    console.log('   ✓ Storage initialized');
                }

                // Initialize presets
                if (window.PresetsManager) {
                    this.presets = window.PresetsManager.init();
                    console.log('   ✓ Presets initialized');
                }

                // Initialize renderer
                const canvas = document.getElementById('mainCanvas');
                if (canvas && typeof Renderer !== 'undefined') {
                    this.renderer = new Renderer(canvas);
                    this.renderer.init();
                    console.log('   ✓ Renderer initialized');
                }

                // Initialize UI controls
                if (window.UIControls && this.renderer) {
                    this.controls = window.UIControls.init(this.renderer);
                    console.log('   ✓ Controls initialized');
                }

                // Initialize export recorder
                if (window.ExportRecorder && canvas) {
                    this.recorder = window.ExportRecorder.init(canvas);
                    console.log('   ✓ Recorder initialized');
                }

                // Setup modals
                this.initModals();

                // Setup auto-save
                this.initAutoSave();

                // Load saved theme
                this.loadTheme();

                // Check for URL preset
                this.loadUrlPreset();

                // Restore auto-save if available
                await this.restoreAutoSave();

                this.isInitialized = true;
                console.log('✨ Ashkal initialized successfully!');

                // Show welcome toast
                this.showToast('Welcome to Ashkal! ✨', 'success');

            } catch (error) {
                console.error('Failed to initialize Ashkal:', error);
                this.showToast('Failed to initialize app', 'error');
            }
        }

        /**
         * Initialize modal handlers
         */
        initModals() {
            // Export Modal
            this.initExportModal();

            // Poetry Modal
            this.initPoetryModal();

            // Close modals on backdrop click
            document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
                backdrop.addEventListener('click', () => {
                    backdrop.closest('.modal')?.classList.remove('active');
                });
            });

            // Close buttons
            document.querySelectorAll('.modal-close').forEach(btn => {
                btn.addEventListener('click', () => {
                    btn.closest('.modal')?.classList.remove('active');
                });
            });
        }

        /**
         * Initialize export modal
         */
        initExportModal() {
            const modal = document.getElementById('exportModal');
            if (!modal) return;

            const exportOptions = modal.querySelectorAll('.export-option');
            const startExportBtn = document.getElementById('startExport');
            const cancelExportBtn = document.getElementById('cancelExport');
            const progressEl = document.getElementById('exportProgress');
            const progressFill = document.getElementById('progressFill');
            const progressText = document.getElementById('progressText');

            let selectedFormat = 'gif';

            // Format selection
            exportOptions.forEach(option => {
                option.addEventListener('click', () => {
                    exportOptions.forEach(o => o.classList.remove('active'));
                    option.classList.add('active');
                    selectedFormat = option.dataset.format;

                    // Show/hide code options
                    const codeFormatSetting = document.getElementById('codeFormatSetting');
                    if (codeFormatSetting) {
                        codeFormatSetting.style.display = selectedFormat === 'code' ? 'block' : 'none';
                    }
                });
            });

            // Start export
            startExportBtn?.addEventListener('click', async () => {
                const duration = parseFloat(document.getElementById('exportDuration')?.value) || 5;
                const quality = document.getElementById('exportQuality')?.value || 'medium';
                const fps = parseInt(document.getElementById('exportFps')?.value) || 30;

                progressEl?.classList.remove('hidden');
                startExportBtn.disabled = true;

                // Setup progress callback
                if (this.recorder) {
                    this.recorder.onProgress = (progress, status) => {
                        if (progressFill) {
                            progressFill.style.width = `${progress * 100}%`;
                        }
                        if (progressText) {
                            progressText.textContent = status || `${Math.round(progress * 100)}%`;
                        }
                    };

                    this.recorder.onComplete = () => {
                        progressEl?.classList.add('hidden');
                        startExportBtn.disabled = false;
                        modal.classList.remove('active');
                        this.showToast('Export complete! 🎉', 'success');
                    };
                }

                try {
                    switch (selectedFormat) {
                        case 'gif':
                            await this.recorder?.exportGIF({ duration, fps, quality });
                            break;
                        case 'mp4':
                        case 'webm':
                            await this.recorder?.recordDuration(duration, { format: selectedFormat, fps, quality });
                            break;
                        case 'png':
                            this.recorder?.exportPNG();
                            modal.classList.remove('active');
                            this.showToast('PNG exported! 📷', 'success');
                            break;
                        case 'svg':
                            const settings = this.controls?.getSettings();
                            this.recorder?.exportSVG(this.renderer?.letters || [],
                                settings?.animation || 'wave', settings);
                            modal.classList.remove('active');
                            this.showToast('SVG exported! 📐', 'success');
                            break;
                        case 'code':
                            const codeSettings = this.controls?.getSettings();
                            codeSettings.codeFormat = document.getElementById('exportCodeFormat')?.value || 'html';
                            this.recorder?.exportCode(codeSettings?.animation || 'wave', codeSettings);
                            modal.classList.remove('active');
                            this.showToast('Code exported! 💻', 'success');
                            break;
                    }
                } catch (error) {
                    console.error('Export failed:', error);
                    this.showToast('Export failed: ' + error.message, 'error');
                    progressEl?.classList.add('hidden');
                    startExportBtn.disabled = false;
                }
            });

            // Cancel export
            cancelExportBtn?.addEventListener('click', () => {
                modal.classList.remove('active');
            });
        }

        /**
         * Initialize poetry modal
         */
        initPoetryModal() {
            const modal = document.getElementById('poetryModal');
            if (!modal) return;

            const styleBtns = modal.querySelectorAll('.style-btn');
            const applyBtn = document.getElementById('applyPoetry');
            const cancelBtn = document.getElementById('cancelPoetry');
            const poetryText = document.getElementById('poetryText');

            let selectedStyle = 'verse';

            // Style selection
            styleBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    styleBtns.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    selectedStyle = btn.dataset.style;
                });
            });

            // Apply poetry
            applyBtn?.addEventListener('click', () => {
                const text = poetryText?.value?.trim();
                if (text) {
                    this.renderer?.setText(text);

                    // Apply calligraphy animation for poetry
                    if (this.controls) {
                        this.controls.selectAnimation('calligraphy');
                    }

                    // Update text direction to RTL
                    document.querySelectorAll('.direction-btn').forEach(btn => {
                        btn.classList.toggle('active', btn.dataset.dir === 'rtl');
                    });
                    this.renderer?.setDirection('rtl');

                    modal.classList.remove('active');
                    this.showToast('📜 Poetry mode applied!', 'success');
                }
            });

            // Cancel
            cancelBtn?.addEventListener('click', () => {
                modal.classList.remove('active');
            });
        }

        /**
         * Initialize auto-save
         */
        initAutoSave() {
            // Auto-save every 30 seconds
            this.autoSaveInterval = setInterval(async () => {
                if (this.storage && this.controls) {
                    const settings = this.controls.getSettings();
                    await this.storage.autoSave(settings);
                }
            }, 30000);

            // Save on page unload
            window.addEventListener('beforeunload', () => {
                if (this.storage && this.controls) {
                    const settings = this.controls.getSettings();
                    // Use sync localStorage as backup
                    localStorage.setItem('ashkal-emergency-save', JSON.stringify(settings));
                }
            });
        }

        /**
         * Restore auto-saved state
         */
        async restoreAutoSave() {
            try {
                // Try IndexedDB first
                if (this.storage) {
                    const autoSave = await this.storage.getAutoSave();
                    if (autoSave && autoSave.settings) {
                        const timeSincesSave = Date.now() - autoSave.timestamp;
                        // Only restore if saved within last hour
                        if (timeSincesSave < 3600000) {
                            this.controls?.applySettings(autoSave.settings);
                            console.log('   ✓ Restored auto-save');
                            return;
                        }
                    }
                }

                // Fallback to localStorage emergency save
                const emergency = localStorage.getItem('ashkal-emergency-save');
                if (emergency) {
                    const settings = JSON.parse(emergency);
                    this.controls?.applySettings(settings);
                    localStorage.removeItem('ashkal-emergency-save');
                    console.log('   ✓ Restored emergency save');
                }
            } catch (e) {
                console.warn('Failed to restore auto-save:', e);
            }
        }

        /**
         * Load saved theme preference
         */
        loadTheme() {
            const saved = localStorage.getItem('ashkal-theme');
            if (saved) {
                document.documentElement.setAttribute('data-theme', saved);

                if (saved === 'light') {
                    document.querySelector('.sun-icon')?.classList.add('hidden');
                    document.querySelector('.moon-icon')?.classList.remove('hidden');
                }
            }
        }

        /**
         * Load preset from URL if present
         */
        loadUrlPreset() {
            if (this.presets) {
                const urlSettings = this.presets.loadFromUrl();
                if (urlSettings) {
                    this.controls?.applySettings(urlSettings);
                    this.showToast('Loaded shared preset! 🔗', 'info');
                }
            }
        }

        /**
         * Show toast notification
         */
        showToast(message, type = 'info') {
            const container = document.getElementById('toastContainer');
            if (!container) return;

            const toast = document.createElement('div');
            toast.className = `toast toast-${type}`;
            toast.innerHTML = `
                <span class="toast-message">${message}</span>
                <button class="toast-close">×</button>
            `;

            // Close button
            toast.querySelector('.toast-close').addEventListener('click', () => {
                toast.classList.add('toast-exit');
                setTimeout(() => toast.remove(), 300);
            });

            container.appendChild(toast);

            // Auto remove after 4 seconds
            setTimeout(() => {
                if (toast.parentElement) {
                    toast.classList.add('toast-exit');
                    setTimeout(() => toast.remove(), 300);
                }
            }, 4000);
        }

        /**
         * Share current design
         */
        async shareDesign() {
            if (this.presets && this.controls) {
                const settings = this.controls.getSettings();
                const success = await this.presets.copyShareLink(settings);
                if (success) {
                    this.showToast('Share link copied! 📋', 'success');
                }
            }
        }

        /**
         * Save current design as preset
         */
        async saveAsPreset(name) {
            if (this.presets && this.controls) {
                const settings = this.controls.getSettings();
                const preset = this.presets.savePreset(name, settings);
                this.showToast(`Preset "${name}" saved! 💾`, 'success');
                return preset;
            }
        }

        /**
         * Cleanup on destroy
         */
        destroy() {
            if (this.autoSaveInterval) {
                clearInterval(this.autoSaveInterval);
            }
            if (this.renderer) {
                this.renderer.destroy();
            }
        }
    }

    // Create global instance
    window.AshkalApp = new AshkalApp();

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.AshkalApp.init();
        });
    } else {
        window.AshkalApp.init();
    }

    // Export for module usage
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = AshkalApp;
    }
})();
