/* ===================================================
   ASHKAL - Matrix Animation
   Matrix-style falling characters effect
   =================================================== */

(function () {
    'use strict';

    // Matrix-style characters (mix of katakana, latin, numbers)
    const MATRIX_CHARS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

    // Store character substitution state
    const charStates = new Map();

    /**
     * Get random matrix character
     */
    function getRandomChar() {
        return MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
    }

    /**
     * Matrix Animation
     * Letters fall like Matrix rain with character substitution
     */
    function matrixAnimation(letters, time, options = {}) {
        const amplitude = options.amplitude || 50;
        const speed = options.speed || 1;
        const frequency = options.frequency || 2;

        const fallSpeed = speed * 100;
        const cycleHeight = amplitude * 4;

        letters.forEach((letter, index) => {
            const staggerOffset = index * 0.3;
            const adjustedTime = time + staggerOffset;

            // Calculate fall position (repeating cycle)
            const fallProgress = ((adjustedTime * fallSpeed) % cycleHeight) / cycleHeight;

            // Start from top, fall to bottom
            letter.offsetY = (fallProgress - 0.5) * cycleHeight;
            letter.offsetX = Math.sin(time * frequency + index) * 3; // Subtle sway

            // Brightness/opacity based on position (brighter at head)
            const headBrightness = 1 - fallProgress;
            letter.opacity = Math.max(0.3, headBrightness);

            // Scale slightly based on "depth"
            letter.scale = MathUtils.map(Math.sin(index + time), -1, 1, 0.9, 1.1);
            letter.rotation = 0;

            // Character substitution effect
            const charKey = `${letter.originalChar || letter.char}_${index}`;
            if (!charStates.has(charKey)) {
                charStates.set(charKey, {
                    lastSwap: 0,
                    displayChar: letter.char,
                    originalChar: letter.char
                });
            }

            const state = charStates.get(charKey);
            const swapInterval = 0.1 / speed;

            // Random character swap
            if (time - state.lastSwap > swapInterval && Math.random() > 0.7) {
                state.displayChar = Math.random() > 0.3 ? getRandomChar() : state.originalChar;
                state.lastSwap = time;
            }

            // Store for renderer (custom property)
            letter.matrixChar = state.displayChar;

            // Add phosphor glow trail effect marker
            letter.matrixGlow = headBrightness > 0.8;
        });
    }

    // Register animation
    if (typeof AnimationBase !== 'undefined') {
        AnimationBase.register('matrix', matrixAnimation);
    } else {
        window.Animations = window.Animations || {};
        window.Animations.matrix = matrixAnimation;
    }
})();
