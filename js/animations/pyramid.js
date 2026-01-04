/* ===================================================
   ASHKAL - Pyramid Animation
   Square-based pyramid shape
   =================================================== */

(function () {
    'use strict';

    /**
     * Pyramid Animation
     * Letters form a square pyramid
     */
    function pyramidAnimation(letters, time, options = {}) {
        const amplitude = options.amplitude || 50;
        const speed = options.speed || 1;

        const height = amplitude * 3;
        const maxBaseSize = amplitude * 2.5;
        const rotationSpeed = speed * 0.8;

        letters.forEach((letter, index) => {
            const totalLetters = letters.length;
            const progress = index / Math.max(totalLetters - 1, 1); // 0 (top) to 1 (bottom) Or vice versa

            // Let's make 0 the top (tip) and 1 the bottom (base)
            const y = (progress - 0.5) * height;

            // Current square size (radius roughly)
            const currentSize = progress * maxBaseSize;

            // Walk around the perimeter of the square
            // We need to map an angle or linear distance to a square perimeter
            // Simple approach: Use polar coordinates but project to square

            // Spiraling down
            const angle = progress * Math.PI * 8 + time * rotationSpeed;

            // Project circular angle to square boundary
            // This maps the circular coordinates to a square
            // x = r * cos(a), z = r * sin(a) -> standard circle
            // To make it square:
            // x = clamp to +/- size?

            // Alternative: Simple circular cone but with sharp corners?
            // True square spiral:
            // We use standard trigonometry but modify radius based on angle to fit square

            // angle modulo PI/2 varies from 0 to PI/2
            // r = size / cos(angle - floor(angle/(PI/2))*PI/2 - PI/4) ?? 
            // Simpler: standard circle is fine, but let's try to make it look "sharper" like a pyramid or just keep it conical?
            // The prompt asked for "Pyramid". A pyramid has flat sides.

            // Let's maximize x or z to fit square
            const rawCos = Math.cos(angle);
            const rawSin = Math.sin(angle);

            // Square logic: max(|cos|, |sin|) determines scaling
            const absCos = Math.abs(rawCos);
            const absSin = Math.abs(rawSin);
            const maxVal = Math.max(absCos, absSin);

            // r for square = currentSize / maxVal
            // This pushes the circle out to fill the square
            let rSquare = currentSize;
            if (maxVal > 0.001) {
                rSquare = currentSize / maxVal;
            }

            const x = rawCos * rSquare;
            const z = rawSin * rSquare;

            // Rotate the whole pyramid
            const rot = time * rotationSpeed * 0.2;
            const xRot = x * Math.cos(rot) - z * Math.sin(rot);
            const zRot = x * Math.sin(rot) + z * Math.cos(rot);

            const normalizedZ = zRot / maxBaseSize;

            letter.offsetX = xRot;
            letter.offsetY = y;

            letter.scale = MathUtils.map(normalizedZ, -1, 1, 0.5, 1.1);
            letter.opacity = MathUtils.map(normalizedZ, -1, 1, 0.3, 1);

            letter.rotation = 0;
        });
    }

    // Register animation
    if (typeof AnimationBase !== 'undefined') {
        AnimationBase.register('pyramid', pyramidAnimation);
    } else {
        window.Animations = window.Animations || {};
        window.Animations.pyramid = pyramidAnimation;
    }
})();
