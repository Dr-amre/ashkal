/* ===================================================
   ASHKAL - Color Utilities
   Color manipulation and gradient generation
   =================================================== */

const ColorUtils = {
    /**
     * Parse hex color to RGB
     */
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    },

    /**
     * RGB to hex color
     */
    rgbToHex(r, g, b) {
        return '#' + [r, g, b].map(x => {
            const hex = Math.round(x).toString(16);
            return hex.length === 1 ? '0' + hex : hex;
        }).join('');
    },

    /**
     * RGB to HSL
     */
    rgbToHsl(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
                case g: h = ((b - r) / d + 2) / 6; break;
                case b: h = ((r - g) / d + 4) / 6; break;
            }
        }

        return { h: h * 360, s: s * 100, l: l * 100 };
    },

    /**
     * HSL to RGB
     */
    hslToRgb(h, s, l) {
        h /= 360;
        s /= 100;
        l /= 100;

        let r, g, b;

        if (s === 0) {
            r = g = b = l;
        } else {
            const hue2rgb = (p, q, t) => {
                if (t < 0) t += 1;
                if (t > 1) t -= 1;
                if (t < 1 / 6) return p + (q - p) * 6 * t;
                if (t < 1 / 2) return q;
                if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
                return p;
            };

            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1 / 3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1 / 3);
        }

        return {
            r: Math.round(r * 255),
            g: Math.round(g * 255),
            b: Math.round(b * 255)
        };
    },

    /**
     * Interpolate between two colors
     */
    lerpColor(color1, color2, t) {
        const c1 = this.hexToRgb(color1);
        const c2 = this.hexToRgb(color2);

        return this.rgbToHex(
            c1.r + (c2.r - c1.r) * t,
            c1.g + (c2.g - c1.g) * t,
            c1.b + (c2.b - c1.b) * t
        );
    },

    /**
     * Get complementary color
     */
    complementary(hex) {
        const rgb = this.hexToRgb(hex);
        const hsl = this.rgbToHsl(rgb.r, rgb.g, rgb.b);
        hsl.h = (hsl.h + 180) % 360;
        const newRgb = this.hslToRgb(hsl.h, hsl.s, hsl.l);
        return this.rgbToHex(newRgb.r, newRgb.g, newRgb.b);
    },

    /**
     * Lighten color
     */
    lighten(hex, amount = 20) {
        const rgb = this.hexToRgb(hex);
        const hsl = this.rgbToHsl(rgb.r, rgb.g, rgb.b);
        hsl.l = Math.min(100, hsl.l + amount);
        const newRgb = this.hslToRgb(hsl.h, hsl.s, hsl.l);
        return this.rgbToHex(newRgb.r, newRgb.g, newRgb.b);
    },

    /**
     * Darken color
     */
    darken(hex, amount = 20) {
        const rgb = this.hexToRgb(hex);
        const hsl = this.rgbToHsl(rgb.r, rgb.g, rgb.b);
        hsl.l = Math.max(0, hsl.l - amount);
        const newRgb = this.hslToRgb(hsl.h, hsl.s, hsl.l);
        return this.rgbToHex(newRgb.r, newRgb.g, newRgb.b);
    },

    /**
     * Adjust saturation
     */
    saturate(hex, amount = 20) {
        const rgb = this.hexToRgb(hex);
        const hsl = this.rgbToHsl(rgb.r, rgb.g, rgb.b);
        hsl.s = Math.min(100, Math.max(0, hsl.s + amount));
        const newRgb = this.hslToRgb(hsl.h, hsl.s, hsl.l);
        return this.rgbToHex(newRgb.r, newRgb.g, newRgb.b);
    },

    /**
     * Generate color palette
     */
    generatePalette(baseColor, type = 'analogous', count = 5) {
        const rgb = this.hexToRgb(baseColor);
        const hsl = this.rgbToHsl(rgb.r, rgb.g, rgb.b);
        const colors = [];

        switch (type) {
            case 'analogous':
                for (let i = 0; i < count; i++) {
                    const h = (hsl.h + (i - Math.floor(count / 2)) * 30) % 360;
                    const newRgb = this.hslToRgb(h < 0 ? h + 360 : h, hsl.s, hsl.l);
                    colors.push(this.rgbToHex(newRgb.r, newRgb.g, newRgb.b));
                }
                break;

            case 'complementary':
                colors.push(baseColor);
                colors.push(this.complementary(baseColor));
                break;

            case 'triadic':
                for (let i = 0; i < 3; i++) {
                    const h = (hsl.h + i * 120) % 360;
                    const newRgb = this.hslToRgb(h, hsl.s, hsl.l);
                    colors.push(this.rgbToHex(newRgb.r, newRgb.g, newRgb.b));
                }
                break;

            case 'split-complementary':
                colors.push(baseColor);
                const h1 = (hsl.h + 150) % 360;
                const h2 = (hsl.h + 210) % 360;
                colors.push(this.rgbToHex(...Object.values(this.hslToRgb(h1, hsl.s, hsl.l))));
                colors.push(this.rgbToHex(...Object.values(this.hslToRgb(h2, hsl.s, hsl.l))));
                break;

            case 'monochromatic':
                for (let i = 0; i < count; i++) {
                    const l = 20 + (i * 60 / count);
                    const newRgb = this.hslToRgb(hsl.h, hsl.s, l);
                    colors.push(this.rgbToHex(newRgb.r, newRgb.g, newRgb.b));
                }
                break;

            case 'rainbow':
                for (let i = 0; i < count; i++) {
                    const h = (i * 360) / count;
                    const newRgb = this.hslToRgb(h, 80, 60);
                    colors.push(this.rgbToHex(newRgb.r, newRgb.g, newRgb.b));
                }
                break;
        }

        return colors;
    },

    /**
     * Generate gradient CSS
     */
    generateGradient(colors, angle = 135) {
        const stops = colors.map((color, i) =>
            `${color} ${(i / (colors.length - 1)) * 100}%`
        ).join(', ');
        return `linear-gradient(${angle}deg, ${stops})`;
    },

    /**
     * Get random vibrant color
     */
    randomVibrant() {
        const h = Math.random() * 360;
        const s = 70 + Math.random() * 30;
        const l = 50 + Math.random() * 20;
        const rgb = this.hslToRgb(h, s, l);
        return this.rgbToHex(rgb.r, rgb.g, rgb.b);
    },

    /**
     * RGBA string from hex
     */
    hexToRgba(hex, alpha = 1) {
        const rgb = this.hexToRgb(hex);
        return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
    },

    /**
     * Check if color is dark
     */
    isDark(hex) {
        const rgb = this.hexToRgb(hex);
        const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b);
        return luminance < 128;
    },

    /**
     * Get contrast color (black or white)
     */
    getContrastColor(hex) {
        return this.isDark(hex) ? '#ffffff' : '#000000';
    },

    /**
     * Predefined color palettes
     */
    palettes: {
        sunset: ['#ff6b6b', '#feca57', '#ff9ff3', '#54a0ff', '#5f27cd'],
        ocean: ['#0abde3', '#10ac84', '#1dd1a1', '#00d2d3', '#2e86de'],
        forest: ['#2d3436', '#636e72', '#00b894', '#55a3ff', '#00cec9'],
        neon: ['#ff00ff', '#00ffff', '#ff0080', '#00ff00', '#ffff00'],
        pastel: ['#ffeaa7', '#dfe6e9', '#fd79a8', '#a29bfe', '#55efc4'],
        midnight: ['#2c3e50', '#34495e', '#1abc9c', '#3498db', '#9b59b6'],
        fire: ['#e74c3c', '#c0392b', '#d35400', '#e67e22', '#f39c12'],
        nature: ['#27ae60', '#2ecc71', '#3498db', '#f1c40f', '#e74c3c'],
        candy: ['#ff6b6b', '#feca57', '#48dbfb', '#ff9ff3', '#1dd1a1'],
        arabic: ['#d4af37', '#c9a227', '#f4e4bc', '#8b4513', '#2f1810']
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ColorUtils;
}
