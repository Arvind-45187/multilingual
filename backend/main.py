from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import re

app = FastAPI(
    title="GovAssist AI - Multilingual Government Information API",
    description="AI-powered backend for the Government Schemes chatbot supporting 12+ Indian languages",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Pydantic Models ──────────────────────────────────────────────────────────
class ChatRequest(BaseModel):
    message: str
    language: str = "en"
    session_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    detected_language: str
    intent: str
    scheme: Optional[dict] = None
    related_schemes: Optional[List[dict]] = []
    confidence: float
    session_id: Optional[str] = None

class TranslationRequest(BaseModel):
    text: str
    source_lang: str = "en"
    target_lang: str = "hi"

class FeedbackRequest(BaseModel):
    session_id: str
    message_id: str
    rating: int  # 1-5
    feedback_text: Optional[str] = None

# ─── Language Detection ────────────────────────────────────────────────────────
LANGUAGE_PATTERNS = {
    "hi": r"[\u0900-\u097F]",
    "ta": r"[\u0B80-\u0BFF]",
    "te": r"[\u0C00-\u0C7F]",
    "bn": r"[\u0980-\u09FF]",
    "gu": r"[\u0A80-\u0AFF]",
    "kn": r"[\u0C80-\u0CFF]",
    "ml": r"[\u0D00-\u0D7F]",
    "pa": r"[\u0A00-\u0A7F]",
    "ur": r"[\u0600-\u06FF]",
}

def detect_language(text: str) -> str:
    for lang, pattern in LANGUAGE_PATTERNS.items():
        if re.search(pattern, text):
            return lang
    return "en"

# ─── Knowledge Base ────────────────────────────────────────────────────────────
from app.data.schemes_db import SCHEMES_DB

# ─── Intent Classification ─────────────────────────────────────────────────────
INTENT_KEYWORDS = {
    "greeting": ["hello", "hi", "hey", "namaste", "नमस्ते", "வணக்கம்"],
    "eligibility": ["eligible", "eligibility", "qualify", "who can", "योग्यता", "पात्रता"],
    "apply": ["apply", "application", "कैसे आवेदन", "how to apply"],
    "documents": ["document", "required", "papers", "दस्तावेज", "ஆவணங்கள்"],
    "benefits": ["benefit", "advantage", "amount", "लाभ", "நன்மை"],
    "helpline": ["helpline", "contact", "phone", "number", "toll free"],
    "schemes_list": ["list", "all schemes", "show all", "योजनाओं की सूची"],
}

def classify_intent(text: str) -> str:
    text_lower = text.lower()
    scores = {}
    for intent, keywords in INTENT_KEYWORDS.items():
        scores[intent] = sum(1 for kw in keywords if kw in text_lower)
    best_intent = max(scores, key=scores.get)
    return best_intent if scores[best_intent] > 0 else "general"

# ─── Scheme Matching ───────────────────────────────────────────────────────────
def find_schemes(query: str, top_k: int = 3):
    query_lower = query.lower()
    tokens = re.split(r'\s+', re.sub(r'[^\w\s\u0900-\u097F]', ' ', query_lower))
    scored = []
    for scheme in SCHEMES_DB:
        score = 0
        searchable = f"{scheme['name']} {scheme['fullName']} {scheme['description']} {' '.join(scheme.get('keywords', []))}"
        for token in tokens:
            if len(token) > 2 and token in searchable.lower():
                score += len(token) // 2
        if query_lower in searchable.lower():
            score += 10
        if score > 0:
            scored.append({**scheme, "score": score})
    return sorted(scored, key=lambda x: x["score"], reverse=True)[:top_k]

# ─── Response Builder ─────────────────────────────────────────────────────────
def build_response(scheme: dict, intent: str, lang: str) -> str:
    lang_data = scheme.get("translations", {}).get(lang, {})
    name = lang_data.get("name", scheme["name"])
    summary = lang_data.get("summary", scheme["summary"])
    benefits = lang_data.get("benefits", scheme["benefits"])

    if intent == "eligibility":
        elig = "\n".join(f"• {e}" for e in scheme["eligibility"])
        return f"**{name}** - Eligibility:\n\n{elig}\n\n📞 Helpline: **{scheme['helpline']}**"
    elif intent == "apply":
        steps = "\n".join(f"{i+1}. {s}" for i, s in enumerate(scheme["howToApply"]))
        return f"**How to Apply for {name}:**\n\n{steps}\n\n🌐 {scheme['website']}\n📞 **{scheme['helpline']}**"
    elif intent == "documents":
        docs = "\n".join(f"📄 {d}" for d in scheme["documents"])
        return f"**Documents for {name}:**\n\n{docs}"
    elif intent == "benefits":
        bens = "\n".join(f"✅ {b}" for b in benefits[:5])
        return f"**Benefits of {name}:**\n\n{bens}\n\n📞 **{scheme['helpline']}**"
    elif intent == "helpline":
        return f"📞 **{name} Helpline:** {scheme['helpline']}\n🌐 **Website:** {scheme['website']}"
    else:
        bens_str = "\n".join(f"• {b}" for b in benefits[:3])
        return f"{scheme['icon']} **{name}**\n_{scheme['fullName']}_\n\n{summary}\n\n**Key Benefits:**\n{bens_str}\n\n📞 **Helpline:** {scheme['helpline']}\n🌐 {scheme['website']}"

# ─── API Routes ────────────────────────────────────────────────────────────────
@app.get("/")
async def root():
    return {
        "name": "GovAssist AI API",
        "version": "1.0.0",
        "status": "running",
        "supported_languages": ["en", "hi", "bn", "te", "mr", "ta", "ur", "gu", "kn", "ml", "or", "pa", "as", "mai", "sat", "ks", "ne", "gom", "sd", "doi", "mni", "brx", "sa"],
        "total_schemes": len(SCHEMES_DB)
    }

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    detected_lang = detect_language(request.message)
    lang = detected_lang if detected_lang != "en" else request.language

    intent = classify_intent(request.message)
    schemes = find_schemes(request.message)

    if schemes:
        top = schemes[0]
        response_text = build_response(top, intent, lang)
        return ChatResponse(
            response=response_text,
            detected_language=lang,
            intent=intent,
            scheme={k: v for k, v in top.items() if k != "score"},
            related_schemes=[{k: v for k, v in s.items() if k != "score"} for s in schemes[1:]],
            confidence=min(top.get("score", 0) / 10.0, 1.0),
            session_id=request.session_id
        )

    # Greeting / fallback
    greetings = {
        "en": "🙏 Namaste! I'm your Government Schemes Assistant. Ask me about PM Jan Dhan, Ayushman Bharat, PM Kisan, and many more schemes!",
        "hi": "🙏 नमस्ते! मैं आपका सरकारी योजना सहायक हूं। किसी भी योजना के बारे में पूछें!",
        "ta": "🙏 வணக்கம்! நான் உங்கள் அரசு திட்ட உதவியாளர். எந்த திட்டத்தைப் பற்றியும் கேளுங்கள்!",
    }
    fallback = {
        "en": "I couldn't find information for your query. Please try asking about specific scheme names like 'PM Jan Dhan Yojana' or 'Ayushman Bharat'.",
        "hi": "आपके प्रश्न के लिए जानकारी नहीं मिली। कृपया 'पीएम जन धन योजना' या 'आयुष्मान भारत' जैसी योजनाओं के बारे में पूछें।",
    }

    if intent == "greeting":
        resp = greetings.get(lang, greetings["en"])
    else:
        resp = fallback.get(lang, fallback["en"])

    return ChatResponse(
        response=resp,
        detected_language=lang,
        intent=intent,
        confidence=0.5,
        session_id=request.session_id
    )

@app.get("/api/schemes")
async def get_schemes(category: Optional[str] = None, search: Optional[str] = None):
    results = SCHEMES_DB
    if category and category != "all":
        results = [s for s in results if s.get("category") == category]
    if search:
        search_lower = search.lower()
        results = [s for s in results if
                   search_lower in s["name"].lower() or
                   search_lower in s["summary"].lower() or
                   any(search_lower in k for k in s.get("keywords", []))]
    return {"schemes": results, "total": len(results)}

@app.get("/api/schemes/{scheme_id}")
async def get_scheme(scheme_id: str):
    scheme = next((s for s in SCHEMES_DB if s["id"] == scheme_id), None)
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")
    return scheme

@app.get("/api/languages")
async def get_languages():
    return {
        "languages": [
            {"code": "en", "name": "English", "nativeName": "English"},
            {"code": "hi", "name": "Hindi", "nativeName": "हिन्दी"},
            {"code": "bn", "name": "Bengali", "nativeName": "বাংলা"},
            {"code": "te", "name": "Telugu", "nativeName": "తెలుగు"},
            {"code": "mr", "name": "Marathi", "nativeName": "मराठी"},
            {"code": "ta", "name": "Tamil", "nativeName": "தமிழ்"},
            {"code": "ur", "name": "Urdu", "nativeName": "اردو"},
            {"code": "gu", "name": "Gujarati", "nativeName": "ગુજરાતી"},
            {"code": "kn", "name": "Kannada", "nativeName": "ಕನ್ನಡ"},
            {"code": "ml", "name": "Malayalam", "nativeName": "മലയാളം"},
            {"code": "or", "name": "Odia", "nativeName": "ଓଡ଼ିଆ"},
            {"code": "pa", "name": "Punjabi", "nativeName": "ਪੰਜਾਬੀ"},
            {"code": "as", "name": "Assamese", "nativeName": "অসমীয়া"},
            {"code": "mai", "name": "Maithili", "nativeName": "मैथिली"},
            {"code": "sat", "name": "Santali", "nativeName": "ᱥᱟᱱᱛᱟᱲᱤ"},
            {"code": "ks", "name": "Kashmiri", "nativeName": "كأشُر"},
            {"code": "ne", "name": "Nepali", "nativeName": "नेपाली"},
            {"code": "gom", "name": "Konkani", "nativeName": "कोंकणी"},
            {"code": "sd", "name": "Sindhi", "nativeName": "سنڌي"},
            {"code": "doi", "name": "Dogri", "nativeName": "डोगरी"},
            {"code": "mni", "name": "Manipuri", "nativeName": "মৈতৈলোন্"},
            {"code": "brx", "name": "Bodo", "nativeName": "बड़ो"},
            {"code": "sa", "name": "Sanskrit", "nativeName": "संस्कृतम्"}
        ]
    }

@app.post("/api/feedback")
async def submit_feedback(feedback: FeedbackRequest):
    # In production, save to MongoDB/Firebase
    return {"status": "success", "message": "Thank you for your feedback!"}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "service": "GovAssist AI Backend"}
