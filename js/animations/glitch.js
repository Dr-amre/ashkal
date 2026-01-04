/* ===================================================
   ASHKAL - Glitch Animation
   Digital distortion and glitch effect
   =================================================== */

(function () {
    'use strict';

    // Pseudo-random generator for consistent glitch patterns
    function seededRandom(seed) {
        const x = Math.sin(seed) * 10000;
        return x - Math.floor(x);
    }

    /**
     * Glitch Animation
     * Digital glitch with RGB split, position jitter, and scanlines
     */
    function glitchAnimation(letters, time, options = {}) {
        const amplitude = options.amplitude || 50;
        const speed = options.speed || 1;
        const frequency = options.frequency || 2;

        const glitchIntensity = amplitude / 50;
        const glitchSpeed = speed * 10;

        // Determine if we're in a glitch moment (intermittent)
        const glitchPhase = Math.floor(time * glitchSpeed);
        const isGlitching = seededRandom(glitchPhase) > 0.7;
        const glitchStrength = isGlitching ? seededRandom(glitchPhase + 100) : 0;

        letters.forEach((letter, index) => {
            const seed = glitchPhase * 1000 + index;

            if (isGlitching && seededRandom(seed) > 0.5) {
                // Random horizontal displacement (classic glitch)
                const displacement = (seededRandom(seed + 1) - 0.5) * amplitude * glitchStrength;
                letter.offsetX = displacement;

                // Occasional vertical shift
                if (seededRandom(seed + 2) > 0.7) {
                    letter.offsetY = (seededRandom(seed + 3) - 0.5) * amplitude * 0.3 * glitchStrength;
                } else {
                    letter.offsetY = 0;
                }

                // Scale distortion
                if (seededRandom(seed + 4) > 0.8) {
                    letter.scale = 1 + (seededRandom(seed + 5) - 0.5) * 0.3 * glitchStrength;
                } else {
                    letter.scale = 1;
                }

                // Rotation jitter
                letter.rotation = (seededRandom(seed + 6) - 0.5) * 0.2 * glitchStrength;

                // Flicker opacity
                letter.opacity = seededRandom(seed + 7) > 0.2 ? 1 : 0.5;

                // Store glitch color offset for renderer
                letter.glitchOffset = {
                    r: (seededRandom(seed + 8) - 0.5) * 10 * glitchStrength,
                    g: 0,
                    b: (seededRandom(seed + 9) - 0.5) * -10 * glitchStrength
                };
            } else {
                // Subtle idle animation
                const idleWave = Math.sin(time * frequency + index * 0.5);
                letter.offsetX = idleWave * 2;
                letter.offsetY = 0;
                letter.scale = 1;
                letter.rotation = 0;
                letter.opacity = 1;
                letter.glitchOffset = null;
            }
        });
    }

    // Register animation
    if (typeof AnimationBase !== 'undefined') {
        AnimationBase.register('glitch', glitchAnimation);
    } else {
        window.Animations = window.Animations || {};
        window.Animations.glitch = glitchAnimation;
    }
})();
