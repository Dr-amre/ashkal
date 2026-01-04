/* ===================================================
   ASHKAL - Ladder Animation
   Text forms a twisting ladder structure
   =================================================== */

(function () {
    'use strict';

    /**
     * Ladder Animation
     * Letters stack and twist upwards like a DNA ladder
     */
    function ladderAnimation(letters, time, options = {}) {
        const amplitude = options.amplitude || 50;
        const speed = options.speed || 1;

        const rotationSpeed = speed * 0.5;
        const height = amplitude * 4;

        letters.forEach((letter, index) => {
            const totalLetters = letters.length;
            const progress = index / Math.max(totalLetters - 1, 1);

            // Vertical position
            const y = (progress - 0.5) * height;

            // Twist angle
            const angle = progress * Math.PI * 4 + time * rotationSpeed;

            // Ladder width (radius)
            const r = amplitude;

            // Letters position on the rim? Or as rungs?
            // "Ladder" usually means rungs. 
            // Let's make letters rotate 90 deg and sit horizontally like steps

            const x = Math.sin(angle) * (r * 0.5); // Slight wobble?
            const z = Math.cos(angle) * (r * 0.5);

            // Scale based on depth
            const normalizedZ = Math.cos(angle);

            letter.offsetX = x;
            letter.offsetY = y;

            letter.scale = MathUtils.map(normalizedZ, -1, 1, 0.8, 1.1);
            letter.opacity = MathUtils.map(normalizedZ, -1, 1, 0.6, 1);

            // The Key to "Ladder" look:
            // Rotate the letter so it looks like a flat step
            letter.rotation = 0; // Or tilt it?

            // Actually, a DNA ladder twists.
            // Let's rotate the letter on Z to match the helix angle
            // This makes it look like the letter ITSELF is twisting
            letter.rotation = angle;
        });
    }

    // Register animation
    if (typeof AnimationBase !== 'undefined') {
        AnimationBase.register('ladder', ladderAnimation);
    } else {
        window.Animations = window.Animations || {};
        window.Animations.ladder = ladderAnimation;
    }
})();
