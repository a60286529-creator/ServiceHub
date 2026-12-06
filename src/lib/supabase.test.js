import test from 'node:test'
import assert from 'node:assert/strict'
import {
  categoryFromRow, isPasswordRecoveryRedirect, vendorFromRow, vendorToRow,
} from './supabase.js'

test('password recovery redirects are detected in the query or auth hash', () => {
  assert.equal(isPasswordRecoveryRedirect({search:'?type=recovery', hash:''}), true)
  assert.equal(isPasswordRecoveryRedirect({search:'', hash:'#access_token=hidden&type=recovery'}), true)
  assert.equal(isPasswordRecoveryRedirect({search:'', hash:'#reviews'}), false)
})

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
  assert.equal('service_latitude' in row, false)
  assert.equal('service_longitude' in row, false)
  assert.equal('service_location_consent' in row, false)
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

test('vendor GPS coordinates are saved only with valid coordinates and explicit consent', () => {
  const row = vendorToRow({
    name:'Repair Shop', categoryId:'electrician', locality:'Sector 29',
    address:'Market road', hours:'9 AM–5 PM', description:'Wiring and repairs',
    contact:'', contactConsent:false, consent:true, available:true,
    serviceLatitude:28.46, serviceLongitude:77.03, serviceLocationConsent:true,
  })

  assert.equal(row.service_latitude, 28.46)
  assert.equal(row.service_longitude, 77.03)
  assert.equal(row.service_location_consent, true)
})

test('revoking service-location consent removes previously saved coordinates', () => {
  const row = vendorToRow({
    name:'Repair Shop', categoryId:'electrician', locality:'Sector 29',
    address:'Market road', hours:'9 AM–5 PM', description:'Wiring and repairs',
    contact:'', contactConsent:false, consent:true, available:true,
    serviceLatitude:null, serviceLongitude:null, serviceLocationConsent:false,
    clearServiceLocation:true,
  })

  assert.equal(row.service_latitude, null)
  assert.equal(row.service_longitude, null)
  assert.equal(row.service_location_consent, false)
})

test('database records map into vendor and category entries', () => {
  assert.deepEqual(categoryFromRow({id:'repair',label:'Repair',icon:'🧰',description:'General repair'}), [
    'repair', 'Repair', '🧰', 'General repair',
  ])
  assert.deepEqual(vendorFromRow({
    id:'uuid', name:'Repair Shop', category_id:'repair', locality:'Sector 29',
    address:'Market road', hours:'9 AM–5 PM', description:'Repairs',
    available:true, blocked:false, contact:null, contact_consent:false, consent:true,
    verified:false, status:'approved', photo:null,
  }), {
    id:'uuid', name:'Repair Shop', categoryId:'repair', locality:'Sector 29',
    address:'Market road', hours:'9 AM–5 PM', description:'Repairs',
    distance:'', distanceKm:null, serviceLatitude:null, serviceLongitude:null,
    serviceLocationConsent:false, available:true, demo:false, contact:'',
    contactConsent:false, consent:true, verified:false, status:'approved', blocked:false,
    photo:'', reviews:[],
  })
})

test('nearby directory rows expose the calculated distance, not vendor coordinates', () => {
  const vendor = vendorFromRow({
    id:'uuid', name:'Repair Shop', category_id:'repair', locality:'Sector 29',
    address:'Market road', hours:'9 AM–5 PM', description:'Repairs',
    distance_km:1.26, available:true, contact:null, contact_consent:false,
    consent:true, verified:false, status:'approved', photo:null,
  })

  assert.equal(vendor.distance, '1.3 km')
  assert.equal(vendor.distanceKm, 1.26)
  assert.equal(vendor.serviceLatitude, null)
  assert.equal(vendor.serviceLongitude, null)
})

test('admin vendor rows preserve the profile block state', () => {
  assert.equal(vendorFromRow({blocked:true}).blocked, true)
})
