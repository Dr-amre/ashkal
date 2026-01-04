/* ===================================================
   TOOLIZY - Flag Animation
   Waving flag background
   =================================================== */

(function () {
    'use strict';

    /**
     * Flag - Text on a waving flag background
     */
    function Flag(letters, time, options = {}) {
        const {
            amplitude = 40,
            frequency = 3,
        } = options;

        letters.forEach((letter, i) => {
            const total = letters.length;
            const normalizedIndex = i / Math.max(total - 1, 1);

            // Wave calculation matches background
            const phase = normalizedIndex * Math.PI * 2 - time * frequency;
            const y = Math.sin(phase) * amplitude;

            letter.offsetY = y;
            // Slight shear/rotation to match surface normal
            letter.rotation = Math.cos(phase) * 0.1;
            letter.color = '#ffffff';
        });
    }

    /**
     * Render waving flag background
     */
    Flag.renderBackground = function (ctx, letters, time, options) {
        if (letters.length < 2) return;

        const { amplitude, frequency, fontSize } = options;
        const flagHeight = fontSize * 3;

        const startX = letters[0].x + letters[0].offsetX - 20;
        const endX = letters[letters.length - 1].x + letters[letters.length - 1].offsetX + 20;
        const width = endX - startX;
        const steps = 50;

        ctx.beginPath();

        // Top edge
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const x = startX + t * width;
            const phase = t * Math.PI * 2 - time * frequency;
            const y = letters[0].originalY + Math.sin(phase) * amplitude;

            if (i === 0) ctx.moveTo(x, y - flagHeight / 2);
            else ctx.lineTo(x, y - flagHeight / 2);
        }

        // Right edge
        let lastT = 1;
        let lastPhase = lastT * Math.PI * 2 - time * frequency;
        let lastY = letters[0].originalY + Math.sin(lastPhase) * amplitude;
        ctx.lineTo(startX + width, lastY + flagHeight / 2);

        // Bottom edge
        for (let i = steps; i >= 0; i--) {
            const t = i / steps;
            const x = startX + t * width;
            const phase = t * Math.PI * 2 - time * frequency;
            const y = letters[0].originalY + Math.sin(phase) * amplitude;

            ctx.lineTo(x, y + flagHeight / 2);
        }

        ctx.closePath();

        // Flag gradient
        const gradient = ctx.createLinearGradient(startX, 0, endX, 0);
        gradient.addColorStop(0, '#FF416C');
        gradient.addColorStop(1, '#FF4B2B');

        ctx.fillStyle = gradient;
        ctx.fill();

        // Add "pole" if needed, but keeping it simple for now

        // Shine/Shadow overlay for 3D fold effect
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        // ... (complex shading could go here)
        ctx.globalCompositeOperation = 'source-over';
    };

    // Register animation
    if (window.AnimationBase) {
        window.AnimationBase.register('flag', Flag);
    } else if (window.Animations) {
        window.Animations['flag'] = Flag;
        window.Animations['flag'].renderBackground = Flag.renderBackground;
    }
})();
