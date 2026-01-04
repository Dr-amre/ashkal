/* ===================================================
   ASHKAL - Sphere Animation
   3D Spherical Distribution
   =================================================== */

(function () {
    'use strict';

    /**
     * Sphere Animation
     * Letters distributed on a sphere surface using Fibonacci Spiral
     */
    function sphereAnimation(letters, time, options = {}) {
        const amplitude = options.amplitude || 50;
        const speed = options.speed || 1;

        const radius = amplitude * 1.8;
        const rotationSpeed = speed * 0.5;

        // Golden Ratio
        const phi = Math.PI * (3 - Math.sqrt(5));

        letters.forEach((letter, index) => {
            const totalLetters = letters.length;

            // Fibonacci Sphere Algorithm
            const yPos = 1 - (index / (totalLetters - 1)) * 2; // y varies from 1 to -1
            const eps = Math.sqrt(1 - yPos * yPos); // radius at y

            const theta = phi * index + time * rotationSpeed; // base angle + rotation

            const x = Math.cos(theta) * eps * radius;
            const z = Math.sin(theta) * eps * radius;
            const y = yPos * radius;

            // Now rotate the whole sphere slightly on X axis to show top/bottom better
            const tilt = 0.2;
            const yFinal = y * Math.cos(tilt) - z * Math.sin(tilt);
            const zFinal = y * Math.sin(tilt) + z * Math.cos(tilt);

            // Normalized Z for depth
            const normalizedZ = zFinal / radius;

            letter.offsetX = x;
            letter.offsetY = yFinal;

            letter.scale = MathUtils.map(normalizedZ, -1, 1, 0.5, 1.2);
            letter.opacity = MathUtils.map(normalizedZ, -1, 1, 0.2, 1);

            // Hide back faces if desired, or just fade them
            // if (zFinal < 0) letter.opacity *= 0.5;

            letter.rotation = 0;
        });
    }

    // Register animation
    if (typeof AnimationBase !== 'undefined') {
        AnimationBase.register('sphere', sphereAnimation);
    } else {
        window.Animations = window.Animations || {};
        window.Animations.sphere = sphereAnimation;
    }
})();
