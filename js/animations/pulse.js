/* ===================================================
   ASHKAL - Pulse Animation
   Glow and pulse effects
   =================================================== */

(function () {
    function pulse(letters, time, options = {}) {
        const {
            amplitude = 30,
            frequency = 2
        } = options;

        for (let i = 0; i < letters.length; i++) {
            const letter = letters[i];
            const t = time * frequency;
            const offset = i * 0.2;

            // Pulsing scale
            const pulseValue = Math.sin(t + offset);
            letter.scale = 1 + pulseValue * 0.3;

            // Slight position breathing
            letter.offsetY = Math.sin(t * 0.5 + offset) * amplitude * 0.2;
            letter.offsetX = Math.cos(t * 0.3 + offset) * amplitude * 0.1;

            // Opacity pulse
            letter.opacity = 0.7 + Math.abs(pulseValue) * 0.3;

            // No rotation for clean pulse effect
            letter.rotation = 0;

            // Color cycling could be added via letter.color
            // Using HSL shift
            const hue = (time * 20 + i * 10) % 360;
            letter.color = `hsl(${hue}, 80%, 65%)`;
        }
    }

    AnimationBase.register('pulse', pulse);
})();
