export function matchesLocality(vendor, query) {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery || normalizedQuery === 'all') return true

  return (vendor.locality || '').trim().toLowerCase() === normalizedQuery
}

export function prioritizeLocality(vendors, query) {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery || normalizedQuery === 'all') return vendors

  return [...vendors].sort((a, b) =>
    Number(matchesLocality(b, normalizedQuery)) - Number(matchesLocality(a, normalizedQuery)),
  )
}
