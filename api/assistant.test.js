import assert from 'node:assert/strict'
import {afterEach, test} from 'node:test'
import handler from './assistant.js'

const originalApiKey = process.env.GEMINI_API_KEY
const originalOrigins = process.env.ALLOWED_ORIGINS
const originalModel = process.env.GEMINI_MODEL
const originalFetch = globalThis.fetch

afterEach(() => {
  if (originalApiKey === undefined) delete process.env.GEMINI_API_KEY
  else process.env.GEMINI_API_KEY = originalApiKey
  if (originalOrigins === undefined) delete process.env.ALLOWED_ORIGINS
  else process.env.ALLOWED_ORIGINS = originalOrigins
  if (originalModel === undefined) delete process.env.GEMINI_MODEL
  else process.env.GEMINI_MODEL = originalModel
  globalThis.fetch = originalFetch
})

function makeResponse() {
  return {
    headers:{},
    statusCode:200,
    body:null,
    chunks:[],
    setHeader(name,value) { this.headers[name]=value },
    status(code) { this.statusCode=code; return this },
    json(value) { this.body=value; return this },
    write(value) { this.chunks.push(value); return true },
    end() { this.ended=true; return this },
  }
}

function makeRequest(overrides={}) {
  return {
    method:'POST',
    headers:{origin:'https://apna.test','x-forwarded-for':`192.0.2.${Math.floor(Math.random()*200)+1}`},
    body:{message:'How can I register?',language:'en'},
    ...overrides,
  }
}

test('rejects requests from origins that are not allowlisted', async () => {
  process.env.ALLOWED_ORIGINS = 'https://apna.test'
  process.env.GEMINI_API_KEY = 'test-secret'
  const res = makeResponse()
  await handler(makeRequest({headers:{origin:'https://attacker.test'}}),res)
  assert.equal(res.statusCode,403)
})

test('reports missing Gemini configuration without exposing credentials', async () => {
  process.env.ALLOWED_ORIGINS = 'https://apna.test'
  delete process.env.GEMINI_API_KEY
  const res = makeResponse()
  await handler(makeRequest(),res)
  assert.equal(res.statusCode,503)
  assert.deepEqual(res.body,{error:'AI service is not configured'})
})

test('validates message size before calling Gemini', async () => {
  process.env.ALLOWED_ORIGINS = 'https://apna.test'
  process.env.GEMINI_API_KEY = 'test-secret'
  globalThis.fetch = async () => { throw new Error('Gemini must not be called for invalid input') }
  const res = makeResponse()
  await handler(makeRequest({body:{message:' ',language:'en'}}),res)
  assert.equal(res.statusCode,400)
})

test('streams Gemini text without exposing provider metadata or credentials', async () => {
  process.env.ALLOWED_ORIGINS = 'https://apna.test'
  process.env.GEMINI_API_KEY = 'test-secret'
  process.env.GEMINI_MODEL = 'gemini-4-hydrogen'
  let upstreamRequest
  globalThis.fetch = async (url,options) => {
    upstreamRequest = {url,options}
    const events = [
      {candidates:[{content:{parts:[{text:'You can '}]}}]},
      {candidates:[{content:{parts:[{text:'register for free.'}]}}]},
    ]
    return new Response(events.map(event => `data: ${JSON.stringify(event)}\n\n`).join(''),{status:200})
  }
  const res = makeResponse()
  await handler(makeRequest({body:{message:'Reach me at 202-555-0182 or hello@example.com. How can I register?',language:'en'}}),res)
  assert.equal(res.statusCode,200)
  assert.equal(res.headers['Content-Type'],'text/event-stream; charset=utf-8')
  assert.match(res.chunks.join(''),/You can /)
  assert.match(res.chunks.join(''),/register for free\./)
  assert.match(res.chunks.join(''),/{"done":true}/)
  assert.match(upstreamRequest.url,/models\/gemini-4-hydrogen:streamGenerateContent\?alt=sse$/)
  assert.equal(upstreamRequest.options.headers['x-goog-api-key'],'test-secret')
  assert.equal(upstreamRequest.options.headers.Authorization,undefined)
  const requestBody = JSON.parse(upstreamRequest.options.body)
  assert.equal(requestBody.generationConfig.maxOutputTokens,300)
  const prompt = requestBody.contents[0].parts[0].text
  assert.doesNotMatch(prompt,/202-555-0182|hello@example\.com/)
  assert.match(prompt,/\[phone number removed\]/)
  assert.match(prompt,/\[email removed\]/)
})
