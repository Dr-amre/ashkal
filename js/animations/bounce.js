/* ===================================================
   ASHKAL - Bounce Animation
   Elastic bounce physics effect
   =================================================== */

(function () {
    'use strict';

    /**
     * Elastic easing function
     */
    function elasticOut(t) {
        const p = 0.3;
        return Math.pow(2, -10 * t) * Math.sin((t - p / 4) * (2 * Math.PI) / p) + 1;
    }

    /**
     * Bounce easing function
     */
    function bounceOut(t) {
        const n1 = 7.5625;
        const d1 = 2.75;

        if (t < 1 / d1) {
            return n1 * t * t;
        } else if (t < 2 / d1) {
            return n1 * (t -= 1.5 / d1) * t + 0.75;
        } else if (t < 2.5 / d1) {
            return n1 * (t -= 2.25 / d1) * t + 0.9375;
        } else {
            return n1 * (t -= 2.625 / d1) * t + 0.984375;
        }
    }

    /**
     * Bounce Animation
     * Letters bounce with staggered timing and elastic physics
     */
    function bounceAnimation(letters, time, options = {}) {
        const amplitude = options.amplitude || 50;
        const speed = options.speed || 1;
        const frequency = options.frequency || 2;

        const cycleDuration = 2 / speed;
        const staggerDelay = 0.1 / speed;

        letters.forEach((letter, index) => {
            // Calculate staggered time
            const staggeredTime = time - (index * staggerDelay);

            // Cycle progress (0 to 1, repeating)
            const cycleProgress = (staggeredTime % cycleDuration) / cycleDuration;

            if (cycleProgress < 0) {
                letter.offsetY = amplitude;
                letter.scale = 1;
                letter.opacity = 1;
                return;
            }

            // Bounce phase
            if (cycleProgress < 0.5) {
                // Falling and bouncing
                const fallProgress = cycleProgress * 2;
                const bounceValue = bounceOut(fallProgress);
                letter.offsetY = amplitude * (1 - bounceValue);

                // Squash on impact
                const squashProgress = Math.abs(Math.sin(fallProgress * Math.PI * 4));
                if (fallProgress > 0.8) {
                    letter.scale = 1 + squashProgress * 0.2;
                } else {
                    letter.scale = 1;
                }
            } else {
                // Rising back up with elastic
                const riseProgress = (cycleProgress - 0.5) * 2;
                const elasticValue = elasticOut(riseProgress);
                letter.offsetY = -amplitude * 0.3 * (1 - elasticValue);
                letter.scale = 1;
            }

            // Subtle rotation during bounce
            letter.rotation = Math.sin(staggeredTime * frequency * 2) * 0.1;
            letter.opacity = 1;
            letter.offsetX = 0;
        });
    }

    // Register animation
    if (typeof AnimationBase !== 'undefined') {
        AnimationBase.register('bounce', bounceAnimation);
    } else {
        window.Animations = window.Animations || {};
        window.Animations.bounce = bounceAnimation;
    }
})();
