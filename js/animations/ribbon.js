/* ===================================================
   ASHKAL - Ribbon Animation
   Elastic ribbon flow effect
   =================================================== */

(function () {
    function ribbon(letters, time, options = {}) {
        const {
            amplitude = 50,
            frequency = 2
        } = options;

        for (let i = 0; i < letters.length; i++) {
            const letter = letters[i];
            const t = time * frequency;
            const offset = i * 0.4;

            // Create flowing ribbon motion using multiple sine waves
            const wave1 = Math.sin(t + offset) * amplitude;
            const wave2 = Math.sin(t * 1.5 + offset * 1.2) * amplitude * 0.5;
            const wave3 = Math.cos(t * 0.7 + offset * 0.8) * amplitude * 0.3;

            letter.offsetY = wave1 + wave2;
            letter.offsetX = wave3;

            // Rotation follows the wave slope
            const slope = Math.cos(t + offset) * 0.3;
            letter.rotation = slope;

            // Scale based on position in wave
            letter.scale = 1 + Math.sin(t + offset) * 0.1;

            // Slight opacity variation
            letter.opacity = 0.8 + Math.abs(Math.sin(t + offset)) * 0.2;
        }
    }

    AnimationBase.register('ribbon', ribbon);
})();
