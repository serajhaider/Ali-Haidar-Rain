const HINDI_MARKERS = [
  'है', 'हैं', 'हूँ', 'हूं', 'मुझे', 'मेरा', 'मेरी', 'मेरे', 'आप', 'क्या', 'कैसे', 'क्यों',
  'नहीं', 'चाहिए', 'करें', 'जाएँ', 'जाएं', 'बताइए', 'दवा', 'इलाज', 'तकलीफ', 'साँस', 'सांस',
  'रिपोर्ट', 'जाँच', 'जांच', 'खांसी', 'बुखार', 'दर्द', 'सीने', 'रक्त', 'गंभीर', 'सामान्य',
];
const NEPALI_MARKERS = [
  'छ', 'छन्', 'छु', 'हुँ', 'हुन्छ', 'गर्नुहोस्', 'गर्नु', 'गर्ने', 'गर्न', 'मलाई', 'मेरो', 'मेरा',
  'मेरी', 'कसरी', 'के', 'हो', 'मा', 'को', 'का', 'की', 'तपाईं', 'तपाई', 'भएको', 'भइरहेको',
  'बिरामी', 'औषधि', 'उपचार', 'आपतकालीन', 'डाक्टर', 'पर्छ', 'लागि', 'बाट', 'देखि', 'गाह्रो',
  'रिपोर्ट', 'जाँच', 'खोकी', 'ज्वरो', 'दुखाइ', 'दुख्छ', 'सास', 'फेर्न', 'श्वास', 'कति', 'कुन',
];
const devanagariRatio = (text) => {
  const letters = text.match(/\p{L}/gu) || [];
  if (letters.length === 0) return 0;
  const dev = letters.filter((ch) => /[\u0900-\u097F]/.test(ch)).length;
  return dev / letters.length;
};
const countMatches = (text, markers) => {
  let score = 0;
  for (const marker of markers) {
    if (/^[a-z]+$/i.test(marker)) {
      if (new RegExp(`\\b${marker}\\b`, 'i').test(text)) score += 1;
    } else if (text.includes(marker)) {
      score += 1;
    }
  }
  return score;
};
const text = 'आपातकालीन देखभाल में मरीजों को प्राथमिकता कैसे दी जाती है?';
const normalized = ` ${text.toLowerCase()} `;
console.log('devRatio:', devanagariRatio(text));
const hindi = countMatches(normalized, HINDI_MARKERS);
const nepali = countMatches(normalized, NEPALI_MARKERS);
console.log('hindi:', hindi, 'nepali:', nepali);
console.log('hindi > nepali + 1:', hindi > nepali + 1);