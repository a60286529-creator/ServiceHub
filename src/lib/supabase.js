import { createClient } from '@supabase/supabase-js'

const environment = import.meta.env || {}
const supabaseUrl = environment.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = environment.VITE_SUPABASE_ANON_KEY?.trim()

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

export const vendorFromRow = row => ({
  id: row.id,
  name: row.name,
  categoryId: row.category_id,
  locality: row.locality,
  address: row.address,
  hours: row.hours,
  description: row.description,
  distance: '',
  available: row.available,
  demo: false,
  contact: row.contact || '',
  contactConsent: row.contact_consent,
  consent: row.consent,
  verified: row.verified,
  status: row.status,
  photo: row.photo || '',
  reviews: [],
})

export const vendorToRow = vendor => ({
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
})

export const categoryFromRow = row => [row.id, row.label, row.icon, row.description]
