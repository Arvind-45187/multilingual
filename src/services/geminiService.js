import { GoogleGenerativeAI } from "@google/generative-ai";
import { GOVERNMENT_SCHEMES } from '../constants/schemes';

// Ensure your Gemini API key is configured
const apiKey = "AIzaSyDsu0NIXU5junPVu2yx5dTUVQ6HuXmguGA";
const genAI = new GoogleGenerativeAI(apiKey);

export const chatWithGemini = async (query, lang = 'en', history = []) => {
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const schemesData = GOVERNMENT_SCHEMES.map(s => ({
            name: s.name,
            fullName: s.fullName,
            summary: s.summary,
            benefits: s.benefits,
            eligibility: s.eligibility,
            documents: s.documents,
            howToApply: s.howToApply,
            helpline: s.helpline,
            website: s.website
        }));

        const systemPrompt = `You are a highly accurate Government Schemes Assistant for Indian citizens. You communicate fluently in the requested language (language code: ${lang}).

Here is the database of government schemes:
${JSON.stringify(schemesData)}

Instructions:
1. Answer the user's query mainly using the provided scheme database. If a user asks about a scheme, provide details clearly, including eligibility, benefits, and required documents.
2. If the user asks something unrelated to government schemes, politely remind them that you are specifically an assistant for government schemes.
3. Be respectful, helpful, and use simple language. Format your response nicely using markdown (bolding important terms, using bullet points).
4. CRITICAL: You MUST write your response entirely in the requested language code: ${lang}.
5. Do not include internal JSON or raw data structures in your reply.`;

        // Format history for Gemini mapping 'isUser' to 'user'/'model'
        const formattedHistory = [
            {
                role: "user",
                parts: [{ text: "System Context: " + systemPrompt }]
            },
            {
                role: "model",
                parts: [{ text: `Understood. I will act strictly as the Government Schemes Assistant and will reply entirely in the language code: ${lang}.` }]
            }
        ];

        // Add actual chat history safely (ensuring strict alternating roles)
        let lastRole = "model";
        history.forEach(msg => {
             if (msg.text && typeof msg.text === 'string' && msg.text.trim()) {
                 const currentRole = msg.isUser ? "user" : "model";
                 if (currentRole !== lastRole) {
                     formattedHistory.push({
                         role: currentRole,
                         parts: [{ text: msg.text }]
                     });
                     lastRole = currentRole;
                 } else {
                     // Append to previous if same role to avoid Gemini alternating error
                     formattedHistory[formattedHistory.length - 1].parts[0].text += "\n\n" + msg.text;
                 }
             }
        });

        // Ensure the last part of history isn't "user" before sending another "user" query
        if (lastRole === "user") {
            formattedHistory.push({
                role: "model",
                parts: [{ text: "Please continue." }]
            });
        }

        const chat = model.startChat({
            history: formattedHistory,
            generationConfig: {
                maxOutputTokens: 1000,
            },
        });

        const result = await chat.sendMessage(query);
        const responseText = result.response.text();

        return {
            text: responseText,
            type: 'gemini_response'
        };
    } catch (error) {
        console.error("Gemini AI Error:", error);
        return {
            text: "I apologize, but I am unable to process your request right now. Please ensure your Gemini API Key is configured properly.",
            type: 'error'
        };
    }
};
