/* ===================================================
   ASHKAL - Neon Animation
   Neon tube glow with flickering effect
   =================================================== */

(function () {
    'use strict';

    // Flicker patterns (pre-computed for performance)
    const FLICKER_PATTERNS = [
        [1, 1, 1, 0.8, 1, 0.9, 1, 1, 0.7, 1],
        [1, 0.9, 1, 1, 0.85, 1, 1, 1, 0.75, 1],
        [1, 1, 0.8, 1, 1, 0.9, 1, 0.85, 1, 1],
        [0.9, 1, 1, 1, 0.7, 1, 1, 0.9, 1, 1],
    ];

    /**
     * Neon Animation
     * Letters glow like neon tubes with flickering
     */
    function neonAnimation(letters, time, options = {}) {
        const amplitude = options.amplitude || 50;
        const speed = options.speed || 1;
        const frequency = options.frequency || 2;

        const flickerSpeed = speed * 15;
        const pulseSpeed = speed * 2;
        const glowIntensity = amplitude / 50;

        letters.forEach((letter, index) => {
            // Select flicker pattern for this letter
            const patternIndex = index % FLICKER_PATTERNS.length;
            const pattern = FLICKER_PATTERNS[patternIndex];

            // Get current flicker value
            const flickerIndex = Math.floor((time * flickerSpeed + index * 2) % pattern.length);
            const flickerValue = pattern[flickerIndex];

            // Occasional strong flicker
            let finalFlicker = flickerValue;
            if (Math.sin(time * 50 + index * 100) > 0.95) {
                finalFlicker = 0.4 + Math.random() * 0.3;
            }

            // Smooth pulsing glow
            const pulse = Math.sin(time * pulseSpeed + index * 0.5) * 0.15 + 0.85;

            // Position - subtle float
            const floatOffset = Math.sin(time * frequency * 0.5 + index * 0.3) * 5;
            letter.offsetX = 0;
            letter.offsetY = floatOffset;

            // Scale pulse
            letter.scale = 1 + Math.sin(time * pulseSpeed * 0.5 + index) * 0.05;
            letter.rotation = 0;

            // Opacity combines flicker and pulse
            letter.opacity = finalFlicker * pulse;

            // Neon glow effect data for renderer
            letter.neonGlow = {
                intensity: glowIntensity * finalFlicker * pulse,
                blur: 15 + Math.sin(time * pulseSpeed) * 5,
                layers: 3 // Number of glow layers
            };

            // Color bleeding effect (warm up/cool down)
            const warmth = Math.sin(time * 0.5) * 0.1;
            letter.neonWarmth = warmth;
        });
    }

    // Register animation
    if (typeof AnimationBase !== 'undefined') {
        AnimationBase.register('neon', neonAnimation);
    } else {
        window.Animations = window.Animations || {};
        window.Animations.neon = neonAnimation;
    }
})();
