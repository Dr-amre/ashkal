/* ===================================================
   ASHKAL - Magnetic Animation
   Mouse-reactive magnetic attraction
   =================================================== */

(function () {
    function magnetic(letters, time, options = {}) {
        const {
            amplitude = 100,
            mouse = { x: 0, y: 0, isOver: false },
            centerX = 0,
            centerY = 0
        } = options;

        for (let i = 0; i < letters.length; i++) {
            const letter = letters[i];

            if (mouse.isOver) {
                // Calculate distance to mouse
                const dx = mouse.x - letter.x;
                const dy = mouse.y - letter.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                // Magnetic attraction/repulsion based on distance
                const maxDistance = 300;
                const strength = Math.max(0, 1 - distance / maxDistance);

                // Move towards/away from mouse
                const attractionStrength = strength * amplitude;
                const angle = Math.atan2(dy, dx);

                // Spring back effect
                letter.offsetX = MathUtils.lerp(letter.offsetX || 0, Math.cos(angle) * attractionStrength, 0.1);
                letter.offsetY = MathUtils.lerp(letter.offsetY || 0, Math.sin(angle) * attractionStrength, 0.1);

                // Scale up when close to mouse
                letter.scale = MathUtils.lerp(letter.scale || 1, 1 + strength * 0.5, 0.1);

                // Rotate towards mouse
                letter.rotation = MathUtils.lerp(letter.rotation || 0, (Math.sin(distance * 0.01) * 0.2), 0.1);
            } else {
                // Spring back to original position
                letter.offsetX = MathUtils.lerp(letter.offsetX || 0, 0, 0.05);
                letter.offsetY = MathUtils.lerp(letter.offsetY || 0, 0, 0.05);
                letter.scale = MathUtils.lerp(letter.scale || 1, 1, 0.05);
                letter.rotation = MathUtils.lerp(letter.rotation || 0, 0, 0.05);

                // Idle floating animation
                const offset = i * 0.5;
                letter.offsetY += Math.sin(time * 2 + offset) * 5;
            }
        }
    }

    AnimationBase.register('magnetic', magnetic);
})();
