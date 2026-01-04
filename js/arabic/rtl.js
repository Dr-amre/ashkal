/* ===================================================
   ASHKAL - Arabic RTL Utilities
   Right-to-Left text handling and Arabic text processing
   =================================================== */

const RTLUtils = {
    /**
     * Arabic Unicode ranges
     */
    arabicRanges: [
        [0x0600, 0x06FF], // Arabic
        [0x0750, 0x077F], // Arabic Supplement
        [0x08A0, 0x08FF], // Arabic Extended-A
        [0xFB50, 0xFDFF], // Arabic Presentation Forms-A
        [0xFE70, 0xFEFF], // Arabic Presentation Forms-B
    ],

    /**
     * Check if character is Arabic
     */
    isArabicChar(char) {
        const code = char.charCodeAt(0);
        return this.arabicRanges.some(([start, end]) => code >= start && code <= end);
    },

    /**
     * Check if text contains Arabic
     */
    containsArabic(text) {
        return [...text].some(char => this.isArabicChar(char));
    },

    /**
     * Check if text is primarily Arabic
     */
    isPrimarilyArabic(text) {
        const arabicCount = [...text].filter(char => this.isArabicChar(char)).length;
        const letterCount = [...text].filter(char => /\p{L}/u.test(char)).length;
        return letterCount > 0 && arabicCount / letterCount > 0.5;
    },

    /**
     * Detect text direction
     */
    detectDirection(text) {
        if (!text || text.trim().length === 0) return 'ltr';

        // Check first strong directional character
        for (const char of text) {
            if (this.isArabicChar(char)) return 'rtl';
            if (/[a-zA-Z]/.test(char)) return 'ltr';
        }

        return this.isPrimarilyArabic(text) ? 'rtl' : 'ltr';
    },

    /**
     * Segment text into directional runs
     */
    segmentByDirection(text) {
        const segments = [];
        let currentSegment = '';
        let currentDir = null;

        for (const char of text) {
            const charDir = this.isArabicChar(char) ? 'rtl' :
                /[a-zA-Z]/.test(char) ? 'ltr' : currentDir || 'neutral';

            if (currentDir !== null && charDir !== 'neutral' && charDir !== currentDir) {
                if (currentSegment) {
                    segments.push({ text: currentSegment, direction: currentDir });
                }
                currentSegment = char;
                currentDir = charDir;
            } else {
                currentSegment += char;
                if (charDir !== 'neutral') currentDir = charDir;
            }
        }

        if (currentSegment) {
            segments.push({ text: currentSegment, direction: currentDir || 'ltr' });
        }

        return segments;
    },

    /**
     * Arabic joining forms mapping
     * Maps isolated forms to their contextual forms
     */
    joiningForms: {
        // Basic Arabic letters with joining forms
        // Format: isolated: { initial, medial, final }
        'ا': { initial: 'ا', medial: 'ـا', final: 'ـا', joining: 'right' },
        'ب': { initial: 'بـ', medial: 'ـبـ', final: 'ـب', joining: 'dual' },
        'ت': { initial: 'تـ', medial: 'ـتـ', final: 'ـت', joining: 'dual' },
        'ث': { initial: 'ثـ', medial: 'ـثـ', final: 'ـث', joining: 'dual' },
        'ج': { initial: 'جـ', medial: 'ـجـ', final: 'ـج', joining: 'dual' },
        'ح': { initial: 'حـ', medial: 'ـحـ', final: 'ـح', joining: 'dual' },
        'خ': { initial: 'خـ', medial: 'ـخـ', final: 'ـخ', joining: 'dual' },
        'د': { initial: 'د', medial: 'ـد', final: 'ـد', joining: 'right' },
        'ذ': { initial: 'ذ', medial: 'ـذ', final: 'ـذ', joining: 'right' },
        'ر': { initial: 'ر', medial: 'ـر', final: 'ـر', joining: 'right' },
        'ز': { initial: 'ز', medial: 'ـز', final: 'ـز', joining: 'right' },
        'س': { initial: 'سـ', medial: 'ـسـ', final: 'ـس', joining: 'dual' },
        'ش': { initial: 'شـ', medial: 'ـشـ', final: 'ـش', joining: 'dual' },
        'ص': { initial: 'صـ', medial: 'ـصـ', final: 'ـص', joining: 'dual' },
        'ض': { initial: 'ضـ', medial: 'ـضـ', final: 'ـض', joining: 'dual' },
        'ط': { initial: 'طـ', medial: 'ـطـ', final: 'ـط', joining: 'dual' },
        'ظ': { initial: 'ظـ', medial: 'ـظـ', final: 'ـظ', joining: 'dual' },
        'ع': { initial: 'عـ', medial: 'ـعـ', final: 'ـع', joining: 'dual' },
        'غ': { initial: 'غـ', medial: 'ـغـ', final: 'ـغ', joining: 'dual' },
        'ف': { initial: 'فـ', medial: 'ـفـ', final: 'ـف', joining: 'dual' },
        'ق': { initial: 'قـ', medial: 'ـقـ', final: 'ـق', joining: 'dual' },
        'ك': { initial: 'كـ', medial: 'ـكـ', final: 'ـك', joining: 'dual' },
        'ل': { initial: 'لـ', medial: 'ـلـ', final: 'ـل', joining: 'dual' },
        'م': { initial: 'مـ', medial: 'ـمـ', final: 'ـم', joining: 'dual' },
        'ن': { initial: 'نـ', medial: 'ـنـ', final: 'ـن', joining: 'dual' },
        'ه': { initial: 'هـ', medial: 'ـهـ', final: 'ـه', joining: 'dual' },
        'و': { initial: 'و', medial: 'ـو', final: 'ـو', joining: 'right' },
        'ي': { initial: 'يـ', medial: 'ـيـ', final: 'ـي', joining: 'dual' },
        'ء': { initial: 'ء', medial: 'ء', final: 'ء', joining: 'none' },
        'ة': { initial: 'ة', medial: 'ـة', final: 'ـة', joining: 'right' },
        'ى': { initial: 'ى', medial: 'ـى', final: 'ـى', joining: 'right' },
    },

    /**
     * Get letter joining type
     */
    getJoiningType(char) {
        const form = this.joiningForms[char];
        return form ? form.joining : 'none';
    },

    /**
     * Check if letter can join to the right
     */
    canJoinRight(char) {
        const type = this.getJoiningType(char);
        return type === 'dual' || type === 'right';
    },

    /**
     * Check if letter can join to the left
     */
    canJoinLeft(char) {
        const type = this.getJoiningType(char);
        return type === 'dual';
    },

    /**
     * Segment Arabic word into animated units
     * Groups letters that must stay connected
     */
    segmentArabicWord(word) {
        const segments = [];
        let currentSegment = '';

        for (let i = 0; i < word.length; i++) {
            const char = word[i];
            const nextChar = word[i + 1];

            currentSegment += char;

            // Check if this letter breaks the connection
            const type = this.getJoiningType(char);
            const breaksConnection = type === 'right' || type === 'none';

            if (breaksConnection || !nextChar || !this.isArabicChar(nextChar)) {
                segments.push(currentSegment);
                currentSegment = '';
            }
        }

        if (currentSegment) {
            segments.push(currentSegment);
        }

        return segments;
    },

    /**
     * Prepare text for letter-by-letter animation
     * Returns array of animatable units that preserve Arabic connections
     */
    prepareForAnimation(text) {
        const units = [];
        const words = text.split(/(\s+)/);

        for (const word of words) {
            if (/^\s+$/.test(word)) {
                units.push({ text: word, type: 'space', direction: 'neutral' });
            } else if (this.containsArabic(word)) {
                // For Arabic, we need to keep connected letters together
                // But for animation purposes, we can animate each letter
                // while keeping them visually connected
                for (const char of word) {
                    units.push({
                        text: char,
                        type: this.isArabicChar(char) ? 'arabic' : 'other',
                        direction: this.isArabicChar(char) ? 'rtl' : 'ltr'
                    });
                }
            } else {
                // Non-Arabic text - split by character
                for (const char of word) {
                    units.push({
                        text: char,
                        type: 'latin',
                        direction: 'ltr'
                    });
                }
            }
        }

        return units;
    },

    /**
     * Reverse text for RTL display while preserving word order
     */
    reverseForRTL(text) {
        // Split by words, reverse each word, then reverse the order
        const words = text.split(/(\s+)/);
        return words.map(word => {
            if (/^\s+$/.test(word)) return word;
            return [...word].reverse().join('');
        }).reverse().join('');
    },

    /**
     * Get visual order of characters for canvas rendering
     */
    getVisualOrder(text, isRTL) {
        if (!isRTL) {
            return [...text].map((char, i) => ({ char, index: i }));
        }

        // For RTL, we need logical to visual mapping
        const chars = [...text];
        const result = [];

        // Simple implementation - proper BiDi algorithm is complex
        // This handles basic Arabic text
        let i = chars.length - 1;
        let visualIndex = 0;

        while (i >= 0) {
            result.push({
                char: chars[i],
                logicalIndex: i,
                visualIndex: visualIndex++
            });
            i--;
        }

        return result;
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RTLUtils;
}
