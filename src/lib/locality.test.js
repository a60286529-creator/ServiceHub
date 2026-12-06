import assert from 'node:assert/strict'
import test from 'node:test'
import { matchesLocality, prioritizeLocality } from './locality.js'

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

test('puts matching localities first without removing other services', () => {
  const vendors = [
    {name:'Other service', locality:'Sector 14'},
    {name:'Nearby service', locality:'Sector 29'},
    {name:'Another nearby service', locality:' sector 29 '},
    {name:'More services', locality:'Palam Vihar'},
  ]

  assert.deepEqual(prioritizeLocality(vendors, 'sector 29'), [
    vendors[1],
    vendors[2],
    vendors[0],
    vendors[3],
  ])
})

test('preserves the current order when no locality is entered', () => {
  const vendors = [{locality:'Sector 14'}, {locality:'Sector 29'}]

  assert.equal(prioritizeLocality(vendors, ''), vendors)
})
