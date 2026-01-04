/* ===================================================
   ASHKAL - Arabic Tashkeel (Diacritics) Handler
   Proper handling of Arabic diacritical marks
   =================================================== */

const TashkeelUtils = {
    /**
     * Arabic diacritical marks (Tashkeel)
     */
    diacritics: {
        FATHA: '\u064E',      // ـَ
        DAMMA: '\u064F',      // ـُ
        KASRA: '\u0650',      // ـِ
        SUKUN: '\u0652',      // ـْ
        SHADDA: '\u0651',     // ـّ
        FATHATAN: '\u064B',   // ـً
        DAMMATAN: '\u064C',   // ـٌ
        KASRATAN: '\u064D',   // ـٍ
        SUPERSCRIPT_ALEF: '\u0670', // ـٰ
        MADDA: '\u0653',      // ـٓ
    },

    /**
     * Check if character is a diacritical mark
     */
    isDiacritic(char) {
        const code = char.charCodeAt(0);
        // Arabic diacritics range: 0x064B to 0x0652, 0x0670
        return (code >= 0x064B && code <= 0x0652) ||
            code === 0x0670 ||
            code === 0x0653 ||
            code === 0x0654 ||
            code === 0x0655;
    },

    /**
     * Check if text contains diacritics
     */
    hasDiacritics(text) {
        return [...text].some(char => this.isDiacritic(char));
    },

    /**
     * Remove all diacritics from text
     */
    removeDiacritics(text) {
        return [...text].filter(char => !this.isDiacritic(char)).join('');
    },

    /**
     * Extract diacritics from text with their positions
     */
    extractDiacritics(text) {
        const result = [];
        let baseIndex = 0;

        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            if (this.isDiacritic(char)) {
                result.push({
                    char: char,
                    position: i,
                    baseLetterIndex: baseIndex - 1,
                    name: this.getDiacriticName(char)
                });
            } else {
                baseIndex++;
            }
        }

        return result;
    },

    /**
     * Get diacritic name
     */
    getDiacriticName(char) {
        const code = char.charCodeAt(0);
        const names = {
            0x064E: 'fatha',
            0x064F: 'damma',
            0x0650: 'kasra',
            0x0651: 'shadda',
            0x0652: 'sukun',
            0x064B: 'fathatan',
            0x064C: 'dammatan',
            0x064D: 'kasratan',
            0x0670: 'superscript-alef',
            0x0653: 'madda'
        };
        return names[code] || 'unknown';
    },

    /**
     * Get vertical offset for diacritic positioning
     */
    getDiacriticOffset(char) {
        const code = char.charCodeAt(0);

        // Diacritics that go above the letter
        const above = [0x064E, 0x064F, 0x0651, 0x064B, 0x064C, 0x0670, 0x0653];
        // Diacritics that go below the letter
        const below = [0x0650, 0x064D];

        if (above.includes(code)) {
            return { y: -0.3, position: 'above' };
        } else if (below.includes(code)) {
            return { y: 0.3, position: 'below' };
        }

        return { y: 0, position: 'center' };
    },

    /**
     * Group base letters with their diacritics for animation
     */
    groupWithDiacritics(text) {
        const groups = [];
        let currentGroup = { base: '', diacritics: [] };

        for (const char of text) {
            if (this.isDiacritic(char)) {
                currentGroup.diacritics.push({
                    char: char,
                    offset: this.getDiacriticOffset(char),
                    name: this.getDiacriticName(char)
                });
            } else {
                if (currentGroup.base) {
                    groups.push({ ...currentGroup });
                }
                currentGroup = { base: char, diacritics: [] };
            }
        }

        if (currentGroup.base) {
            groups.push(currentGroup);
        }

        return groups;
    },

    /**
     * Calculate proper metrics for text with diacritics
     */
    getTextMetrics(ctx, text, fontSize) {
        // Get base text width
        const baseText = this.removeDiacritics(text);
        const baseMetrics = ctx.measureText(baseText);

        // Calculate extra height needed for diacritics
        const hasDiacAbove = [...text].some(char => {
            const offset = this.getDiacriticOffset(char);
            return offset.position === 'above';
        });

        const hasDiacBelow = [...text].some(char => {
            const offset = this.getDiacriticOffset(char);
            return offset.position === 'below';
        });

        const extraTop = hasDiacAbove ? fontSize * 0.4 : 0;
        const extraBottom = hasDiacBelow ? fontSize * 0.3 : 0;

        return {
            width: baseMetrics.width,
            height: fontSize + extraTop + extraBottom,
            extraTop: extraTop,
            extraBottom: extraBottom,
            baseHeight: fontSize
        };
    },

    /**
     * Render text with proper diacritic positioning
     * This is used for canvas rendering
     */
    renderWithDiacritics(ctx, text, x, y, options = {}) {
        const {
            fontSize = 72,
            fontFamily = 'Cairo',
            color = '#ffffff',
            letterSpacing = 0
        } = options;

        const groups = this.groupWithDiacritics(text);

        ctx.font = `${fontSize}px ${fontFamily}`;
        ctx.fillStyle = color;
        ctx.textBaseline = 'middle';

        let currentX = x;

        // For RTL text, we render right-to-left
        const isRTL = RTLUtils.containsArabic(text);
        if (isRTL) {
            ctx.textAlign = 'right';
            groups.reverse();
        } else {
            ctx.textAlign = 'left';
        }

        for (const group of groups) {
            // Render base character
            ctx.fillText(group.base, currentX, y);

            const charWidth = ctx.measureText(group.base).width;
            const charCenter = currentX + (isRTL ? -charWidth / 2 : charWidth / 2);

            // Render diacritics
            for (const diac of group.diacritics) {
                const diacY = y + (diac.offset.y * fontSize);
                ctx.save();
                ctx.font = `${fontSize * 0.6}px ${fontFamily}`;
                ctx.textAlign = 'center';
                ctx.fillText(diac.char, charCenter, diacY);
                ctx.restore();
            }

            // Move to next character position
            currentX += (isRTL ? -(charWidth + letterSpacing) : (charWidth + letterSpacing));
        }

        return currentX - x;
    },

    /**
     * Common Arabic phrases with Tashkeel
     */
    sampleTexts: {
        bismillah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
        alhamdulillah: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
        mashallah: 'مَا شَاءَ اللَّهُ',
        inshaallah: 'إِنْ شَاءَ اللَّهُ',
        subhanallah: 'سُبْحَانَ اللَّهِ',
        allahAkbar: 'اللَّهُ أَكْبَرُ'
    },

    /**
     * Classical Arabic poetry samples with Tashkeel
     */
    poetrySamples: [
        {
            text: 'أَلا لَيْتَ شِعْرِي هَلْ أَبِيتَنَّ لَيْلَةً\nبِوادٍ وَحَوْلِي إِذْخِرٌ وَجَلِيلُ',
            poet: 'امرؤ القيس'
        },
        {
            text: 'وَقِفْ بِنا يا سَعْدُ نَنْزِلْ هَاهُنا\nفَقَدْ سَئِمْتُ الْعَيْشَ وَالتَّجْوالا',
            poet: 'امرؤ القيس'
        },
        {
            text: 'إِذا الْمَرْءُ لَمْ يُدَنَّسْ مِنَ اللُّؤْمِ عِرْضُهُ\nفَكُلُّ رِداءٍ يَرْتَدِيهِ جَمِيلُ',
            poet: 'السموأل'
        }
    ]
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TashkeelUtils;
}
