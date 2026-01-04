/* ===================================================
   TOOLIZY - Stripes Animation
   Multi-colored wavy stripes text effect
   =================================================== */

(function () {
    'use strict';

    /**
     * Stripes Animation - Creates colorful wavy stripe patterns
     * Like Space Type Generator's stripe mode
     */
    function Stripes(letters, time, options = {}) {
        const {
            amplitude = 100,
            frequency = 2,
            stripeCount = 4,
            centerY = 300,
            width = 800
        } = options;

        // Bold primary color palette
        const stripeColors = [
            '#2962FF', // Blue
            '#FFEB3B', // Yellow
            '#FF5252', // Red
            '#2962FF', // Blue
            '#FFEB3B', // Yellow
        ];

        letters.forEach((letter, i) => {
            const total = letters.length;
            const normalizedIndex = i / Math.max(total - 1, 1);

            // Main wave
            const waveOffset = time * frequency;
            const phase = normalizedIndex * Math.PI * 6 - waveOffset;

            // Multi-frequency wave for more complex motion
            const wave1 = Math.sin(phase) * amplitude;
            const wave2 = Math.sin(phase * 1.5 + 1) * (amplitude * 0.4);
            const wave3 = Math.sin(phase * 0.5 - time) * (amplitude * 0.2);

            letter.offsetY = wave1 + wave2 + wave3;

            // Horizontal compression at wave peaks
            const compression = Math.cos(phase) * 0.1;
            letter.offsetX = compression * 10 * normalizedIndex;

            // Rotation to follow wave contour
            const slope = Math.cos(phase) * 0.2;
            letter.rotation = slope;

            // Stripe coloring based on wave position
            const stripePosition = Math.floor((normalizedIndex * stripeCount + time * 0.3) % stripeColors.length);
            letter.color = stripeColors[stripePosition];

            // Slight scale breathing
            letter.scale = 1 + Math.sin(time * 2 + i * 0.5) * 0.05;

            letter.opacity = 1;
        });
    }

    // Register animation
    if (window.AnimationBase) {
        window.AnimationBase.register('stripes', Stripes);
    } else if (window.Animations) {
        window.Animations['stripes'] = Stripes;
    }
})();
