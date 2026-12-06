export function matchesLocality(vendor, query) {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery || normalizedQuery === 'all') return true

  return (vendor.locality || '').trim().toLowerCase() === normalizedQuery
}
