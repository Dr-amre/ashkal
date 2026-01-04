/* ===================================================
   TOOLIZY - Core Rendering Engine
   Canvas-based typography animation renderer
   =================================================== */

class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.dpr = window.devicePixelRatio || 1;

        // State
        this.isPlaying = true;
        this.time = 0;
        this.lastTime = 0;
        this.deltaTime = 0;
        this.fps = 60;
        this.frameCount = 0;

        // Text properties
        this.text = 'Toolizy';
        this.letters = [];
        this.fontSize = 72;
        this.fontFamily = 'Cairo';
        this.fontWeight = 700;
        this.letterSpacing = 0;
        this.textColor = '#ffffff';
        this.backgroundColor = '#0a0a0f';
        this.accentColor = '#6366f1';
        this.glowIntensity = 0;

        // Animation
        this.currentAnimation = 'wave';
        this.animationSpeed = 1;
        this.animationAmplitude = 50;
        this.animationFrequency = 2;

        // Direction
        this.textDirection = 'auto';
        this.isRTL = false;

        // Mouse interaction
        this.mouse = { x: 0, y: 0, isOver: false };

        // Grid
        this.showGrid = false;

        // Zoom
        this.zoom = 1;

        // Bind methods
        this.animate = this.animate.bind(this);
        this.handleResize = this.handleResize.bind(this);
        this.handleMouseMove = this.handleMouseMove.bind(this);
        this.handleMouseEnter = this.handleMouseEnter.bind(this);
        this.handleMouseLeave = this.handleMouseLeave.bind(this);

        // Background Manager
        this.backgroundManager = null;
        if (typeof BackgroundManager !== 'undefined') {
            this.backgroundManager = new BackgroundManager(canvas);
        }

        // Compound Style
        this.compoundStyle = 'default';
        this.styleStack = [{ type: 'fill', color: 'text', blur: 0 }];

        // Initialize
        this.init();
    }

    init() {
        this.resize();
        this.setupEventListeners();
        this.parseText();
        this.animate(0);
    }

    setupEventListeners() {
        window.addEventListener('resize', this.handleResize);
        this.canvas.addEventListener('mousemove', this.handleMouseMove);
        this.canvas.addEventListener('mouseenter', this.handleMouseEnter);
        this.canvas.addEventListener('mouseleave', this.handleMouseLeave);
    }

    handleResize() {
        this.resize();
    }

    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = (e.clientX - rect.left) * this.dpr;
        this.mouse.y = (e.clientY - rect.top) * this.dpr;
    }

    handleMouseEnter() {
        this.mouse.isOver = true;
    }

    handleMouseLeave() {
        this.mouse.isOver = false;
    }

    resize() {
        const parent = this.canvas.parentElement;
        const width = parent.clientWidth;
        const height = parent.clientHeight;

        this.canvas.width = width * this.dpr;
        this.canvas.height = height * this.dpr;
        this.canvas.style.width = `${width}px`;
        this.canvas.style.height = `${height}px`;

        this.width = this.canvas.width;
        this.height = this.canvas.height;
        this.centerX = this.width / 2;
        this.centerY = this.height / 2;

        // Recreate letter positions
        if (this.letters.length > 0) {
            this.parseText();
        }

        // Resize background manager
        if (this.backgroundManager) {
            this.backgroundManager.resize(this.width, this.height);
        }
    }

    parseText() {
        this.letters = [];

        // Detect text direction
        if (this.textDirection === 'auto') {
            this.isRTL = RTLUtils.detectDirection(this.text) === 'rtl';
        } else {
            this.isRTL = this.textDirection === 'rtl';
        }

        // Setup font
        this.ctx.font = `${this.fontWeight} ${this.fontSize * this.dpr}px ${this.fontFamily}`;
        this.ctx.textBaseline = 'middle';
        this.ctx.textAlign = 'left';

        // Measure total text width
        const totalWidth = this.ctx.measureText(this.text).width;

        // Group characters with their diacritics
        const groups = TashkeelUtils.groupWithDiacritics(this.text);

        // Calculate starting position
        let startX = this.centerX - (totalWidth * this.zoom) / 2;

        if (this.isRTL) {
            startX = this.centerX + (totalWidth * this.zoom) / 2;
        }

        let currentX = startX;
        let index = 0;

        for (const group of groups) {
            const char = group.base;

            // Skip spaces but track position
            if (char === ' ') {
                const spaceWidth = this.ctx.measureText(' ').width * this.zoom;
                currentX += this.isRTL ? -spaceWidth : spaceWidth;
                continue;
            }

            const charWidth = this.ctx.measureText(char).width * this.zoom;

            this.letters.push({
                char: char,
                diacritics: group.diacritics,
                originalX: currentX + (this.isRTL ? -charWidth / 2 : charWidth / 2),
                originalY: this.centerY,
                x: currentX + (this.isRTL ? -charWidth / 2 : charWidth / 2),
                y: this.centerY,
                width: charWidth,
                index: index,
                rotation: 0,
                scale: 1,
                opacity: 1,
                offsetX: 0,
                offsetY: 0,
                velocity: { x: 0, y: 0 },
                isArabic: RTLUtils.isArabicChar(char)
            });

            currentX += this.isRTL
                ? -(charWidth + this.letterSpacing * this.dpr)
                : (charWidth + this.letterSpacing * this.dpr);
            index++;
        }
    }

    animate(timestamp) {
        if (!this.lastTime) this.lastTime = timestamp;
        this.deltaTime = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        // FPS calculation
        this.frameCount++;
        if (this.frameCount % 30 === 0) {
            this.fps = Math.round(1 / this.deltaTime);
            this.updateFPSDisplay();
        }

        if (this.isPlaying) {
            this.time += this.deltaTime * this.animationSpeed;
            if (this.backgroundManager) {
                this.backgroundManager.update(this.time, this.deltaTime);
                this.backgroundManager.setColors(this.backgroundColor, this.accentColor, ColorUtils.complementary(this.accentColor));
            }
        }

        this.clear();
        this.applyAnimation();
        this.render();

        requestAnimationFrame(this.animate);
    }

    updateFPSDisplay() {
        const fpsElement = document.getElementById('fpsCounter');
        if (fpsElement) {
            fpsElement.textContent = `${this.fps} FPS`;
        }
    }

    clear() {
        if (this.backgroundManager) {
            this.backgroundManager.draw(this.ctx);
        } else {
            // Fallback
            this.ctx.fillStyle = this.backgroundColor;
            this.ctx.fillRect(0, 0, this.width, this.height);
        }

        // Draw grid if enabled
        if (this.showGrid) {
            this.drawGrid();
        }
    }

    drawGrid() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        this.ctx.lineWidth = 1;

        const gridSize = 50 * this.dpr;

        // Vertical lines
        for (let x = 0; x < this.width; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }

        // Horizontal lines
        for (let y = 0; y < this.height; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
            this.ctx.stroke();
        }

        // Center lines
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.beginPath();
        this.ctx.moveTo(this.centerX, 0);
        this.ctx.lineTo(this.centerX, this.height);
        this.ctx.moveTo(0, this.centerY);
        this.ctx.lineTo(this.width, this.centerY);
        this.ctx.stroke();
    }

    applyAnimation() {
        // Get animation function
        const animationFn = window.Animations?.[this.currentAnimation];

        if (animationFn) {
            animationFn(this.letters, this.time, {
                amplitude: this.animationAmplitude * this.dpr,
                frequency: this.animationFrequency,
                mouse: this.mouse,
                centerX: this.centerX,
                centerY: this.centerY,
                width: this.width,
                height: this.height
            });
        }
    }

    render() {
        // Save context
        this.ctx.save();

        // Apply zoom
        this.ctx.translate(this.centerX, this.centerY);
        this.ctx.scale(this.zoom, this.zoom);
        this.ctx.translate(-this.centerX, -this.centerY);

        // Render animation background if available
        const animationFn = window.Animations?.[this.currentAnimation];
        if (animationFn && animationFn.renderBackground) {
            animationFn.renderBackground(this.ctx, this.letters, this.time, {
                amplitude: this.animationAmplitude * this.dpr,
                frequency: this.animationFrequency,
                centerX: this.centerX,
                centerY: this.centerY,
                width: this.width,
                height: this.height,
                fontSize: this.fontSize * this.dpr,
                textColor: this.textColor,
                accentColor: this.accentColor
            });
        }

        // Render each letter
        for (const letter of this.letters) {
            this.renderLetter(letter);
        }

        this.ctx.restore();
    }

    renderLetter(letter) {
        // Render based on style stack for "doubled" effects
        const styleStack = this.getStyleStack();

        for (const pass of styleStack) {
            this.ctx.save();

            // Transform with potential pass offset
            const passOffsetX = (pass.offset?.x || 0) * this.dpr;
            const passOffsetY = (pass.offset?.y || 0) * this.dpr;

            this.ctx.translate(letter.x + letter.offsetX + passOffsetX, letter.y + letter.offsetY + passOffsetY);
            this.ctx.rotate(letter.rotation);
            this.ctx.scale(letter.scale, letter.scale);

            // Opacity
            this.ctx.globalAlpha = (letter.opacity || 1) * (pass.alpha || 1);

            // Shadow/Glow
            if (pass.glow || this.glowIntensity > 0) {
                this.ctx.shadowColor = pass.glowColor === 'accent' ? this.accentColor : pass.glowColor || this.accentColor;
                this.ctx.shadowBlur = (pass.blur || this.glowIntensity) * this.dpr;
                this.ctx.shadowOffsetX = (pass.shadowOffset?.x || 0) * this.dpr;
                this.ctx.shadowOffsetY = (pass.shadowOffset?.y || 0) * this.dpr;
            }

            // Font settings
            this.ctx.font = `${this.fontWeight} ${this.fontSize * this.dpr}px ${this.fontFamily}`;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';

            // Color Logic
            let fillStyle = pass.color === 'text' ? (letter.color || this.textColor) :
                pass.color === 'accent' ? this.accentColor :
                    pass.color === 'bg' ? this.backgroundColor :
                        pass.color === 'complementary' ? ColorUtils.complementary(this.accentColor) :
                            pass.color; // literal hex

            if (pass.type === 'stroke') {
                this.ctx.strokeStyle = fillStyle;
                this.ctx.lineWidth = (pass.width || 2) * this.dpr;
                this.ctx.strokeText(letter.char, 0, 0);
                if (letter.diacritics) this.renderDiacritics(letter, true);
            } else {
                this.ctx.fillStyle = fillStyle;
                this.ctx.fillText(letter.char, 0, 0);
                if (letter.diacritics) this.renderDiacritics(letter, false);
            }

            this.ctx.restore();
        }
    }

    renderDiacritics(letter, isStroke) {
        if (!letter.diacritics || letter.diacritics.length === 0) return;

        this.ctx.font = `${this.fontWeight} ${this.fontSize * 0.6 * this.dpr}px ${this.fontFamily}`;
        for (const diac of letter.diacritics) {
            const diacY = diac.offset.y * this.fontSize * this.dpr;
            if (isStroke) {
                this.ctx.strokeText(diac.char, 0, diacY);
            } else {
                this.ctx.fillText(diac.char, 0, diacY);
            }
        }
    }

    getStyleStack() {
        // Define preset compound styles
        const styles = {
            'default': [{ type: 'fill', color: 'text' }],
            'neon': [
                { type: 'stroke', color: 'accent', blur: 20, width: 4, alpha: 0.4 },
                { type: 'stroke', color: 'accent', blur: 10, width: 2 },
                { type: 'fill', color: 'white', blur: 2 }
            ],
            'retro': [
                { type: 'fill', color: 'complementary', offset: { x: 4, y: 4 }, alpha: 0.8 },
                { type: 'fill', color: 'text', offset: { x: 0, y: 0 } }
            ],
            'outline': [
                { type: 'stroke', color: 'text', width: 3 },
                { type: 'fill', color: 'bg' } // mask inside
            ],
            'glitch': [
                { type: 'fill', color: 'red', offset: { x: -2, y: 0 }, alpha: 0.7 },
                { type: 'fill', color: 'blue', offset: { x: 2, y: 0 }, alpha: 0.7 },
                { type: 'fill', color: 'text' }
            ],
            '3d': [
                { type: 'fill', color: 'darken', offset: { x: 1, y: 1 } },
                { type: 'fill', color: 'darken', offset: { x: 2, y: 2 } },
                { type: 'fill', color: 'darken', offset: { x: 3, y: 3 } },
                { type: 'fill', color: 'darken', offset: { x: 4, y: 4 } },
                { type: 'fill', color: 'text' }
            ]
        };

        return styles[this.compoundStyle] || styles['default'];
    }

    setCompoundStyle(style) {
        this.compoundStyle = style;
    }

    setBackgroundType(type) {
        if (this.backgroundManager) {
            this.backgroundManager.setType(type);
        }
    }

    // Public methods for controls
    setText(text) {
        this.text = text;
        this.parseText();
    }

    setAnimation(name) {
        this.currentAnimation = name;
        // Reset letter positions
        for (const letter of this.letters) {
            letter.x = letter.originalX;
            letter.y = letter.originalY;
            letter.rotation = 0;
            letter.scale = 1;
            letter.opacity = 1;
            letter.offsetX = 0;
            letter.offsetY = 0;
        }
    }

    setFontSize(size) {
        this.fontSize = size;
        this.parseText();
    }

    setFontFamily(family) {
        this.fontFamily = family;
        this.parseText();
    }

    setFontWeight(weight) {
        this.fontWeight = weight;
        this.parseText();
    }

    setLetterSpacing(spacing) {
        this.letterSpacing = spacing;
        this.parseText();
    }

    setTextColor(color) {
        this.textColor = color;
    }

    setBackgroundColor(color) {
        this.backgroundColor = color;
    }

    setAccentColor(color) {
        this.accentColor = color;
    }

    setGlowIntensity(intensity) {
        this.glowIntensity = intensity;
    }

    setSpeed(speed) {
        this.animationSpeed = speed;
    }

    setAmplitude(amplitude) {
        this.animationAmplitude = amplitude;
    }

    setFrequency(frequency) {
        this.animationFrequency = frequency;
    }

    setDirection(direction) {
        this.textDirection = direction;
        this.parseText();
    }

    setZoom(zoom) {
        this.zoom = zoom;
        this.parseText();
    }

    toggleGrid() {
        this.showGrid = !this.showGrid;
    }

    play() {
        this.isPlaying = true;
    }

    pause() {
        this.isPlaying = false;
    }

    toggle() {
        this.isPlaying = !this.isPlaying;
    }

    reset() {
        this.time = 0;
        this.parseText();
    }

    destroy() {
        window.removeEventListener('resize', this.handleResize);
        this.canvas.removeEventListener('mousemove', this.handleMouseMove);
        this.canvas.removeEventListener('mouseenter', this.handleMouseEnter);
        this.canvas.removeEventListener('mouseleave', this.handleMouseLeave);
    }

    // Get current frame as image
    captureFrame() {
        return this.canvas.toDataURL('image/png');
    }

    // Get canvas for video recording
    getCanvas() {
        return this.canvas;
    }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Renderer;
}
