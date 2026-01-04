/* ===================================================
   ASHKAL - Disintegrate Animation
   Particle disintegration and reassembly effect
   =================================================== */

(function () {
    let disintegrateState = {
        phase: 'disintegrate', // 'disintegrate' or 'reassemble'
        lastSwitch: 0
    };

    function disintegrate(letters, time, options = {}) {
        const {
            amplitude = 150,
            frequency = 0.5
        } = options;

        // Switch phases every few seconds
        const phaseDuration = 3 / frequency;
        const cycle = time % (phaseDuration * 2);
        const isDisintegrating = cycle < phaseDuration;
        const phaseProgress = isDisintegrating
            ? cycle / phaseDuration
            : (cycle - phaseDuration) / phaseDuration;

        for (let i = 0; i < letters.length; i++) {
            const letter = letters[i];

            // Random direction for this letter
            if (!letter.disintegrateAngle) {
                letter.disintegrateAngle = Math.random() * Math.PI * 2;
                letter.disintegrateSpeed = 0.5 + Math.random() * 0.5;
                letter.disintegrateRotation = (Math.random() - 0.5) * 10;
            }

            const angle = letter.disintegrateAngle;
            const speed = letter.disintegrateSpeed;

            let progress;
            if (isDisintegrating) {
                // Ease out for disintegration
                progress = MathUtils.easeOutQuad(phaseProgress);
            } else {
                // Ease in for reassembly
                progress = 1 - MathUtils.easeInOutQuad(phaseProgress);
            }

            // Calculate displacement
            const distance = progress * amplitude * speed;
            letter.offsetX = Math.cos(angle) * distance;
            letter.offsetY = Math.sin(angle) * distance;

            // Rotation during flight
            letter.rotation = progress * letter.disintegrateRotation;

            // Scale down when disintegrating
            letter.scale = 1 - progress * 0.5;

            // Fade out
            letter.opacity = 1 - progress * 0.7;

            // Add some noise for organic feel
            const noise = MathUtils.noise(i * 0.5, time * 2);
            letter.offsetX += noise * 10 * progress;
            letter.offsetY += noise * 10 * progress;
        }
    }

    AnimationBase.register('disintegrate', disintegrate);
})();
