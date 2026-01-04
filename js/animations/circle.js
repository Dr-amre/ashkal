/* ===================================================
   ASHKAL - Circle Animation
   Perfect circular rotation (Ring)
   =================================================== */

(function () {
    'use strict';

    /**
     * Circle Animation
     * Letters form a perfect 3D ring
     */
    function circleAnimation(letters, time, options = {}) {
        const amplitude = options.amplitude || 50;
        const speed = options.speed || 1;

        // Use amplitude as radius
        const radius = amplitude * 1.5;
        const rotationSpeed = speed * (options.reverse ? -0.5 : 0.5);

        letters.forEach((letter, index) => {
            const totalLetters = letters.length;
            const angleStep = (Math.PI * 2) / totalLetters;
            const baseAngle = index * angleStep;

            // Rotate the entire ring over time
            const currentAngle = baseAngle + time * rotationSpeed;

            // Calculate 3D position (Circle on XZ plane)
            const x = Math.sin(currentAngle) * radius;
            const z = Math.cos(currentAngle) * radius;

            // Project 3D to 2D with perspective
            // Simple weak perspective projection
            const perspective = 1000;
            const zOffset = 400; // Push back to avoid near clipping
            const scale = perspective / (perspective + z + zOffset * 0.1); // Simplified scale logic

            // Reuse standard 2.5D logic logic commonly found in these animations
            // Scale based on Z depth (-1 to 1 range roughly)
            const normalizedZ = Math.cos(currentAngle); // -1 (back) to 1 (front)

            letter.offsetX = x;
            letter.offsetY = Math.sin(time * speed * 0.5) * 10; // Slight floating

            // Depth effects
            letter.scale = MathUtils.map(normalizedZ, -1, 1, 0.6, 1.2);
            letter.opacity = MathUtils.map(normalizedZ, -1, 1, 0.4, 1);

            // Rotation - face outward from center
            letter.rotation = currentAngle;
        });
    }

    // Register animation
    if (typeof AnimationBase !== 'undefined') {
        AnimationBase.register('circle', circleAnimation);
    } else {
        window.Animations = window.Animations || {};
        window.Animations.circle = circleAnimation;
    }
})();
