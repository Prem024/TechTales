// List of sensitive/profanity words that must match exactly as individual words
// (e.g., to prevent blocking "class", "glass", "unisex", "kill a process")
const STRICT_WORDS = [
    "ass",
    "sex",
    "kill",
    "whore",
    "slut",
    "rape",
    "anal",
    "hoe",
    "piss",
    "crap",
    "fag",
    "dyke",
    "kike",
    "coon",
    "gook",
    "retard",
    "nazi",
    "hitler"
];

// List of words that should be blocked if they appear anywhere as a substring
// (e.g., "fucking", "bullshit", "motherfucker", "pornography")
const SUBSTRING_WORDS = [
    "fuck",
    "shit",
    "bitch",
    "cunt",
    "dick",
    "pussy",
    "porn",
    "nude",
    "naked",
    "bastard",
    "nigger",
    "faggot",
    "suicide",
    "dumbass",
    "jackass",
    "wanker",
    "twat",
    "scumbag",
    "milf",
    "hentai",
    "blowjob",
    "handjob",
    "orgasm",
    "semen",
    "sperm",
    "vagina",
    "clitoris",
    "pedophile",
    "bestiality",
    "incest"
];

// Character mapping to detect common filter bypass techniques (leetspeak/punctuation)
const charMap = {
    'a': '[aA@4]',
    'b': '[bB8]',
    'c': '[cC]',
    'e': '[eE3]',
    'g': '[gG69]',
    'i': '[iI1!|l]',
    'l': '[lL1|i]',
    'o': '[oO0]',
    's': '[sS5$]',
    't': '[tT7+]',
    'u': '[uUvV\\*\\._-]',
    'x': '[xX]',
    'z': '[zZ2]'
};

/**
 * Strips HTML tags and normalizes common HTML entities so HTML markup,
 * tag attributes, and embedded data URLs do not trigger false positives.
 */
const extractPlainText = (input) => {
    return input
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'");
};

/**
 * Generates regular expressions for a target word that detect variations
 * containing spaces, special characters, and leetspeak substitutions
 * without matching across unrelated adjacent words.
 */
const generateRegexes = (word, strict = false) => {
    const letters = word.toLowerCase().split('');
    const regexParts = letters.map((char) => {
        return charMap[char] || `[${char}${char.toUpperCase()}]`;
    });

    // Spaced/punctuated bypass pattern (e.g. "p o r n") must align on word boundaries
    const spacedPattern = regexParts.join('(?:\\s|[^a-zA-Z0-9])*');
    const boundedSpacedRegex = new RegExp(`\\b${spacedPattern}\\b`, 'i');

    if (strict) {
        return [boundedSpacedRegex];
    }

    // Compact substring pattern allows punctuation obfuscation (e.g. "p.o.r.n", "pornography")
    // but not spaces, preventing cross-word false positives like "app or Node".
    const compactPattern = regexParts.join('[^a-zA-Z0-9\\s]*');
    return [new RegExp(compactPattern, 'i'), boundedSpacedRegex];
};

// Hardcoded custom regexes for special cases (e.g., "fucc" or repeated characters)
const customPatterns = [
    /\bf[uUvV\*\._\-1iI\s]+c{2,}\b/i, // detects 'fucc'
];

/**
 * Checks a given text for blocked words or variations.
 * @param {string} text - The content to inspect
 * @returns {object} - { hasBlockedWords: boolean, foundWords: string[] }
 */
export const checkContentForBlockedWords = (text) => {
    if (!text) return { hasBlockedWords: false, foundWords: [] };

    const plainText = extractPlainText(text);

    // Support adding custom blocked words dynamically from environment variables
    const envBlockedWords = process.env.BLOCKED_WORDS 
        ? process.env.BLOCKED_WORDS.split(',').map(w => w.trim().toLowerCase()).filter(Boolean)
        : [];

    const allStrictWords = [...new Set([...STRICT_WORDS])];
    const allSubstringWords = [...new Set([...SUBSTRING_WORDS, ...envBlockedWords])];

    const foundWords = [];

    // 1. Check custom bypass patterns
    for (const pattern of customPatterns) {
        if (pattern.test(plainText)) {
            foundWords.push("profanity bypass (e.g., fucc)");
        }
    }

    // 2. Check strict words (word boundaries required)
    for (const word of allStrictWords) {
        const regexes = generateRegexes(word, true);
        if (regexes.some((regex) => regex.test(plainText))) {
            foundWords.push(word);
        }
    }

    // 3. Check substring words (can match inside other words or bounded spaced bypasses)
    for (const word of allSubstringWords) {
        const regexes = generateRegexes(word, false);
        if (regexes.some((regex) => regex.test(plainText))) {
            foundWords.push(word);
        }
    }

    return {
        hasBlockedWords: foundWords.length > 0,
        foundWords: [...new Set(foundWords)]
    };
};
