import assert from 'node:assert/strict'
import {test} from 'node:test'
import {classifyLocalAssistantQuestion} from './localAssistant.js'

test('classifies common APNA VENDOR questions in English and Hindi', () => {
  assert.equal(classifyLocalAssistantQuestion('How do I register as a vendor?'), 'registration')
  assert.equal(classifyLocalAssistantQuestion('Is vendor registration free?'), 'pricing')
  assert.equal(classifyLocalAssistantQuestion('Are these real vendors or samples?'), 'sample')
  assert.equal(classifyLocalAssistantQuestion('क्या पंजीकरण मुफ़्त है?'), 'pricing')
  assert.equal(classifyLocalAssistantQuestion('फोन नंबर कैसे दिखेगा?'), 'contact')
  assert.equal(classifyLocalAssistantQuestion('अपना वेंडर का मिशन क्या है?'), 'about')
})

test('leaves vendor searches and unrelated questions for their appropriate handlers', () => {
  assert.equal(classifyLocalAssistantQuestion('Find a plumber in Gurgaon'), null)
  assert.equal(classifyLocalAssistantQuestion('What is the weather tomorrow?'), null)
  assert.equal(classifyLocalAssistantQuestion('   '), null)
})
