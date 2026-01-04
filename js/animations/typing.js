/* ===================================================
   ASHKAL - Typing Animation
   Cinematic typewriter reveal effect
   =================================================== */

(function () {
    // Store typing state per letter
    const typingState = new Map();

    function typing(letters, time, options = {}) {
        const {
            frequency = 1.5 // Characters per second
        } = options;

        const charsPerSecond = frequency * 2;
        const currentChar = Math.floor(time * charsPerSecond);

        for (let i = 0; i < letters.length; i++) {
            const letter = letters[i];

            if (i <= currentChar) {
                // Letter has been "typed"
                const timeSinceTyped = time - (i / charsPerSecond);

                // Pop in effect
                if (timeSinceTyped < 0.2) {
                    const t = timeSinceTyped / 0.2;
                    letter.scale = MathUtils.easeOutElastic(t);
                    letter.opacity = t;
                    letter.offsetY = (1 - t) * -30;
                } else {
                    letter.scale = 1;
                    letter.opacity = 1;
                    letter.offsetY = 0;

                    // Subtle idle animation after typed
                    letter.offsetY = Math.sin(time * 3 + i * 0.5) * 2;
                }

                letter.offsetX = 0;
                letter.rotation = 0;
            } else {
                // Letter not yet typed - invisible
                letter.scale = 0;
                letter.opacity = 0;
            }
        }

        // Cursor blink effect on last visible letter
        const lastTypedIndex = Math.min(currentChar, letters.length - 1);
        if (lastTypedIndex >= 0 && lastTypedIndex < letters.length) {
            const cursor = letters[lastTypedIndex];
            const blink = Math.floor(time * 2) % 2 === 0;

            // Add cursor effect (could be rendered separately)
            if (currentChar >= letters.length) {
                // All letters typed, subtle blink on last
                cursor.opacity = blink ? 1 : 0.8;
            }
        }
    }

    AnimationBase.register('typing', typing);
})();
