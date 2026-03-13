import { GOVERNMENT_SCHEMES } from '../constants/schemes';

// ─── Keyword → Intent Mapping ──────────────────────────────────────────────
const INTENT_KEYWORDS = {
    greeting: ['hello', 'hi', 'hey', 'namaste', 'नमस्ते', 'வணக்கம்', 'namaskar', 'good morning', 'good afternoon'],
    farewell: ['bye', 'goodbye', 'thank you', 'thanks', 'धन्यवाद', 'நன்றி'],
    help: ['help', 'what can you do', 'how to use', 'guide', 'मदद', 'सहायता'],
    scheme_list: ['list', 'all schemes', 'show schemes', 'what schemes', 'योजनाओं की सूची', 'திட்டங்கள்'],
    eligibility: ['eligible', 'eligibility', 'qualify', 'who can apply', 'योग्यता', 'पात्रता', 'தகுதி'],
    apply: ['apply', 'application', 'how to apply', 'आवेदन', 'apply kaise', 'விண்ணப்பிக்க'],
    documents: ['document', 'required', 'need', 'papers', 'दस्तावेज', 'कागजात', 'ஆவணங்கள்'],
    benefits: ['benefit', 'advantage', 'amount', 'money', 'लाभ', 'फायदा', 'நன்மைகள்'],
    helpline: ['helpline', 'contact', 'phone', 'number', 'toll free', 'हेल्पलाइन', 'संपर्क'],
};

// ─── Language Detection (simple heuristic) ─────────────────────────────────
const LANGUAGE_PATTERNS = {
    hi: /[\u0900-\u097F]/,
    ta: /[\u0B80-\u0BFF]/,
    te: /[\u0C00-\u0C7F]/,
    bn: /[\u0980-\u09FF]/,
    mr: /[\u0900-\u097F].*?(मराठी|आहे|आहेत)/,
    gu: /[\u0A80-\u0AFF]/,
    kn: /[\u0C80-\u0CFF]/,
    ml: /[\u0D00-\u0D7F]/,
    pa: /[\u0A00-\u0A7F]/,
    ur: /[\u0600-\u06FF]/,
};

export const detectLanguage = (text) => {
    for (const [lang, pattern] of Object.entries(LANGUAGE_PATTERNS)) {
        if (pattern.test(text)) return lang;
    }
    return 'en';
};

// ─── Tokenize & Preprocess ──────────────────────────────────────────────────
const tokenize = (text) =>
    text.toLowerCase().replace(/[^\w\s\u0900-\u097F\u0B80-\u0BFF]/g, ' ').split(/\s+/).filter(Boolean);

// ─── Intent Classification ──────────────────────────────────────────────────
export const classifyIntent = (text) => {
    const tokens = tokenize(text);
    const scores = {};

    for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
        scores[intent] = 0;
        for (const kw of keywords) {
            const kwTokens = tokenize(kw);
            for (const token of tokens) {
                for (const kwToken of kwTokens) {
                    if (token.includes(kwToken) || kwToken.includes(token)) {
                        scores[intent] += 1;
                    }
                }
            }
        }
    }

    const topIntent = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
    return topIntent[1] > 0 ? topIntent[0] : 'general';
};

// ─── Scheme Matching ────────────────────────────────────────────────────────
export const findRelevantSchemes = (text, topK = 3) => {
    const tokens = tokenize(text);
    const scored = GOVERNMENT_SCHEMES.map((scheme) => {
        let score = 0;
        const searchableText = [
            scheme.name,
            scheme.fullName,
            scheme.description,
            ...(scheme.keywords || []),
        ].join(' ').toLowerCase();

        for (const token of tokens) {
            if (token.length > 2 && searchableText.includes(token)) {
                score += token.length > 5 ? 3 : 1;
            }
        }
        // Boost exact name matches
        if (searchableText.includes(text.toLowerCase())) score += 10;
        return { ...scheme, score };
    });

    return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, topK);
};

// ─── Response Generators ────────────────────────────────────────────────────
const RESPONSES = {
    en: {
        greeting: (name) => `🙏 Namaste${name ? `, ${name}` : ''}! I'm your **Government Schemes Assistant**. I can help you find information about government welfare schemes, check your eligibility, and guide you through applications.\n\nWhat would you like to know today?`,
        farewell: () => `Thank you for using the Government Schemes Assistant! 🙏\nFor urgent help, call our helpline: **1800-11-0001**`,
        help: () => `I can help you with:\n\n• 🔍 **Find schemes** matching your needs\n• ✅ **Check eligibility** for schemes\n• 📋 **List required documents**\n• 💰 **Understand benefits**\n• 📞 **Get helpline numbers**\n• 🌐 **Translate** information in your language\n\nJust ask me anything like "What schemes are available for farmers?" or "How do I apply for Ayushman Bharat?"`,
        scheme_list: () => `Here are some key government schemes:\n\n${GOVERNMENT_SCHEMES.slice(0, 5).map((s) => `${s.icon} **${s.name}** - ${s.summary.substring(0, 60)}...`).join('\n\n')}\n\nWould you like details on any specific scheme?`,
        no_result: () => `I couldn't find a specific scheme for your query. Could you please rephrase or be more specific? \n\nYou can also browse all schemes from the **Schemes** tab.`,
        general: () => `I'm here to help with government scheme information! Please be more specific about:\n\n• Which scheme you're looking for\n• Your eligibility concerns\n• Application process questions\n\nOr browse all schemes in the **Schemes** section.`,
    }
};

const getResponse = (intent, lang, context = {}) => {
    const langResponses = RESPONSES[lang] || RESPONSES['en'];
    const respFn = langResponses[intent] || RESPONSES['en'][intent];
    return respFn ? respFn(context?.name) : (RESPONSES['en'].general?.('') || 'I can help you with government scheme information.');
};

// ─── Scheme Detail Response ─────────────────────────────────────────────────
const buildSchemeResponse = (scheme, lang, intent) => {
    const name = scheme.name;
    const summary = scheme.summary;
    const benefits = scheme.benefits;

    if (intent === 'eligibility') {
        return `**${name}** - Eligibility:\n\n${scheme.eligibility.map((e) => `• ${e}`).join('\n')}\n\n📞 Helpline: **${scheme.helpline}**`;
    }
    if (intent === 'apply') {
        return `**How to Apply for ${name}:**\n\n${scheme.howToApply.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n🌐 Website: ${scheme.website}\n📞 Helpline: **${scheme.helpline}**`;
    }
    if (intent === 'documents') {
        return `**Documents Required for ${name}:**\n\n${scheme.documents.map((d) => `📄 ${d}`).join('\n')}\n\n📞 Helpline: **${scheme.helpline}**`;
    }
    if (intent === 'benefits') {
        return `**Benefits of ${name}:**\n\n${benefits.map((b) => `✅ ${b}`).join('\n')}\n\n📞 Helpline: **${scheme.helpline}**`;
    }
    if (intent === 'helpline') {
        return `📞 **${name} Helpline:** ${scheme.helpline}\n🌐 **Website:** ${scheme.website}\n\n**Ministry:** ${scheme.ministry}`;
    }
    // Default full scheme details
    return `${scheme.icon} **${name}**\n_${scheme.fullName}_\n\n${summary}\n\n**Key Benefits:**\n${benefits.slice(0, 3).map((b) => `• ${b}`).join('\n')}\n\n**How to Apply:** ${scheme.howToApply[0]}\n\n📞 **Helpline:** ${scheme.helpline}\n🌐 **Website:** ${scheme.website}`;
};

// ─── Main NLP Processing Engine ─────────────────────────────────────────────
export const processQuery = (text, currentLanguage = 'en') => {
    if (!text || text.trim().length === 0) return null;

    const detectedLang = detectLanguage(text);
    const lang = detectedLang !== 'en' ? detectedLang : currentLanguage;
    const intent = classifyIntent(text);
    const schemes = findRelevantSchemes(text);

    // If we found relevant schemes, build scheme-specific response
    if (schemes.length > 0 && !['greeting', 'farewell', 'help', 'scheme_list'].includes(intent)) {
        const topScheme = schemes[0];
        const responseText = buildSchemeResponse(topScheme, 'en', intent);

        return {
            text: responseText,
            type: 'scheme_detail',
            scheme: topScheme,
            relatedSchemes: schemes.slice(1),
            intent,
            detectedLanguage: lang,
            confidence: Math.min(topScheme.score / 10, 1),
        };
    }

    // For greeting, farewell, help etc.
    if (['greeting', 'farewell', 'help', 'scheme_list'].includes(intent)) {
        return {
            text: getResponse(intent, 'en'),
            type: intent,
            detectedLanguage: lang,
            confidence: 0.9,
        };
    }

    // Fallback general response
    return {
        text: getResponse('no_result', 'en'),
        type: 'no_result',
        detectedLanguage: lang,
        confidence: 0.5,
    };
};

// ─── Suggestion Engine ───────────────────────────────────────────────────────
export const getSuggestions = (partial, lang = 'en') => {
    if (!partial || partial.length < 2) return [];
    const lower = partial.toLowerCase();
    return GOVERNMENT_SCHEMES.filter(
        (s) =>
            s.name.toLowerCase().includes(lower) ||
            s.fullName.toLowerCase().includes(lower) ||
            (s.keywords || []).some((k) => k.includes(lower))
    ).slice(0, 4).map((s) => (s.translations?.[lang]?.name || s.name));
};
