/* ===================================================
   ASHKAL - UI Controls Handler
   All sidebar and toolbar control bindings
   =================================================== */

(function () {
    'use strict';

    class UIControls {
        constructor() {
            this.renderer = null;
            this.elements = {};
            this.boundHandlers = {};
        }

        /**
         * Initialize controls with renderer instance
         */
        init(renderer) {
            this.renderer = renderer;
            this.cacheElements();
            this.bindEvents();
            this.initializeValues();
            return this;
        }

        /**
         * Cache DOM elements for performance
         */
        cacheElements() {
            this.elements = {
                // Text Input
                textInput: document.getElementById('textInput'),
                directionBtns: document.querySelectorAll('.direction-btn'),

                // Animation Grid
                animationGrid: document.getElementById('animationGrid'),
                animationCards: document.querySelectorAll('.animation-card'),

                // Sliders
                speedSlider: document.getElementById('speedSlider'),
                speedValue: document.getElementById('speedValue'),
                amplitudeSlider: document.getElementById('amplitudeSlider'),
                amplitudeValue: document.getElementById('amplitudeValue'),
                frequencySlider: document.getElementById('frequencySlider'),
                frequencyValue: document.getElementById('frequencyValue'),
                fontSizeSlider: document.getElementById('fontSizeSlider'),
                fontSizeValue: document.getElementById('fontSizeValue'),
                spacingSlider: document.getElementById('spacingSlider'),
                spacingValue: document.getElementById('spacingValue'),
                glowSlider: document.getElementById('glowSlider'),
                glowValue: document.getElementById('glowValue'),
                weightSlider: document.getElementById('weightSlider'),
                weightValue: document.getElementById('weightValue'),

                // Colors
                textColor: document.getElementById('textColor'),
                bgColor: document.getElementById('bgColor'),
                accentColor: document.getElementById('accentColor'),
                colorPresets: document.querySelectorAll('.color-preset'),

                // Font
                fontSelect: document.getElementById('fontSelect'),

                // Actions
                playPauseBtn: document.getElementById('playPauseBtn'),
                resetBtn: document.getElementById('resetBtn'),

                // Toolbar
                fullscreenBtn: document.getElementById('fullscreenBtn'),
                gridBtn: document.getElementById('gridBtn'),
                themeToggle: document.getElementById('themeToggle'),
                exportBtn: document.getElementById('exportBtn'),
                zoomIn: document.getElementById('zoomIn'),
                zoomOut: document.getElementById('zoomOut'),
                zoomValue: document.getElementById('zoomValue'),

                // Sidebar
                sidebarToggle: document.getElementById('sidebarToggle'),
                sidebar: document.getElementById('sidebar'),

                // Special Modes
                inspireBtn: document.getElementById('inspireBtn'),
                poetryBtn: document.getElementById('poetryBtn'),
                logoBtn: document.getElementById('logoBtn'),
                kidsBtn: document.getElementById('kidsBtn'),
                audioBtn: document.getElementById('audioBtn'),

                // Canvas
                canvasContainer: document.getElementById('canvasContainer'),

                // Visual Effects
                styleCards: document.querySelectorAll('.style-card'),
                bgSelect: document.getElementById('bgSelect')
            };
        }

        /**
         * Bind all event listeners
         */
        bindEvents() {
            // Text Input
            this.elements.textInput?.addEventListener('input', (e) => {
                this.renderer.setText(e.target.value);
            });

            // Direction buttons
            this.elements.directionBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    this.elements.directionBtns.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.renderer.setDirection(btn.dataset.dir);
                });
            });

            // Animation cards
            this.elements.animationCards.forEach(card => {
                card.addEventListener('click', () => {
                    this.elements.animationCards.forEach(c => c.classList.remove('active'));
                    card.classList.add('active');
                    this.renderer.setAnimation(card.dataset.animation);
                });
            });

            // Sliders
            this.bindSlider('speed', (v) => this.renderer.setSpeed(v), (v) => `${v}x`);
            this.bindSlider('amplitude', (v) => this.renderer.setAmplitude(v));
            this.bindSlider('frequency', (v) => this.renderer.setFrequency(v));
            this.bindSlider('fontSize', (v) => this.renderer.setFontSize(v), (v) => `${v}px`);
            this.bindSlider('spacing', (v) => this.renderer.setLetterSpacing(v));
            this.bindSlider('glow', (v) => this.renderer.setGlowIntensity(v));
            this.bindSlider('weight', (v) => this.renderer.setFontWeight(v));

            // Color pickers
            this.bindColorPicker('textColor', (v) => this.renderer.setTextColor(v));
            this.bindColorPicker('bgColor', (v) => this.renderer.setBackgroundColor(v));
            this.bindColorPicker('accentColor', (v) => this.renderer.setAccentColor(v));

            // Color presets
            this.elements.colorPresets.forEach(preset => {
                preset.addEventListener('click', () => {
                    const colors = JSON.parse(preset.dataset.colors);
                    this.applyColorPreset(colors);
                });
            });

            // Font select
            this.elements.fontSelect?.addEventListener('change', (e) => {
                this.renderer.setFontFamily(e.target.value);
            });

            // Visual Style Cards
            this.elements.styleCards.forEach(card => {
                card.addEventListener('click', () => {
                    this.elements.styleCards.forEach(c => c.classList.remove('active'));
                    card.classList.add('active');
                    this.renderer.setCompoundStyle(card.dataset.style);
                });
            });

            // Background Select
            this.elements.bgSelect?.addEventListener('change', (e) => {
                this.renderer.setBackgroundType(e.target.value);
            });

            // Play/Pause
            this.elements.playPauseBtn?.addEventListener('click', () => {
                this.renderer.toggle();
                this.updatePlayPauseButton();
            });

            // Reset
            this.elements.resetBtn?.addEventListener('click', () => {
                this.renderer.reset();
            });

            // Toolbar buttons
            this.elements.fullscreenBtn?.addEventListener('click', () => this.toggleFullscreen());
            this.elements.gridBtn?.addEventListener('click', () => this.renderer.toggleGrid());
            this.elements.themeToggle?.addEventListener('click', () => this.toggleTheme());

            // Zoom
            this.elements.zoomIn?.addEventListener('click', () => this.zoom(0.1));
            this.elements.zoomOut?.addEventListener('click', () => this.zoom(-0.1));

            // Sidebar toggle
            this.elements.sidebarToggle?.addEventListener('click', () => {
                this.elements.sidebar?.classList.toggle('collapsed');
            });

            // Special modes
            this.elements.inspireBtn?.addEventListener('click', () => this.inspireMe());
            this.elements.poetryBtn?.addEventListener('click', () => this.openPoetryMode());
            this.elements.logoBtn?.addEventListener('click', () => this.openLogoMode());
            this.elements.kidsBtn?.addEventListener('click', () => this.activateKidsMode());
            this.elements.audioBtn?.addEventListener('click', () => this.activateAudioMode());

            // Export button
            this.elements.exportBtn?.addEventListener('click', () => this.openExportModal());

            // Keyboard shortcuts
            document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        }

        /**
         * Bind slider with value display update
         */
        bindSlider(name, callback, formatter = (v) => v) {
            const slider = this.elements[`${name}Slider`];
            const valueDisplay = this.elements[`${name}Value`];

            if (slider) {
                slider.addEventListener('input', (e) => {
                    const value = parseFloat(e.target.value);
                    if (valueDisplay) {
                        valueDisplay.textContent = formatter(value);
                    }
                    callback(value);
                });
            }
        }

        /**
         * Bind color picker with hex display
         */
        bindColorPicker(id, callback) {
            const picker = this.elements[id];
            if (picker) {
                const wrapper = picker.closest('.color-picker-wrapper');
                const hexDisplay = wrapper?.querySelector('.color-hex');

                picker.addEventListener('input', (e) => {
                    const color = e.target.value;
                    if (hexDisplay) {
                        hexDisplay.textContent = color;
                    }
                    callback(color);
                });
            }
        }

        /**
         * Apply color preset
         */
        applyColorPreset(colors) {
            if (colors.text) {
                this.elements.textColor.value = colors.text;
                this.renderer.setTextColor(colors.text);
                this.updateColorHex('textColor', colors.text);
            }
            if (colors.bg) {
                this.elements.bgColor.value = colors.bg;
                this.renderer.setBackgroundColor(colors.bg);
                this.updateColorHex('bgColor', colors.bg);
            }
            if (colors.accent) {
                this.elements.accentColor.value = colors.accent;
                this.renderer.setAccentColor(colors.accent);
                this.updateColorHex('accentColor', colors.accent);
            }
        }

        /**
         * Update color hex display
         */
        updateColorHex(id, color) {
            const picker = this.elements[id];
            const wrapper = picker?.closest('.color-picker-wrapper');
            const hexDisplay = wrapper?.querySelector('.color-hex');
            if (hexDisplay) {
                hexDisplay.textContent = color;
            }
        }

        /**
         * Initialize default values
         */
        initializeValues() {
            // Set initial text
            if (this.elements.textInput) {
                this.renderer.setText(this.elements.textInput.value);
            }

            // Set initial animation
            const activeAnim = document.querySelector('.animation-card.active');
            if (activeAnim) {
                this.renderer.setAnimation(activeAnim.dataset.animation);
            }
        }

        /**
         * Update play/pause button state
         */
        updatePlayPauseButton() {
            const btn = this.elements.playPauseBtn;
            if (!btn) return;

            const playIcon = btn.querySelector('.play-icon');
            const pauseIcon = btn.querySelector('.pause-icon');
            const text = btn.querySelector('span:last-child');

            if (this.renderer.isPlaying) {
                playIcon?.classList.add('hidden');
                pauseIcon?.classList.remove('hidden');
                if (text) text.textContent = 'Pause';
            } else {
                playIcon?.classList.remove('hidden');
                pauseIcon?.classList.add('hidden');
                if (text) text.textContent = 'Play';
            }
        }

        /**
         * Toggle fullscreen
         */
        toggleFullscreen() {
            if (!document.fullscreenElement) {
                this.elements.canvasContainer?.requestFullscreen();
            } else {
                document.exitFullscreen();
            }
        }

        /**
         * Toggle theme
         */
        toggleTheme() {
            const html = document.documentElement;
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            html.setAttribute('data-theme', newTheme);

            // Update icons
            const sunIcon = this.elements.themeToggle?.querySelector('.sun-icon');
            const moonIcon = this.elements.themeToggle?.querySelector('.moon-icon');

            if (newTheme === 'light') {
                sunIcon?.classList.add('hidden');
                moonIcon?.classList.remove('hidden');
            } else {
                sunIcon?.classList.remove('hidden');
                moonIcon?.classList.add('hidden');
            }

            // Save preference
            localStorage.setItem('ashkal-theme', newTheme);
        }

        /**
         * Zoom control
         */
        zoom(delta) {
            const currentZoom = this.renderer.zoom || 1;
            const newZoom = Math.max(0.5, Math.min(2, currentZoom + delta));
            this.renderer.setZoom(newZoom);

            if (this.elements.zoomValue) {
                this.elements.zoomValue.textContent = `${Math.round(newZoom * 100)}%`;
            }
        }

        /**
         * Inspire Me - Random preset
         */
        inspireMe() {
            const animations = ['wave', 'ribbon', 'magnetic', 'liquid', 'orbit', 'pulse',
                'typing', 'gravity', 'disintegrate', 'calligraphy',
                'cylinder', 'spiral', 'bounce', 'glitch', 'matrix', 'neon'];

            const randomAnim = animations[Math.floor(Math.random() * animations.length)];

            // Random colors
            const hue = Math.random() * 360;
            const colors = {
                text: `hsl(${hue}, 80%, 70%)`,
                bg: `hsl(${(hue + 180) % 360}, 30%, 8%)`,
                accent: `hsl(${(hue + 60) % 360}, 80%, 60%)`
            };

            // Apply
            this.selectAnimation(randomAnim);
            this.applyColorPreset(colors);

            // Random speed and amplitude
            this.elements.speedSlider.value = 0.5 + Math.random() * 2;
            this.elements.speedSlider.dispatchEvent(new Event('input'));

            this.elements.amplitudeSlider.value = 30 + Math.random() * 100;
            this.elements.amplitudeSlider.dispatchEvent(new Event('input'));

            window.AshkalApp?.showToast('✨ New inspiration applied!', 'success');
        }

        /**
         * Select animation by name
         */
        selectAnimation(name) {
            const card = document.querySelector(`.animation-card[data-animation="${name}"]`);
            if (card) {
                this.elements.animationCards.forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                this.renderer.setAnimation(name);
            }
        }

        /**
         * Open poetry mode modal
         */
        openPoetryMode() {
            const modal = document.getElementById('poetryModal');
            modal?.classList.add('active');
        }

        /**
         * Open logo animator mode
         */
        openLogoMode() {
            window.AshkalApp?.showToast('🏷️ Logo Animator coming soon!', 'info');
        }

        /**
         * Activate kids fun mode
         */
        activateKidsMode() {
            const funColors = {
                text: '#FFD93D',
                bg: '#6C5CE7',
                accent: '#FF6B6B'
            };
            this.applyColorPreset(funColors);
            this.selectAnimation('bounce');
            this.elements.fontSizeSlider.value = 120;
            this.elements.fontSizeSlider.dispatchEvent(new Event('input'));

            window.AshkalApp?.showToast('🎈 Kids Fun Mode activated!', 'success');
        }

        /**
         * Activate audio reactive mode
         */
        activateAudioMode() {
            window.AshkalApp?.showToast('🎵 Audio Reactive mode coming soon!', 'info');
        }

        /**
         * Open export modal
         */
        openExportModal() {
            const modal = document.getElementById('exportModal');
            modal?.classList.add('active');
        }

        /**
         * Handle keyboard shortcuts
         */
        handleKeyboard(e) {
            // Ignore if typing in input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
                return;
            }

            switch (e.key.toLowerCase()) {
                case ' ':
                    e.preventDefault();
                    this.renderer.toggle();
                    this.updatePlayPauseButton();
                    break;
                case 'r':
                    if (!e.ctrlKey) {
                        this.renderer.reset();
                    }
                    break;
                case 'g':
                    this.renderer.toggleGrid();
                    break;
                case 'f':
                    this.toggleFullscreen();
                    break;
                case 'i':
                    this.inspireMe();
                    break;
                case 'escape':
                    this.closeAllModals();
                    break;
            }
        }

        /**
         * Close all modals
         */
        closeAllModals() {
            document.querySelectorAll('.modal.active').forEach(modal => {
                modal.classList.remove('active');
            });
        }

        /**
         * Get current settings
         */
        getSettings() {
            return {
                text: this.elements.textInput?.value || '',
                animation: document.querySelector('.animation-card.active')?.dataset.animation,
                speed: parseFloat(this.elements.speedSlider?.value) || 1,
                amplitude: parseFloat(this.elements.amplitudeSlider?.value) || 50,
                frequency: parseFloat(this.elements.frequencySlider?.value) || 2,
                fontSize: parseFloat(this.elements.fontSizeSlider?.value) || 72,
                spacing: parseFloat(this.elements.spacingSlider?.value) || 0,
                glow: parseFloat(this.elements.glowSlider?.value) || 0,
                fontWeight: this.elements.weightSlider?.value || 700,
                fontFamily: this.elements.fontSelect?.value || 'Cairo',
                textColor: this.elements.textColor?.value || '#ffffff',
                bgColor: this.elements.bgColor?.value || '#0a0a0f',
                textColor: this.elements.textColor?.value || '#ffffff',
                bgColor: this.elements.bgColor?.value || '#0a0a0f',
                accentColor: this.elements.accentColor?.value || '#6366f1',
                style: document.querySelector('.style-card.active')?.dataset.style || 'default',
                background: this.elements.bgSelect?.value || 'grid'
            };
        }

        /**
         * Apply settings
         */
        applySettings(settings) {
            if (settings.text && this.elements.textInput) {
                this.elements.textInput.value = settings.text;
                this.renderer.setText(settings.text);
            }
            if (settings.animation) this.selectAnimation(settings.animation);

            if (settings.style) {
                this.renderer.setCompoundStyle(settings.style);
                this.elements.styleCards.forEach(c => {
                    c.classList.toggle('active', c.dataset.style === settings.style);
                });
            }

            if (settings.background && this.elements.bgSelect) {
                this.elements.bgSelect.value = settings.background;
                this.renderer.setBackgroundType(settings.background);
            }

            if (settings.speed) {
                this.elements.speedSlider.value = settings.speed;
                this.elements.speedSlider.dispatchEvent(new Event('input'));
            }
            // ... apply other settings similarly
        }
    }

    // Create global instance
    window.UIControls = new UIControls();

    // Export for module usage
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = UIControls;
    }
})();
