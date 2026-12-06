import assert from 'node:assert/strict'
import test from 'node:test'
import { matchesLocality } from './locality.js'

test('matches a typed locality without regard to case', () => {
  assert.equal(matchesLocality({locality:'Palam Vihar'}, 'palam'), true)
})

test('matches a typed area found in the address', () => {
  assert.equal(matchesLocality({locality:'Sector 29', address:'Leisure Valley Road'}, 'valley road'), true)
})

test('keeps all results for an empty or all-localities filter', () => {
  assert.equal(matchesLocality({locality:'Sector 29'}, ''), true)
  assert.equal(matchesLocality({locality:'Sector 29'}, 'all'), true)
})

test('does not match an unrelated typed locality', () => {
  assert.equal(matchesLocality({locality:'Sector 29', address:'Leisure Valley Road'}, 'Palam Vihar'), false)
})
