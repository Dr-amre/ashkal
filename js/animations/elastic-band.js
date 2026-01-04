/* ===================================================
   TOOLIZY - Elastic Band Animation
   3D Elastic band text stretching effect
   =================================================== */

(function () {
    'use strict';

    /**
     * Elastic Band Animation - Creates stretchy 3D band effect
     * Like Space Type Generator's elastic ribbon
     */
    function ElasticBand(letters, time, options = {}) {
        const {
            amplitude = 120,
            frequency = 1.2,
            tension = 0.8,
            centerY = 300
        } = options;

        // Gradient colors from warm to cool
        const bandColors = [
            '#FFD93D', // Yellow
            '#FF8C42', // Orange  
            '#FF6B6B', // Coral
            '#C44569', // Pink
            '#6C5CE7', // Purple
            '#0984E3'  // Blue
        ];

        letters.forEach((letter, i) => {
            const total = letters.length;
            const normalizedIndex = i / Math.max(total - 1, 1);

            // Elastic wave with tension
            const phase = normalizedIndex * Math.PI * 3 + time * frequency;
            const elasticFactor = 1 - normalizedIndex * tension * 0.3;

            // Main elliptical path
            const ellipseX = Math.cos(phase) * 30 * elasticFactor;
            const ellipseY = Math.sin(phase) * amplitude * elasticFactor;

            // Add secondary wobble
            const wobble = Math.sin(phase * 2.5 + time * 2) * 15;

            letter.offsetX = ellipseX;
            letter.offsetY = ellipseY + wobble;

            // Rotation based on position in ellipse
            letter.rotation = Math.atan2(
                Math.cos(phase) * amplitude,
                -Math.sin(phase) * 30
            ) * 0.15;

            // Scale based on "depth" in 3D illusion
            const depth = (Math.sin(phase) + 1) / 2;
            letter.scale = 0.7 + depth * 0.5;

            // Opacity based on depth
            letter.opacity = 0.5 + depth * 0.5;

            // Color gradient along the band
            const colorIndex = Math.floor(normalizedIndex * (bandColors.length - 1));
            letter.color = bandColors[colorIndex];
        });
    }

    // Register animation
    if (window.AnimationBase) {
        window.AnimationBase.register('elastic-band', ElasticBand);
    } else if (window.Animations) {
        window.Animations['elastic-band'] = ElasticBand;
    }
})();
