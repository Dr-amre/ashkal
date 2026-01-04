/* ===================================================
   ASHKAL - Cone Animation
   3D Conical Spiral
   =================================================== */

(function () {
    'use strict';

    /**
     * Cone Animation
     * Letters form a cone shape (Christmas tree style)
     */
    function coneAnimation(letters, time, options = {}) {
        const amplitude = options.amplitude || 50;
        const speed = options.speed || 1;

        const rotationSpeed = speed * 0.8;
        const height = amplitude * 3; // Total height of the cone

        letters.forEach((letter, index) => {
            const totalLetters = letters.length;
            const progress = index / Math.max(totalLetters - 1, 1); // 0 (top) to 1 (bottom)

            // Radius increases as we go down (cone shape)
            const currentRadius = progress * amplitude * 2.5;

            // Spiral angle
            const spirals = 3; // How many times it wraps around
            const angleOffset = progress * Math.PI * 2 * spirals;
            const currentAngle = angleOffset + time * rotationSpeed;

            // 3D Position
            const x = Math.sin(currentAngle) * currentRadius;
            const z = Math.cos(currentAngle) * currentRadius;
            const y = (progress - 0.5) * height; // Center vertically

            // Depth calculation using Z
            const normalizedZ = Math.cos(currentAngle);

            letter.offsetX = x;
            letter.offsetY = y;

            // Depth effects
            letter.scale = MathUtils.map(normalizedZ, -1, 1, 0.5, 1.1) * (0.8 + 0.4 * progress); // Bottom letters slightly larger
            letter.opacity = MathUtils.map(normalizedZ, -1, 1, 0.3, 1);

            // Rotation to face camera mostly, but follow curve
            letter.rotation = 0;
        });
    }

    // Register animation
    if (typeof AnimationBase !== 'undefined') {
        AnimationBase.register('cone', coneAnimation);
    } else {
        window.Animations = window.Animations || {};
        window.Animations.cone = coneAnimation;
    }
})();
