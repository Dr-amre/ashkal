/* ===================================================
   TOOLIZY - Ribbon Advanced Animation
   3D Ribbon with solid background rendering
   =================================================== */

(function () {
    'use strict';

    /**
     * Ribbon Advanced - Draws a solid 3D ribbon behind the text
     */
    function RibbonAdvanced(letters, time, options = {}) {
        const {
            amplitude = 80,
            frequency = 1.5,
            layers = 5,
            centerX = 300
        } = options;

        // Calculate positions for letters
        letters.forEach((letter, i) => {
            const total = letters.length;
            const normalizedIndex = i / Math.max(total - 1, 1);

            // Wave motion
            const wavePhase = normalizedIndex * Math.PI * 4 + time * frequency;
            const waveY = Math.sin(wavePhase) * amplitude;

            letter.offsetY = waveY;
            letter.rotation = Math.cos(wavePhase) * 0.2;
            letter.scale = 1;
            letter.opacity = 1;
            letter.color = '#ffffff'; // White text on colored ribbon
        });
    }

    /**
     * Render the solid ribbon background
     */
    RibbonAdvanced.renderBackground = function (ctx, letters, time, options) {
        if (letters.length < 2) return;

        const { amplitude, frequency, fontSize } = options;
        const ribbonWidth = fontSize * 1.5; // Height of the ribbon strip

        // Gradients for the ribbon
        const gradient = ctx.createLinearGradient(0, 0, ctx.canvas.width, 0);
        gradient.addColorStop(0, '#FF0080'); // Pink
        gradient.addColorStop(0.5, '#7928CA'); // Purple
        gradient.addColorStop(1, '#FF0080'); // Pink loop

        ctx.beginPath();

        // Top edge of ribbon
        // We'll interpolate specific points since letters might be sparse
        // Better: Draw a continuous sine wave that matches the letter positions

        const startX = letters[0].x + letters[0].offsetX;
        const endX = letters[letters.length - 1].x + letters[letters.length - 1].offsetX;
        const width = endX - startX;
        const steps = 100;

        // Draw top edge
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const x = startX + t * width;

            // Calculate Y exactly like the letter positioning
            const wavePhase = t * Math.PI * 4 + time * frequency;
            const y = letters[0].originalY + Math.sin(wavePhase) * amplitude;

            if (i === 0) ctx.moveTo(x, y - ribbonWidth / 2);
            else ctx.lineTo(x, y - ribbonWidth / 2);
        }

        // Draw bottom edge
        for (let i = steps; i >= 0; i--) {
            const t = i / steps;
            const x = startX + t * width;

            const wavePhase = t * Math.PI * 4 + time * frequency;
            const y = letters[0].originalY + Math.sin(wavePhase) * amplitude;

            ctx.lineTo(x, y + ribbonWidth / 2);
        }

        ctx.closePath();

        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Add 3D "Shadow" backside
        ctx.save();
        ctx.globalCompositeOperation = 'destination-over';
        ctx.translate(10, 10); // Shadow offset
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fill();
        ctx.restore();
    };

    // Register animation
    if (window.AnimationBase) {
        window.AnimationBase.register('ribbon-advanced', RibbonAdvanced);
    } else if (window.Animations) {
        window.Animations['ribbon-advanced'] = RibbonAdvanced;
        // Manually attach if using old system
        window.Animations['ribbon-advanced'].renderBackground = RibbonAdvanced.renderBackground;
    }
})();
