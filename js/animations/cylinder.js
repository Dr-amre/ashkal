/* ===================================================
   ASHKAL - Cylinder Animation
   3D cylindrical rotation effect
   =================================================== */

(function () {
    'use strict';

    /**
     * Cylinder Animation
     * Letters wrap around a virtual 3D cylinder
     */
    function cylinderAnimation(letters, time, options = {}) {
        const amplitude = options.amplitude || 50;
        const speed = options.speed || 1;
        const frequency = options.frequency || 2;

        const radius = amplitude * 2;
        const rotationSpeed = speed * 0.5;

        letters.forEach((letter, index) => {
            const totalLetters = letters.length;
            const angleOffset = (index / totalLetters) * Math.PI * 2;
            const currentAngle = angleOffset + time * rotationSpeed;

            // 3D cylinder projection
            const x = Math.sin(currentAngle) * radius;
            const z = Math.cos(currentAngle);

            // Depth-based scaling (perspective)
            const scale = MathUtils.map(z, -1, 1, 0.5, 1.2);
            const opacity = MathUtils.map(z, -1, 1, 0.3, 1);

            // Only show front half of cylinder
            if (z > -0.3) {
                letter.offsetX = x;
                letter.offsetY = 0;
                letter.scale = scale;
                letter.opacity = opacity;
                letter.rotation = 0;
            } else {
                letter.opacity = 0;
            }
        });
    }

    // Register animation
    if (typeof AnimationBase !== 'undefined') {
        AnimationBase.register('cylinder', cylinderAnimation);
    } else {
        window.Animations = window.Animations || {};
        window.Animations.cylinder = cylinderAnimation;
    }
})();
