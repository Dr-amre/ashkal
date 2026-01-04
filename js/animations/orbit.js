/* ===================================================
   ASHKAL - Orbit Animation
   Circular/elliptical orbit motion
   =================================================== */

(function () {
    function orbit(letters, time, options = {}) {
        const {
            amplitude = 80,
            frequency = 0.8,
            centerX = 0,
            centerY = 0
        } = options;

        const total = letters.length;

        for (let i = 0; i < total; i++) {
            const letter = letters[i];
            const t = time * frequency;

            // Each letter orbits with phase offset
            const phaseOffset = (i / total) * Math.PI * 2;
            const angle = t + phaseOffset;

            // Elliptical orbit
            const radiusX = amplitude * (1 + Math.sin(t * 0.3) * 0.3);
            const radiusY = amplitude * 0.6 * (1 + Math.cos(t * 0.2) * 0.2);

            letter.offsetX = Math.cos(angle) * radiusX;
            letter.offsetY = Math.sin(angle) * radiusY;

            // Rotate to face direction of travel
            letter.rotation = angle + Math.PI / 2;

            // Scale based on Y position (depth illusion)
            const depth = (Math.sin(angle) + 1) / 2;
            letter.scale = 0.7 + depth * 0.6;

            // Opacity based on depth
            letter.opacity = 0.5 + depth * 0.5;
        }
    }

    AnimationBase.register('orbit', orbit);
})();
