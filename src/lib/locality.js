export function matchesLocality(vendor, query) {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery || normalizedQuery === 'all') return true

  return `${vendor.locality || ''} ${vendor.address || ''}`
    .toLowerCase()
    .includes(normalizedQuery)
}
