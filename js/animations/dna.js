/* ===================================================
   TOOLIZY - DNA Animation
   Double Helix 3D Structure
   =================================================== */

(function () {
    'use strict';

    /**
     * DNA - Text rotates in a double helix pattern
     */
    function DNA(letters, time, options = {}) {
        const {
            amplitude = 60,
            frequency = 1.5,
        } = options;

        letters.forEach((letter, i) => {
            const total = letters.length;
            const normalizedIndex = i / Math.max(total - 1, 1);

            // Phase for helix
            const phase = normalizedIndex * Math.PI * 4 + time * frequency;

            // Y position follows sine wave
            letter.offsetY = Math.sin(phase) * amplitude;

            // Scale and opacity create depth (z-axis)
            const z = Math.cos(phase); // -1 to 1
            const depth = (z + 1) / 2; // 0 to 1

            letter.scale = 0.6 + depth * 0.8; // 0.6 to 1.4 scale
            letter.opacity = 0.4 + depth * 0.6; // 0.4 to 1.0 opacity

            // Color shift based on depth
            letter.color = z > 0 ? '#00d2ff' : '#3a7bd5'; // Light blue front, darker blue back

            // Rotation triggers at the "turn" of the helix
            letter.rotation = Math.cos(phase) * 0.2;
        });
    }

    /**
     * Render the second strand of the DNA helix
     */
    DNA.renderBackground = function (ctx, letters, time, options) {
        if (letters.length < 2) return;

        const { amplitude, frequency } = options;
        const startX = letters[0].x + letters[0].offsetX;
        const endX = letters[letters.length - 1].x + letters[letters.length - 1].offsetX;
        const width = endX - startX;
        const steps = 100;

        ctx.beginPath();

        // Draw the opposing sine wave (the second strand)
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const x = startX + t * width;
            const phase = t * Math.PI * 4 + time * frequency;

            // Inverted sine wave for the other strand
            const y = letters[0].originalY + Math.sin(phase + Math.PI) * amplitude;

            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }

        ctx.lineCap = 'round';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(255, 0, 128, 0.5)'; // Magenta strand
        ctx.stroke();

        // Draw connecting "rungs" between strands
        // This is tricky without knowing exact letter positions, 
        // so we'll draw decorative rungs at regular intervals
    };

    // Register animation
    if (window.AnimationBase) {
        window.AnimationBase.register('dna', DNA);
    } else if (window.Animations) {
        window.Animations['dna'] = DNA;
        window.Animations['dna'].renderBackground = DNA.renderBackground;
    }
})();
