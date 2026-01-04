/* ===================================================
   ASHKAL - Gravity Animation
   Physics-based falling and bouncing
   =================================================== */

(function () {
    // Store gravity state per session
    let gravityState = {
        initialized: false,
        startTime: 0
    };

    function gravity(letters, time, options = {}) {
        const {
            amplitude = 100,
            frequency = 1,
            height = 600
        } = options;

        // Initialize on first run
        if (!gravityState.initialized || letters[0]?.gravityReset) {
            gravityState.initialized = true;
            gravityState.startTime = time;
            for (const letter of letters) {
                letter.gravityVelocity = 0;
                letter.gravityY = -height / 2 - Math.random() * 200; // Start above
                letter.gravityDelay = letter.index * 0.1; // Stagger drops
                letter.gravityReset = false;
                letter.bouncesLeft = 3;
            }
        }

        const g = 1500; // Gravity acceleration
        const bounciness = 0.6;
        const groundY = amplitude;

        for (const letter of letters) {
            const elapsed = time - gravityState.startTime - letter.gravityDelay;

            if (elapsed < 0) {
                // Not yet started falling
                letter.opacity = 0;
                letter.offsetY = -height;
                continue;
            }

            letter.opacity = 1;

            // Apply gravity
            letter.gravityVelocity += g * 0.016; // Approximate delta time
            letter.gravityY += letter.gravityVelocity * 0.016;

            // Bounce off ground
            if (letter.gravityY > groundY) {
                letter.gravityY = groundY;

                if (letter.bouncesLeft > 0 && Math.abs(letter.gravityVelocity) > 50) {
                    letter.gravityVelocity *= -bounciness;
                    letter.bouncesLeft--;

                    // Squash on impact
                    letter.scale = 1.3;
                } else {
                    letter.gravityVelocity = 0;
                    letter.gravityY = groundY;
                }
            }

            // Apply to letter
            letter.offsetY = letter.gravityY;

            // Recover from squash
            letter.scale = MathUtils.lerp(letter.scale || 1, 1, 0.2);

            // Rotation during fall
            if (letter.gravityY < groundY - 10) {
                letter.rotation = Math.sin(elapsed * 10) * 0.3;
            } else {
                letter.rotation = MathUtils.lerp(letter.rotation || 0, 0, 0.3);
            }

            letter.offsetX = 0;
        }
    }

    // Reset function
    gravity.reset = function () {
        gravityState.initialized = false;
    };

    AnimationBase.register('gravity', gravity);
})();
