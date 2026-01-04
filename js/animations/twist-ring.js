/* ===================================================
   ASHKAL - Twist Ring Animation
   A twisted circular helix (Mobius-like)
   =================================================== */

(function () {
    'use strict';

    /**
     * Twist Ring Animation
     * Circle that twists on itself
     */
    function twistRingAnimation(letters, time, options = {}) {
        const amplitude = options.amplitude || 50;
        const speed = options.speed || 1;

        const R = amplitude * 1.5; // Ring radius
        const rotationSpeed = speed * 0.5;

        letters.forEach((letter, index) => {
            const totalLetters = letters.length;

            // Position on the main ring
            const angleStep = (Math.PI * 2) / totalLetters;
            const theta = index * angleStep + time * rotationSpeed;

            // 3D Ring Position
            const x = Math.sin(theta) * R;
            const z = Math.cos(theta) * R;

            // Add the "Twist" (Up and Down motion on the ring)
            // Determine how many twists the ring has (e.g., 3 peaks)
            const twists = 3;
            const y = Math.sin(theta * twists) * (amplitude * 0.4);

            // Rotate the letter to follow the twist surface
            // The normal of the surface twists
            const twistAngle = Math.cos(theta * twists) * Math.PI * 0.5;

            // Project 3D
            const normalizedZ = z / R;

            letter.offsetX = x;
            letter.offsetY = y;

            letter.scale = MathUtils.map(normalizedZ, -1, 1, 0.6, 1.2);
            letter.opacity = MathUtils.map(normalizedZ, -1, 1, 0.4, 1);

            // Complex rotation: Face center + Twist
            letter.rotation = theta + twistAngle;
        });
    }

    // Register animation
    if (typeof AnimationBase !== 'undefined') {
        AnimationBase.register('twist-ring', twistRingAnimation);
    } else {
        window.Animations = window.Animations || {};
        window.Animations['twist-ring'] = twistRingAnimation;
    }
})();
