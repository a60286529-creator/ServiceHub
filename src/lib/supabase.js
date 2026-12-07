import { createClient } from '@supabase/supabase-js'

const environment = import.meta.env || {}
const supabaseUrl = environment.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = environment.VITE_SUPABASE_ANON_KEY?.trim()

export const isPasswordRecoveryRedirect = location => {
  if (!location) return false
  const query = new URLSearchParams(location.search || '')
  const hash = new URLSearchParams((location.hash || '').replace(/^#/, ''))
  return query.get('type') === 'recovery' || hash.get('type') === 'recovery'
}
export const initialPasswordRecoveryRedirect = typeof window !== 'undefined'
  && isPasswordRecoveryRedirect(window.location)

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    })
  : null

export const vendorFromRow = row => {
  const distanceKm = Number.isFinite(row.distance_km) ? row.distance_km : null

  return {
    id: row.id,
    name: row.name,
    categoryId: row.category_id,
    locality: row.locality,
    address: row.address,
    hours: row.hours,
    description: row.description,
    distance: distanceKm === null ? '' : `${distanceKm.toFixed(1)} km`,
    distanceKm,
    serviceLatitude: row.service_latitude ?? null,
    serviceLongitude: row.service_longitude ?? null,
    serviceLocationConsent: Boolean(row.service_location_consent),
    available: row.available,
    blocked: Boolean(row.blocked),
    demo: false,
    contact: row.contact || '',
    contactConsent: row.contact_consent,
    consent: row.consent,
    verified: row.verified,
    status: row.status,
    photo: row.photo || '',
    reviews: [],
  }
}

export const vendorToRow = vendor => {
  const hasServiceLocation = Boolean(
    vendor.serviceLocationConsent
    && Number.isFinite(vendor.serviceLatitude)
    && Number.isFinite(vendor.serviceLongitude)
    && vendor.serviceLatitude >= -90
    && vendor.serviceLatitude <= 90
    && vendor.serviceLongitude >= -180
    && vendor.serviceLongitude <= 180,
  )

  const row = {
    name: vendor.name.trim(),
    category_id: vendor.categoryId,
    locality: vendor.locality.trim(),
    address: vendor.address.trim(),
    hours: vendor.hours.trim(),
    description: vendor.description.trim(),
    photo: vendor.photo || null,
    contact: vendor.contactConsent ? vendor.contact.trim() || null : null,
    contact_consent: Boolean(vendor.contactConsent && vendor.contact.trim()),
    consent: Boolean(vendor.consent),
    available: Boolean(vendor.available),
  }

  if (hasServiceLocation || vendor.clearServiceLocation) {
    row.service_latitude = hasServiceLocation ? vendor.serviceLatitude : null
    row.service_longitude = hasServiceLocation ? vendor.serviceLongitude : null
    row.service_location_consent = hasServiceLocation
  }

  return row
}

export const categoryFromRow = row => [row.id, row.label, row.icon, row.description]
