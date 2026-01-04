/* ===================================================
   ASHKAL - Spiral Animation
   Spiral motion with golden ratio spacing
   =================================================== */

(function () {
    'use strict';

    const PHI = 1.618033988749895; // Golden ratio

    /**
     * Spiral Animation
     * Letters spiral inward/outward with golden ratio spacing
     */
    function spiralAnimation(letters, time, options = {}) {
        const amplitude = options.amplitude || 50;
        const speed = options.speed || 1;
        const frequency = options.frequency || 2;

        const spiralSpeed = speed * 0.3;
        const expansionRate = frequency * 0.5;

        letters.forEach((letter, index) => {
            const totalLetters = letters.length;
            const progress = index / Math.max(totalLetters - 1, 1);

            // Spiral parameters using golden angle
            const goldenAngle = Math.PI * 2 / (PHI * PHI);
            const baseAngle = index * goldenAngle;
            const currentAngle = baseAngle + time * spiralSpeed;

            // Radius increases with index (Fermat spiral)
            const baseRadius = Math.sqrt(index + 1) * (amplitude * 0.5);
            const pulsatingRadius = baseRadius + Math.sin(time * speed * 2 + index * 0.5) * 10;

            // Calculate position
            letter.offsetX = Math.cos(currentAngle) * pulsatingRadius;
            letter.offsetY = Math.sin(currentAngle) * pulsatingRadius;

            // Scale based on position in spiral
            letter.scale = MathUtils.map(progress, 0, 1, 0.6, 1.2);

            // Rotation follows spiral tangent
            letter.rotation = currentAngle + Math.PI / 2;

            // Opacity with subtle fade
            letter.opacity = MathUtils.map(Math.sin(time * speed + index * 0.3), -1, 1, 0.7, 1);
        });
    }

    // Register animation
    if (typeof AnimationBase !== 'undefined') {
        AnimationBase.register('spiral', spiralAnimation);
    } else {
        window.Animations = window.Animations || {};
        window.Animations.spiral = spiralAnimation;
    }
})();
