/* ===================================================
   ASHKAL - Torus Animation
   Donut shape animation
   =================================================== */

(function () {
    'use strict';

    /**
     * Torus Animation
     * Letters spiral around the tube of a torus (donut)
     */
    function torusAnimation(letters, time, options = {}) {
        const amplitude = options.amplitude || 50; // Main radius (R)
        const speed = options.speed || 1;

        const R = amplitude * 1.5; // Distance from center of hole to center of tube
        const r = amplitude * 0.5; // Radius of the tube itself

        const rotationSpeed = speed * 0.5;

        letters.forEach((letter, index) => {
            const totalLetters = letters.length;
            const progress = index / totalLetters;

            // Angle around the main ring (phi)
            const phi = progress * Math.PI * 2 + time * rotationSpeed;

            // Angle around the tube (theta) - creates the spiral effect
            const theta = progress * Math.PI * 10 + time * speed * 2;

            // Torus parametric equations
            // x = (R + r cos theta) cos phi
            // y = (R + r cos theta) sin phi
            // z = r sin theta

            // Adjust for screen orientation (top down view vs side view)
            // We want to see the donut tilted

            // Base torus positions
            let tx = (R + r * Math.cos(theta)) * Math.cos(phi);
            let ty = (R + r * Math.cos(theta)) * Math.sin(phi);
            let tz = r * Math.sin(theta);

            // Tilt the torus X axis (rotate around X)
            const tiltAngle = Math.PI / 3; // 60 degrees tilt
            const y = ty * Math.cos(tiltAngle) - tz * Math.sin(tiltAngle);
            const z = ty * Math.sin(tiltAngle) + tz * Math.cos(tiltAngle);
            const x = tx;

            const normalizedZ = z / (R + r); // Approximate depth normalization

            letter.offsetX = x;
            letter.offsetY = y;

            letter.scale = MathUtils.map(normalizedZ, -0.5, 0.5, 0.5, 1.3);
            letter.opacity = MathUtils.map(normalizedZ, -0.5, 0.5, 0.3, 1);

            // Rotation can follow the spiral
            letter.rotation = phi + Math.PI / 2;
        });
    }

    // Register animation
    if (typeof AnimationBase !== 'undefined') {
        AnimationBase.register('torus', torusAnimation);
    } else {
        window.Animations = window.Animations || {};
        window.Animations.torus = torusAnimation;
    }
})();
