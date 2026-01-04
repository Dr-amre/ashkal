/* ===================================================
   ASHKAL - Liquid Animation
   Fluid/liquid text morphing effect
   =================================================== */

(function () {
    function liquid(letters, time, options = {}) {
        const {
            amplitude = 30,
            frequency = 1.5
        } = options;

        for (let i = 0; i < letters.length; i++) {
            const letter = letters[i];
            const t = time * frequency;

            // Use noise for organic fluid movement
            const noiseX = MathUtils.noise(i * 0.3, t * 0.5) * 2 - 1;
            const noiseY = MathUtils.noise(i * 0.3 + 100, t * 0.5) * 2 - 1;
            const noiseScale = MathUtils.noise(i * 0.3 + 200, t * 0.3);

            // Fluid displacement
            letter.offsetX = noiseX * amplitude;
            letter.offsetY = noiseY * amplitude;

            // Blob-like scaling
            const scaleX = 1 + noiseScale * 0.3;
            const scaleY = 1 + (1 - noiseScale) * 0.3;
            letter.scale = (scaleX + scaleY) / 2;

            // Rotation based on flow direction
            letter.rotation = Math.atan2(noiseY, noiseX) * 0.1;

            // Slight transparency variation
            letter.opacity = 0.85 + noiseScale * 0.15;
        }
    }

    AnimationBase.register('liquid', liquid);
})();
