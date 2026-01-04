/* ===================================================
   ASHKAL - Base Animation System
   Animation registry and base utilities
   =================================================== */

// Global animations registry
window.Animations = window.Animations || {};

/**
 * Base animation utilities
 */
const AnimationBase = {
    /**
     * Register an animation
     */
    register(name, fn) {
        window.Animations[name] = fn;
    },

    /**
     * Get all registered animations
     */
    getAll() {
        return Object.keys(window.Animations);
    },

    /**
     * Check if animation exists
     */
    exists(name) {
        return !!window.Animations[name];
    },

    /**
     * Apply animation to letters
     */
    apply(name, letters, time, options) {
        if (window.Animations[name]) {
            window.Animations[name](letters, time, options);
        }
    },

    /**
     * Chain multiple animations
     */
    chain(animations, letters, time, options) {
        for (const anim of animations) {
            if (window.Animations[anim]) {
                window.Animations[anim](letters, time, options);
            }
        }
    },

    /**
     * Blend between two animations
     */
    blend(anim1, anim2, blend, letters, time, options) {
        // Store original positions
        const originals = letters.map(l => ({
            offsetX: l.offsetX,
            offsetY: l.offsetY,
            rotation: l.rotation,
            scale: l.scale,
            opacity: l.opacity
        }));

        // Apply first animation
        if (window.Animations[anim1]) {
            window.Animations[anim1](letters, time, options);
        }

        // Store first animation results
        const results1 = letters.map(l => ({
            offsetX: l.offsetX,
            offsetY: l.offsetY,
            rotation: l.rotation,
            scale: l.scale,
            opacity: l.opacity
        }));

        // Reset to original
        letters.forEach((l, i) => {
            l.offsetX = originals[i].offsetX;
            l.offsetY = originals[i].offsetY;
            l.rotation = originals[i].rotation;
            l.scale = originals[i].scale;
            l.opacity = originals[i].opacity;
        });

        // Apply second animation
        if (window.Animations[anim2]) {
            window.Animations[anim2](letters, time, options);
        }

        // Blend results
        letters.forEach((l, i) => {
            l.offsetX = MathUtils.lerp(results1[i].offsetX, l.offsetX, blend);
            l.offsetY = MathUtils.lerp(results1[i].offsetY, l.offsetY, blend);
            l.rotation = MathUtils.lerp(results1[i].rotation, l.rotation, blend);
            l.scale = MathUtils.lerp(results1[i].scale, l.scale, blend);
            l.opacity = MathUtils.lerp(results1[i].opacity, l.opacity, blend);
        });
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AnimationBase;
}
