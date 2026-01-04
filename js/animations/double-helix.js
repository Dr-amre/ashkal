/* ===================================================
   ASHKAL - Double Helix Animation
   Two intertwining strands of text
   =================================================== */

(function () {
    'use strict';

    /**
     * Double Helix Animation
     * Splits text into two strands that helix around each other
     */
    function doubleHelixAnimation(letters, time, options = {}) {
        const amplitude = options.amplitude || 50;
        const speed = options.speed || 1;
        const frequency = options.frequency || 2;

        const rotationSpeed = speed * 1.5;
        const width = 800; // Virtual width of the strand

        letters.forEach((letter, index) => {
            const totalLetters = letters.length;

            // Determine which strand this letter belongs to
            // Even indices = Strand A, Odd indices = Strand B
            const isStrandA = index % 2 === 0;

            const normalizedIndex = index / totalLetters;
            const xBase = (normalizedIndex - 0.5) * width;

            // Phase calculation
            // Strand B is 180 degrees (PI) out of phase with Strand A
            const phaseOffset = isStrandA ? 0 : Math.PI;

            const angle = normalizedIndex * Math.PI * 4 + time * rotationSpeed + phaseOffset;

            const y = Math.sin(angle) * amplitude;
            const z = Math.cos(angle) * amplitude;

            letter.offsetX = 0; // Relative to its flex position, but we might want to override X
            // Actually, in Ashkal, letters usually flow naturally.
            // But for a helix, we want to control Y and Z heavily.

            letter.offsetY = y;

            // Depth effects
            const normalizedZ = z / amplitude;
            letter.scale = MathUtils.map(normalizedZ, -1, 1, 0.6, 1.2);
            letter.opacity = MathUtils.map(normalizedZ, -1, 1, 0.4, 1);

            // Color tinting to distinguish strands (optional but cool)
            // We can't easily change color here safely without overriding user color constantly
            // so we stick to transform.

            // Rotation - follow the tangent?
            letter.rotation = Math.cos(angle) * 0.3;
        });
    }

    // Register animation
    if (typeof AnimationBase !== 'undefined') {
        AnimationBase.register('double-helix', doubleHelixAnimation);
    } else {
        window.Animations = window.Animations || {};
        window.Animations['double-helix'] = doubleHelixAnimation;
    }
})();
