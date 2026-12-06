import assert from 'node:assert/strict'
import test from 'node:test'
import { matchesLocality } from './locality.js'

test('matches the exact locality without regard to case or surrounding whitespace', () => {
  assert.equal(matchesLocality({locality:' Palam Vihar '}, ' palam vihar '), true)
})

test('keeps all results for an empty or all-localities filter', () => {
  assert.equal(matchesLocality({locality:'Sector 29'}, ''), true)
  assert.equal(matchesLocality({locality:'Sector 29'}, 'all'), true)
})

test('does not match partial locality names or address text', () => {
  assert.equal(matchesLocality({locality:'Sector 29'}, 'Sector 2'), false)
  assert.equal(matchesLocality({locality:'Sector 29', address:'Palam Vihar Road'}, 'Palam Vihar'), false)
})

test('does not match a different locality', () => {
  assert.equal(matchesLocality({locality:'Sector 29', address:'Leisure Valley Road'}, 'Palam Vihar'), false)
})
