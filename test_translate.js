const text = "PM Jan Dhan Yojana";
const targetLang = "bn";
const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;

fetch(url)
    .then(r => r.json())
    .then(data => {
        const translatedText = data[0].map(item => item[0]).join('');
        console.log("Translation Result:", translatedText);
    })
    .catch(e => console.error("Error:", e));
