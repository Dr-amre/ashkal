/* ===================================================
   TOOLIZY - Rainbow Wave Animation
   Colorful cascading rainbow wave effect
   =================================================== */

(function () {
    'use strict';

    /**
     * Rainbow Wave Animation - Creates flowing rainbow color waves
     */
    function RainbowWave(letters, time, options = {}) {
        const {
            amplitude = 60,
            frequency = 2,
            centerY = 300
        } = options;

        letters.forEach((letter, i) => {
            const total = letters.length;
            const normalizedIndex = i / Math.max(total - 1, 1);

            // Wave motion
            const phase = normalizedIndex * Math.PI * 4 - time * frequency;
            letter.offsetY = Math.sin(phase) * amplitude;

            // Horizontal wave
            letter.offsetX = Math.cos(phase * 0.5 + time) * 20;

            // Rotation follows wave
            letter.rotation = Math.cos(phase) * 0.1;

            // Scale breathing
            letter.scale = 1 + Math.sin(phase + time) * 0.1;

            // Rainbow HSL color
            const hue = ((normalizedIndex * 360) + time * 50) % 360;
            letter.color = `hsl(${hue}, 80%, 60%)`;

            letter.opacity = 1;
        });
    }

    // Register animation
    if (window.AnimationBase) {
        window.AnimationBase.register('rainbow-wave', RainbowWave);
    } else if (window.Animations) {
        window.Animations['rainbow-wave'] = RainbowWave;
    }
})();
