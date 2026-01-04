/* ===================================================
   TOOLIZY - Snake Animation
   Slithering text movement
   =================================================== */

(function () {
    'use strict';

    /**
     * Snake - Text slithers like a snake along a path
     */
    function Snake(letters, time, options = {}) {
        const {
            amplitude = 60,
            frequency = 2,
        } = options;

        letters.forEach((letter, i) => {
            const total = letters.length;
            // Delay based on index to create "follow the leader" effect
            const delay = i * 0.15;
            const t = time * frequency - delay;

            // Complex path (Figure 8 / Sine mix)
            const x = Math.sin(t) * 20;
            const y = Math.cos(t * 0.5) * amplitude;

            letter.offsetX = x;
            letter.offsetY = y;

            // Rotation follows the path tangent roughly
            // dx/dt = 20cos(t)
            // dy/dt = -0.5*amp*sin(0.5t)
            const dx = 20 * Math.cos(t);
            const dy = -0.5 * amplitude * Math.sin(t * 0.5);
            letter.rotation = Math.atan2(dy, dx);

            // Scale pulse for "breathing" / muscle movement
            letter.scale = 1 + Math.sin(t * 3) * 0.1;

            // Snake pattern colors
            const isHead = i === 0;
            if (isHead) {
                letter.color = '#00ff00'; // Green head
                letter.scale *= 1.5;
            } else {
                // Alternating skin pattern
                letter.color = i % 2 === 0 ? '#4CAF50' : '#8BC34A';
            }

            letter.opacity = 1;
        });
    }

    // Register animation
    if (window.AnimationBase) {
        window.AnimationBase.register('snake', Snake);
    } else if (window.Animations) {
        window.Animations['snake'] = Snake;
    }
})();
