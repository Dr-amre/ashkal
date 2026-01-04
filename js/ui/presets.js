/* ===================================================
   ASHKAL - Presets Manager
   Save, load, and share animation presets
   =================================================== */

(function () {
    'use strict';

    class PresetsManager {
        constructor() {
            this.presets = [];
            this.categories = ['all', 'arabic', 'english', 'artistic', 'kinetic', 'custom'];
            this.builtInPresets = this.getBuiltInPresets();
        }

        /**
         * Initialize presets
         */
        init() {
            this.loadCustomPresets();
            return this;
        }

        /**
         * Get built-in presets
         */
        getBuiltInPresets() {
            return [
                {
                    id: 'arabic-calligraphy',
                    name: 'Arabic Calligraphy',
                    nameAr: 'خط عربي',
                    category: 'arabic',
                    settings: {
                        text: 'بسم الله الرحمن الرحيم',
                        animation: 'calligraphy',
                        fontFamily: 'Amiri',
                        fontSize: 64,
                        speed: 0.5,
                        amplitude: 30,
                        textColor: '#D4AF37',
                        bgColor: '#1a1a2e'
                    }
                },
                {
                    id: 'arabic-wave',
                    name: 'Arabic Wave',
                    nameAr: 'موجة عربية',
                    category: 'arabic',
                    settings: {
                        text: 'أشكال الحروف',
                        animation: 'wave',
                        fontFamily: 'Cairo',
                        fontSize: 80,
                        speed: 1,
                        amplitude: 40,
                        textColor: '#22d3ee',
                        bgColor: '#0c1222'
                    }
                },
                {
                    id: 'neon-nights',
                    name: 'Neon Nights',
                    nameAr: 'ليالي نيون',
                    category: 'artistic',
                    settings: {
                        text: 'NEON',
                        animation: 'neon',
                        fontFamily: 'Space Grotesk',
                        fontSize: 120,
                        speed: 1,
                        amplitude: 50,
                        glow: 30,
                        textColor: '#ff00ff',
                        bgColor: '#0a0a0f'
                    }
                },
                {
                    id: 'matrix-code',
                    name: 'Matrix Code',
                    nameAr: 'كود ماتريكس',
                    category: 'artistic',
                    settings: {
                        text: 'MATRIX',
                        animation: 'matrix',
                        fontFamily: 'Inter',
                        fontSize: 60,
                        speed: 1.5,
                        textColor: '#00ff00',
                        bgColor: '#000000'
                    }
                },
                {
                    id: 'kinetic-bounce',
                    name: 'Kinetic Bounce',
                    nameAr: 'ارتداد حركي',
                    category: 'kinetic',
                    settings: {
                        text: 'BOUNCE',
                        animation: 'bounce',
                        fontFamily: 'Bebas Neue',
                        fontSize: 100,
                        speed: 1.2,
                        amplitude: 80,
                        textColor: '#ffd93d',
                        bgColor: '#1e1e1e'
                    }
                },
                {
                    id: 'glitch-effect',
                    name: 'Digital Glitch',
                    nameAr: 'خلل رقمي',
                    category: 'artistic',
                    settings: {
                        text: 'GLITCH',
                        animation: 'glitch',
                        fontFamily: 'Space Grotesk',
                        fontSize: 90,
                        speed: 2,
                        amplitude: 60,
                        textColor: '#ffffff',
                        bgColor: '#0d1117'
                    }
                },
                {
                    id: 'spiral-dance',
                    name: 'Spiral Dance',
                    nameAr: 'رقصة حلزونية',
                    category: 'kinetic',
                    settings: {
                        text: 'SPIRAL',
                        animation: 'spiral',
                        fontFamily: 'Montserrat',
                        fontSize: 48,
                        speed: 0.8,
                        amplitude: 100,
                        textColor: '#a855f7',
                        bgColor: '#0f0f23'
                    }
                },
                {
                    id: 'gravity-fall',
                    name: 'Gravity Fall',
                    nameAr: 'سقوط الجاذبية',
                    category: 'kinetic',
                    settings: {
                        text: 'GRAVITY',
                        animation: 'gravity',
                        fontFamily: 'Anton',
                        fontSize: 80,
                        speed: 1,
                        amplitude: 100,
                        textColor: '#ff6b6b',
                        bgColor: '#1a1a2e'
                    }
                }
            ];
        }

        /**
         * Load custom presets from localStorage
         */
        loadCustomPresets() {
            try {
                const saved = localStorage.getItem('ashkal-custom-presets');
                if (saved) {
                    const customPresets = JSON.parse(saved);
                    this.presets = [...this.builtInPresets, ...customPresets];
                } else {
                    this.presets = [...this.builtInPresets];
                }
            } catch (e) {
                console.error('Failed to load custom presets:', e);
                this.presets = [...this.builtInPresets];
            }
        }

        /**
         * Save custom preset
         */
        savePreset(name, settings) {
            const preset = {
                id: `custom-${Date.now()}`,
                name: name,
                category: 'custom',
                settings: { ...settings },
                createdAt: Date.now()
            };

            // Add to presets
            this.presets.push(preset);

            // Save to localStorage
            this.saveCustomPresets();

            return preset;
        }

        /**
         * Save custom presets to localStorage
         */
        saveCustomPresets() {
            const customPresets = this.presets.filter(p => p.category === 'custom');
            try {
                localStorage.setItem('ashkal-custom-presets', JSON.stringify(customPresets));
            } catch (e) {
                console.error('Failed to save presets:', e);
            }
        }

        /**
         * Delete custom preset
         */
        deletePreset(id) {
            const index = this.presets.findIndex(p => p.id === id);
            if (index > -1 && this.presets[index].category === 'custom') {
                this.presets.splice(index, 1);
                this.saveCustomPresets();
                return true;
            }
            return false;
        }

        /**
         * Get presets by category
         */
        getByCategory(category) {
            if (category === 'all') {
                return this.presets;
            }
            return this.presets.filter(p => p.category === category);
        }

        /**
         * Get preset by ID
         */
        getById(id) {
            return this.presets.find(p => p.id === id);
        }

        /**
         * Export preset to JSON
         */
        exportPreset(preset) {
            const json = JSON.stringify(preset, null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            link.download = `ashkal-preset-${preset.id}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            URL.revokeObjectURL(url);
        }

        /**
         * Import preset from JSON file
         */
        async importPreset(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const preset = JSON.parse(e.target.result);
                        preset.id = `custom-${Date.now()}`; // Generate new ID
                        preset.category = 'custom';
                        preset.importedAt = Date.now();

                        this.presets.push(preset);
                        this.saveCustomPresets();

                        resolve(preset);
                    } catch (err) {
                        reject(new Error('Invalid preset file'));
                    }
                };
                reader.onerror = () => reject(new Error('Failed to read file'));
                reader.readAsText(file);
            });
        }

        /**
         * Generate shareable URL with preset encoded
         */
        generateShareUrl(settings) {
            const encoded = btoa(JSON.stringify(settings));
            const url = new URL(window.location.href);
            url.searchParams.set('preset', encoded);
            return url.toString();
        }

        /**
         * Load preset from URL
         */
        loadFromUrl() {
            const params = new URLSearchParams(window.location.search);
            const encoded = params.get('preset');

            if (encoded) {
                try {
                    const settings = JSON.parse(atob(encoded));
                    return settings;
                } catch (e) {
                    console.error('Failed to decode URL preset:', e);
                }
            }
            return null;
        }

        /**
         * Copy share link to clipboard
         */
        async copyShareLink(settings) {
            const url = this.generateShareUrl(settings);
            try {
                await navigator.clipboard.writeText(url);
                return true;
            } catch (e) {
                // Fallback for older browsers
                const input = document.createElement('input');
                input.value = url;
                document.body.appendChild(input);
                input.select();
                document.execCommand('copy');
                document.body.removeChild(input);
                return true;
            }
        }
    }

    // Create global instance
    window.PresetsManager = new PresetsManager();

    // Export for module usage
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = PresetsManager;
    }
})();
