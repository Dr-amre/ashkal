/* ===================================================
   ASHKAL - Chain Animation
   Interlocking links effect
   =================================================== */

(function () {
    'use strict';

    /**
     * Chain Animation
     * Letters alternate rotation to look like chain links
     */
    function chainAnimation(letters, time, options = {}) {
        const amplitude = options.amplitude || 50;
        const speed = options.speed || 1;

        const waveSpeed = speed * 2;

        letters.forEach((letter, index) => {
            const totalLetters = letters.length;
            const normalizedIndex = index / totalLetters;

            // Sine wave path
            const angle = normalizedIndex * Math.PI * 4 + time * waveSpeed;
            const y = Math.sin(angle) * amplitude * 0.5;
            const x = Math.cos(angle) * amplitude * 0.2; // Slight X movement

            // Alternating rotation for links
            // Link 1 is flat (0), Link 2 is vertical (90 deg) relative to chain path
            const isEven = index % 2 === 0;
            const baseRotation = isEven ? 0 : Math.PI / 2;

            // Follow the wave tangent
            const tangent = Math.cos(angle) * 0.5; // Slope approximation

            letter.offsetX = x;
            letter.offsetY = y;

            letter.rotation = tangent + baseRotation;

            // Depth perception
            letter.scale = 1;
            letter.opacity = 1;
        });
    }

    // Register animation
    if (typeof AnimationBase !== 'undefined') {
        AnimationBase.register('chain', chainAnimation);
    } else {
        window.Animations = window.Animations || {};
        window.Animations.chain = chainAnimation;
    }
})();
