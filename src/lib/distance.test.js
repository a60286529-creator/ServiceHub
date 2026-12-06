import assert from 'node:assert/strict'
import test from 'node:test'
import { distanceBetween, sortByDistance } from './distance.js'

test('calculates distance between GPS coordinates', () => {
  assert.ok(Math.abs(distanceBetween(0, 0, 0, 1) - 111.2) < 0.2)
})

test('rejects invalid GPS coordinates', () => {
  assert.equal(distanceBetween(91, 0, 0, 0), null)
  assert.equal(distanceBetween(0, 181, 0, 0), null)
})

test('sorts located services nearest first and keeps unlocated services visible last', () => {
  const vendors = [
    {name:'No location', distanceKm:null},
    {name:'Far service', distanceKm:8.4},
    {name:'Near service', distanceKm:1.2},
  ]

  assert.deepEqual(sortByDistance(vendors), [vendors[2], vendors[1], vendors[0]])
})

test('keeps all services in their existing order when distances are unknown', () => {
  const vendors = [{name:'First', distanceKm:null}, {name:'Second'}]

  assert.deepEqual(sortByDistance(vendors), vendors)
})
