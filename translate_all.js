const fs = require('fs');
const path = require('path');

const TRANSLATIONS = {
    // Paste en object here to start
    greeting: '🇮🇳 Jai Hind!',
    heroTitle: 'Government\nSchemes Portal',
    heroSubtitle: 'Empowering every citizen with information',
    searchPlaceholder: 'Ask about any government scheme...',
    stats: {
        schemes: 'Schemes',
        languages: 'Languages',
        available: 'Available',
        citizens: 'Citizens'
    },
    quickQuestions: 'Quick Questions',
    askAI: 'Ask AI →',
    popularSchemes: 'Popular Schemes',
    viewAll: 'View All →',
    chatCtaTitle: 'Chat with AI Assistant',
    chatCtaSubtitle: 'Ask anything in your language. Get instant answers about any scheme!',
    startChat: 'Start Chat',
    supportedLanguages: 'Supported Languages',

    tabHome: 'Home',
    tabChat: 'Chat AI',
    tabSchemes: 'Schemes',
    tabHistory: 'History',
    tabProfile: 'Profile',

    allSchemes: 'All Schemes',
    searchSchemes: 'Search schemes...',
    categories: 'Categories',

    tabs: {
        Overview: 'Overview',
        Eligibility: 'Eligibility',
        Benefits: 'Benefits',
        Apply: 'Apply',
        Documents: 'Documents'
    },
    aboutScheme: 'About the Scheme',
    ministry: 'Ministry',
    launched: 'Launched',
    whoCanApply: 'Who Can Apply?',
    keyBenefits: 'Key Benefits',
    howToApply: 'How to Apply',
    requiredDocuments: 'Required Documents',
    helplineLabel: 'Helpline',
    websiteLabel: 'Website',
    askAILabel: 'Ask AI',
    chatbotSub: 'Chatbot',
    officialSite: 'Official Site',

    // Chat Screen
    aiAssistant: 'AI Assistant',
    onlineStatus: 'Online • NLP Powered',
    askInLanguage: 'Ask in ',
    viewDetails: 'View',
    detailsSuffix: 'Details',
    relatedSchemes: 'Related schemes:',
    welcomeMessage: "🙏 Namaste! I'm your **Government Schemes Assistant**.\n\nI can help you with information about:\n• PM Jan Dhan Yojana\n• Ayushman Bharat\n• PM Kisan Samman Nidhi\n• MGNREGA and many more!\n\nAsk me anything in your language! 🇮🇳",
    fallbackResponse: 'I apologize, I could not find information for your query. Please try rephrasing.',

    citizenUser: 'Citizen User',
    profileSub: 'Government Schemes • AI Assistant',
    statsExplored: 'Schemes Explored',
    statsAvailability: 'Availability',
    statsLanguages: 'Languages',
    aiBannerTitle: 'AI Assistant Ready!',
    aiBannerSub: 'Ask in your language, get instant answers',
    poweredBy: 'Powered by',

    chatSessionFallback: 'Chat session',
    messagesLabel: 'messages',
    conversationsLabel: 'conversations',
    startNewChat: 'Start New Chat',
    noHistoryYet: 'No chat history yet',
    startConversingSub: 'Start a conversation with the AI Assistant',
    startChatting: 'Start Chatting',
    deleteChatLabel: 'Delete Chat',
    deleteChatConfirm: 'Are you sure you want to delete this chat?',
    cancelLabel: 'Cancel',
    deleteLabel: 'Delete',

    chooseLanguage: 'Choose Language',
    selectPreferredLang: 'Select your preferred language for AI responses',
    searchLanguage: 'Search language...',

    // Profile Screen Missing Elements
    preferences: 'Preferences',
    appLanguage: 'App Language',
    notifications: 'Notifications',
    schemeUpdates: 'Scheme updates & alerts',
    textSize: 'Text Size',
    medium: 'Medium',
    information: 'Information',
    aboutApp: 'About App',
    version: 'Version 1.0.0',
    schemesAvail: '10 schemes available',
    nationalHelpline: 'National Helpline',
    tollFree: '1800-11-0001 (Toll Free)',
    support: 'Support',
    rateApp: 'Rate App',
    shareFeedback: 'Share your feedback',
    privacyPolicy: 'Privacy Policy',
    dataSecure: 'Your data is secure',
    termsOfService: 'Terms of Service',
    userAgreement: 'User agreement'
};

const LANGUAGES = [
    'hi', 'bn', 'te', 'mr', 'ta', 'ur', 'gu', 'kn', 'ml', 'or', 'pa', 
    'as', 'mai', 'sat', 'ks', 'ne', 'gom', 'sd', 'doi', 'mni', 'brx', 'sa'
];

async function translateText(text, tl) {
    if (!text) return text;
    let target = tl;
    if (target === 'mni') target = 'mni-Mtei';
    
    // We must bypass fetch errors due to 429
    try {
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${target}&dt=t&q=${encodeURIComponent(text)}`;
        const res = await fetch(url);
        const data = await res.json();
        if (data && data[0]) {
            return data[0].map(item => item[0]).join('');
        }
    } catch (e) {
        console.error("Error for", tl, text);
    }
    return text; // fallback
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function main() {
    console.log("Starting translation generator...");
    const FULL = { en: TRANSLATIONS };
    
    for (const lang of LANGUAGES) {
        console.log(`Translating to ${lang}...`);
        const langObj = {};
        for (const [key, val] of Object.entries(TRANSLATIONS)) {
            if (typeof val === 'object') {
                langObj[key] = {};
                for (const [k2, v2] of Object.entries(val)) {
                    langObj[key][k2] = await translateText(v2, lang);
                    await sleep(50);
                }
            } else {
                langObj[key] = await translateText(val, lang);
                await sleep(50);
            }
        }
        FULL[lang] = langObj;
        console.log(`Finished ${lang}`);
    }

    const output = `// Auto-generated full translations for 22 languages
export const TRANSLATIONS = ${JSON.stringify(FULL, null, 4)};

export const getTranslation = (lang, key) => {
    const language = TRANSLATIONS[lang] ? lang : 'en';
    const keys = key.split('.');
    let result = TRANSLATIONS[language];
    for (const k of keys) {
        if (result && result[k]) {
            result = result[k];
        } else {
            let fallback = TRANSLATIONS['en'];
            for (const fk of keys) {
                if (fallback) fallback = fallback[fk];
            }
            return fallback || key;
        }
    }
    return result;
};
`;

    fs.writeFileSync(path.join(__dirname, 'src', 'constants', 'translations.js'), output);
    console.log("Successfully generated src/constants/translations.js!");
}
main();
