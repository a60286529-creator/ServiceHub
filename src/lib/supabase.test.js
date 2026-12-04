import test from 'node:test'
import assert from 'node:assert/strict'
import { categoryFromRow, vendorFromRow, vendorToRow } from './supabase.js'

test('vendor submissions omit contact information without explicit contact consent', () => {
  const row = vendorToRow({
    name:'  Repair Shop  ',
    categoryId:'electrician',
    locality:' Sector 29 ',
    address:'Market road',
    hours:'9 AM–5 PM',
    description:'Wiring and repairs',
    photo:'',
    contact:'9876543210',
    contactConsent:false,
    consent:true,
    available:true,
  })

  assert.equal(row.name, 'Repair Shop')
  assert.equal(row.locality, 'Sector 29')
  assert.equal(row.contact, null)
  assert.equal(row.contact_consent, false)
  assert.equal(row.consent, true)
})

test('vendor submissions include contact only when the vendor opts in', () => {
  const row = vendorToRow({
    name:'Repair Shop', categoryId:'electrician', locality:'Sector 29',
    address:'Market road', hours:'9 AM–5 PM', description:'Wiring and repairs',
    contact:' 9876543210 ', contactConsent:true, consent:true, available:true,
  })

  assert.equal(row.contact, '9876543210')
  assert.equal(row.contact_consent, true)
})

test('database records map into vendor and category entries', () => {
  assert.deepEqual(categoryFromRow({id:'repair',label:'Repair',icon:'🧰',description:'General repair'}), [
    'repair', 'Repair', '🧰', 'General repair',
  ])
  assert.deepEqual(vendorFromRow({
    id:'uuid', name:'Repair Shop', category_id:'repair', locality:'Sector 29',
    address:'Market road', hours:'9 AM–5 PM', description:'Repairs',
    available:true, contact:null, contact_consent:false, consent:true,
    verified:false, status:'approved', photo:null,
  }), {
    id:'uuid', name:'Repair Shop', categoryId:'repair', locality:'Sector 29',
    address:'Market road', hours:'9 AM–5 PM', description:'Repairs',
    distance:'', available:true, demo:false, contact:'', contactConsent:false,
    consent:true, verified:false, status:'approved', photo:'', reviews:[],
  })
})
