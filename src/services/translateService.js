export const translateText = async (text, targetLang, sourceLang = 'auto') => {
    if (!text) return text;
    // Skip if no translation needed
    if (targetLang === 'en' && (!sourceLang || sourceLang === 'en')) return text;

    // Map specific ISO codes to Google Translate supported codes
    let tl = targetLang;
    if (tl === 'mni') tl = 'mni-Mtei'; // Manipuri
    
    let sl = sourceLang || 'auto';
    if (sl === 'mni') sl = 'mni-Mtei';

    try {
        // Using the free Google Translate API endpoint (no API key required)
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&q=${encodeURIComponent(text)}`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (data && data[0]) {
            // The response data[0] is an array of sentence translations
            const translatedText = data[0].map(item => item[0]).join('');
            return translatedText;
        }
    } catch (error) {
        console.error("Free Translation API error:", error);
    }
    
    return text; // Fallback to original
};
