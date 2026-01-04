/* ===================================================
   ASHKAL - Calligraphy Animation
   Arabic calligraphy-style drawing effect
   =================================================== */

(function () {
    function calligraphy(letters, time, options = {}) {
        const {
            amplitude = 30,
            frequency = 1
        } = options;

        const drawSpeed = frequency * 3; // Characters per second
        const currentProgress = time * drawSpeed;

        for (let i = 0; i < letters.length; i++) {
            const letter = letters[i];
            const letterProgress = currentProgress - i;

            if (letterProgress < 0) {
                // Not yet started drawing
                letter.opacity = 0;
                letter.scale = 0;
                continue;
            }

            if (letterProgress < 1) {
                // Currently being drawn
                const t = MathUtils.easeOutQuad(letterProgress);

                // Stroke-like reveal
                letter.opacity = t;
                letter.scale = 0.5 + t * 0.5;

                // Simulate pen movement
                const penAngle = Math.PI * 0.25; // 45 degree angle (Arabic calligraphy)
                letter.offsetX = Math.cos(penAngle) * (1 - t) * amplitude;
                letter.offsetY = Math.sin(penAngle) * (1 - t) * amplitude;

                // Slight rotation as if being written
                letter.rotation = (1 - t) * 0.3 * (letter.isArabic ? -1 : 1);

            } else {
                // Finished drawing
                letter.opacity = 1;
                letter.scale = 1;

                // Subtle flourish after completion
                const flourishTime = letterProgress - 1;
                if (flourishTime < 0.5) {
                    const flourish = Math.sin(flourishTime * Math.PI * 4) * 0.1 * (1 - flourishTime * 2);
                    letter.rotation = flourish;
                    letter.offsetY = flourish * 20;
                } else {
                    letter.rotation = 0;
                    letter.offsetY = 0;
                }
                letter.offsetX = 0;
            }
        }
    }

    AnimationBase.register('calligraphy', calligraphy);
})();
