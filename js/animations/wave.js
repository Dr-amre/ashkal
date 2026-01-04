/* ===================================================
   ASHKAL - Wave Animation
   Sinusoidal wave motion effect
   =================================================== */

(function () {
    function wave(letters, time, options = {}) {
        const {
            amplitude = 50,
            frequency = 2,
            phase = 0
        } = options;

        for (let i = 0; i < letters.length; i++) {
            const letter = letters[i];
            const offset = i * 0.3; // Phase offset per letter

            // Vertical wave
            letter.offsetY = Math.sin(time * frequency + offset + phase) * amplitude;

            // Optional horizontal sway
            letter.offsetX = Math.cos(time * frequency * 0.5 + offset) * amplitude * 0.2;

            // Subtle rotation
            letter.rotation = Math.sin(time * frequency + offset) * 0.1;

            // Subtle scale pulse
            letter.scale = 1 + Math.sin(time * frequency * 2 + offset) * 0.05;
        }
    }

    // Register animation
    AnimationBase.register('wave', wave);
})();
