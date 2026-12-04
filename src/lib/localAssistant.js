const questionPatterns = [
  ['pricing', /\b(price|prices|pricing|cost|charge|charges|fee|fees|payment|pay|free)\b|क़ीमत|कीमत|मूल्य|कितना|पैसे|शुल्क|दाम|मुफ़्त|मुफ्त/iu],
  ['registration', /\b(register|registration|sign up|join as|list my service|add my service)\b|रजिस्टर|पंजीकरण|पंजीक|रजिस्ट्रेशन|नाम दर्ज/iu],
  ['reviews', /\b(review|reviews|rating|ratings|verified|verification|genuine|trust|safety)\b|समीक्षा|रेटिंग|सत्यापित|सत्यापन|विश्वास|सुरक्षा/iu],
  ['sample', /\b(real|fake|sample|demo|example listing|genuine vendor)\b|असली|नकली|नमूना|उदाहरण|वास्तविक/iu],
  ['contact', /\b(vendor phone|phone number|contact details|contact information|show contact|contact visible)\b|फोन नंबर|संपर्क विवरण|संपर्क जानकारी|नंबर दिख|फ़ोन दिख/iu],
  ['languages', /\b(which|what) languages?\b|\blanguages? (available|supported)\b|कौन सी भाषा|कौन-सी भाषा|कौन सी भाषाएं|कितनी भाषाएं/iu],
  ['locality', /\b(where are you|where does .* (operate|launch)|launch area|service in my area|find .* in my area)\b|कहाँ उपलब्ध|किस इलाके|किस क्षेत्र|कहाँ से शुरू/iu],
  ['about', /\b(what is apna|about apna|what does apna|mission|vision|what is this app)\b|अपना वेंडर क्या|अपना वेंडर के बारे|इस ऐप का उद्देश्य|मिशन|विज़न/iu],
]

export function classifyLocalAssistantQuestion(question) {
  const text = question.trim()
  if (!text) return null
  return questionPatterns.find(([, pattern]) => pattern.test(text))?.[0] || null
}
