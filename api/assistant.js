const languageNames = {
  en:'English', hi:'Hindi', pa:'Punjabi', ur:'Urdu', gu:'Gujarati',
  bn:'Bengali', mr:'Marathi', ta:'Tamil', te:'Telugu',
}
const requestLimit = 20
const requestWindowMs = 60_000

function allowedOrigins() {
  return (process.env.ALLOWED_ORIGINS || '').split(',').map(origin => origin.trim()).filter(Boolean)
}

function allowOrigin(origin, res) {
  const allowed = allowedOrigins()
  if (!origin || !allowed.includes(origin)) return false
  res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Vary', 'Origin')
  return true
}

function rateLimit(req) {
  const now = Date.now()
  const forwarded = req.headers?.['x-forwarded-for']
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(',')[0]?.trim()
    || req.socket?.remoteAddress
    || 'unknown'
  const buckets = globalThis.__apnaAssistantRateLimits || (globalThis.__apnaAssistantRateLimits = new Map())
  const current = buckets.get(ip)
  if (!current || current.resetAt <= now) {
    buckets.set(ip, {count:1,resetAt:now + requestWindowMs})
  } else if (current.count >= requestLimit) {
    return false
  } else {
    current.count += 1
  }
  if (buckets.size > 5000) {
    for (const [key, value] of buckets) if (value.resetAt <= now) buckets.delete(key)
  }
  return true
}

function redactPrivatePatterns(text) {
  return text
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '[email removed]')
    .replace(/\b(?:\+?\d[\d\s().-]{8,}\d)\b/g, '[phone number removed]')
    .replace(/\b(?:AIza[0-9A-Za-z_-]{30,}|sk-[A-Za-z0-9_-]{20,})\b/g, '[credential removed]')
}

export default async function handler(req, res) {
  const origin = req.headers?.origin
  if (req.method === 'OPTIONS') {
    if (!allowOrigin(origin, res)) return res.status(403).json({error:'Origin not allowed'})
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
    return res.status(204).end()
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS')
    return res.status(405).json({error:'Method not allowed'})
  }
  if (!allowOrigin(origin, res)) return res.status(403).json({error:'Origin not allowed'})
  if (!process.env.GEMINI_API_KEY) return res.status(503).json({error:'AI service is not configured'})
  if (!rateLimit(req)) return res.status(429).json({error:'Too many requests'})

  let body = req.body
  if (typeof body === 'string') {
    try { body = JSON.parse(body) } catch { return res.status(400).json({error:'Invalid JSON body'}) }
  }
  const message = typeof body?.message === 'string' ? body.message.trim() : ''
  const language = languageNames[body?.language] ? body.language : 'en'
  if (!message || message.length > 2000) return res.status(400).json({error:'Message must be between 1 and 2000 characters'})

  const model = process.env.GEMINI_MODEL || 'gemini-4-hydrogen'
  if (!/^[a-zA-Z0-9._-]+$/.test(model)) return res.status(500).json({error:'AI model configuration is invalid'})
  const systemInstruction = `You are APNA VENDOR's helpful AI assistant for customers and local service providers. Answer general questions clearly and politely in ${languageNames[language]}. For APNA VENDOR facts, use only these facts: APNA VENDOR connects people with local services and is launching in Gurgaon, Haryana; basic vendor registration is free; vendors consent before a profile is published; contact details are shown only when the vendor has explicitly allowed it; reviews are customer-submitted; the team must review information before a listing is called reviewed or verified; the app does not show service prices; founders Ashu Chahal and Shrishti Sharma are both designated Founder, and no biographies or qualifications have been supplied. You have no access to the live vendor directory. Never invent vendors, phone numbers, addresses, availability, ratings, reviews, verification, prices, or company policies. For a specific listing, tell the user to use the directory; listing search is handled privately in the browser. Do not claim that you have contacted or booked a vendor. If a fact is unknown, say so plainly. Keep the answer focused and concise.`

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 25_000)
  let responseStarted = false
  try {
    const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        'x-goog-api-key':process.env.GEMINI_API_KEY,
      },
      body:JSON.stringify({
        systemInstruction:{parts:[{text:systemInstruction}]},
        contents:[{role:'user',parts:[{text:redactPrivatePatterns(message)}]}],
        generationConfig:{temperature:0.55,maxOutputTokens:300},
      }),
      signal:controller.signal,
    })
    if (!upstream.ok) {
      console.error(`Gemini request failed with status ${upstream.status}`)
      return res.status(502).json({error:'AI provider request failed'})
    }
    res.setHeader('Content-Type','text/event-stream; charset=utf-8')
    res.setHeader('Cache-Control','no-cache, no-transform')
    res.setHeader('X-Accel-Buffering','no')
    res.status(200)
    responseStarted = true
    let buffer = ''
    let answer = ''
    const decoder = new TextDecoder()
    const send = value => res.write(`data: ${JSON.stringify(value)}\n\n`)
    const consume = block => {
      const payload = block.split('\n')
        .filter(line => line.startsWith('data:'))
        .map(line => line.slice(5).trimStart())
        .join('\n')
      if (!payload || payload === '[DONE]') return
      const result = JSON.parse(payload)
      const text = result.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('') || ''
      if (text) {
        answer += text
        send({text})
      }
    }
    for await (const chunk of upstream.body || []) {
      buffer += decoder.decode(chunk, {stream:true})
      buffer = buffer.replace(/\r\n/g, '\n')
      let boundary = buffer.indexOf('\n\n')
      while (boundary >= 0) {
        consume(buffer.slice(0, boundary))
        buffer = buffer.slice(boundary + 2)
        boundary = buffer.indexOf('\n\n')
      }
    }
    buffer += decoder.decode()
    buffer = buffer.replace(/\r\n/g, '\n')
    if (buffer.trim()) consume(buffer)
    if (!answer.trim()) send({error:'AI provider returned no answer'})
    else send({done:true})
    res.end()
  } catch (error) {
    console.error(error?.name === 'AbortError' ? 'Gemini request timed out' : 'Gemini request failed')
    if (responseStarted) {
      res.write(`data: ${JSON.stringify({error:'AI assistant is temporarily unavailable'})}\n\n`)
      return res.end()
    }
    return res.status(502).json({error:'AI assistant is temporarily unavailable'})
  } finally {
    clearTimeout(timeout)
  }
}
