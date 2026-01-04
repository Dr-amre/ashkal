/* ===================================================
   ASHKAL - Background Manager
   Dynamic background rendering engine
   =================================================== */

class BackgroundManager {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.time = 0;
        this.type = 'grid'; // grid, particles, flow, aurora, stars

        // Configuration
        this.colors = {
            bg: '#0a0a0f',
            accent: '#6366f1',
            secondary: '#a855f7'
        };

        // Particles system
        this.particles = [];
        this.numParticles = 50;

        this.init();
    }

    init() {
        this.initParticles();
    }

    initParticles() {
        this.particles = [];
        for (let i = 0; i < this.numParticles; i++) {
            this.particles.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 2 + 1,
                alpha: Math.random() * 0.5 + 0.1
            });
        }
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
        this.initParticles();
    }

    update(time, deltaTime) {
        this.time = time;

        // Update particles
        if (this.type === 'particles' || this.type === 'stars') {
            this.particles.forEach(p => {
                p.x += p.vx;
                p.y += p.vy;

                // Wrap around
                if (p.x < 0) p.x = this.width;
                if (p.x > this.width) p.x = 0;
                if (p.y < 0) p.y = this.height;
                if (p.y > this.height) p.y = 0;
            });
        }
    }

    draw(ctx = this.ctx) {
        // Clear background
        ctx.fillStyle = this.colors.bg;
        ctx.fillRect(0, 0, this.width, this.height);

        switch (this.type) {
            case 'grid':
                this.drawGrid(ctx);
                break;
            case 'particles':
                this.drawParticles(ctx);
                break;
            case 'flow':
                this.drawFlow(ctx);
                break;
            case 'aurora':
                this.drawAurora(ctx);
                break;
            case 'stars':
                this.drawStars(ctx);
                break;
        }
    }

    drawGrid(ctx) {
        const spacing = 50;
        const offset = (this.time * 20) % spacing;

        ctx.lineWidth = 1;
        ctx.strokeStyle = ColorUtils.hexToRgba(this.colors.accent, 0.1);

        // Perspective grid effect
        const horizon = this.height * 0.5;

        // Vertical lines
        for (let x = 0; x <= this.width; x += spacing) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, this.height);
            ctx.stroke();
        }

        // Horizontal lines (moving)
        for (let y = 0; y <= this.height; y += spacing) {
            let dy = y + offset;
            if (dy > this.height) dy -= this.height;

            ctx.beginPath();
            ctx.moveTo(0, dy);
            ctx.lineTo(this.width, dy);
            ctx.stroke();
        }
    }

    drawParticles(ctx) {
        ctx.fillStyle = this.colors.accent;

        this.particles.forEach((p, i) => {
            ctx.globalAlpha = p.alpha + Math.sin(this.time + i) * 0.1;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();

            // Connect nearby particles
            this.particles.forEach((p2, j) => {
                if (i === j) return;
                const dx = p.x - p2.x;
                const dy = p.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < 100) {
                    ctx.strokeStyle = ColorUtils.hexToRgba(this.colors.accent, 0.1 * (1 - dist / 100));
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.stroke();
                }
            });
        });
        ctx.globalAlpha = 1;
    }

    drawFlow(ctx) {
        // Gradient mesh animation
        const gradient = ctx.createLinearGradient(0, 0, this.width, this.height);
        gradient.addColorStop(0, this.colors.bg);
        gradient.addColorStop(0.5, ColorUtils.hexToRgba(this.colors.accent, 0.1));
        gradient.addColorStop(1, this.colors.bg);

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.width, this.height);

        // Moving waves
        ctx.strokeStyle = ColorUtils.hexToRgba(this.colors.secondary, 0.2);
        ctx.lineWidth = 2;

        for (let i = 0; i < 5; i++) {
            ctx.beginPath();
            for (let x = 0; x < this.width; x += 10) {
                const y = this.height / 2 +
                    Math.sin(x * 0.005 + this.time + i) * 100 * Math.sin(this.time * 0.5);
                ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
    }

    drawAurora(ctx) {
        // Soft glowing forms
        const gradient = ctx.createRadialGradient(
            this.width * 0.5, this.height * 0.5, 0,
            this.width * 0.5, this.height * 0.5, this.width * 0.8
        );

        gradient.addColorStop(0, ColorUtils.hexToRgba(this.colors.accent, 0.1));
        gradient.addColorStop(0.5, ColorUtils.hexToRgba(this.colors.secondary, 0.05));
        gradient.addColorStop(1, 'transparent');

        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.width, this.height);
    }

    drawStars(ctx) {
        ctx.fillStyle = '#ffffff';
        this.particles.forEach((p, i) => {
            const twinkle = Math.sin(this.time * 5 + i) * 0.5 + 0.5;
            ctx.globalAlpha = p.alpha * twinkle;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;
    }

    setColors(bg, accent, secondary) {
        this.colors.bg = bg || this.colors.bg;
        this.colors.accent = accent || this.colors.accent;
        this.colors.secondary = secondary || this.colors.secondary;
    }

    setType(type) {
        if (['grid', 'particles', 'flow', 'aurora', 'stars'].includes(type)) {
            this.type = type;
            this.initParticles(); // Re-init for type specifics if needed
        }
    }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BackgroundManager;
}
