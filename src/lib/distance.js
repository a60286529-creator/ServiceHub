export function distanceBetween(latitudeA, longitudeA, latitudeB, longitudeB) {
  const coordinates = [latitudeA, longitudeA, latitudeB, longitudeB]
  if (!coordinates.every(Number.isFinite)) return null
  if (latitudeA < -90 || latitudeA > 90 || latitudeB < -90 || latitudeB > 90) return null
  if (longitudeA < -180 || longitudeA > 180 || longitudeB < -180 || longitudeB > 180) return null

  const radians = degrees => degrees * Math.PI / 180
  const latitudeDelta = radians(latitudeB - latitudeA)
  const longitudeDelta = radians(longitudeB - longitudeA)
  const haversine = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(radians(latitudeA)) * Math.cos(radians(latitudeB))
    * Math.sin(longitudeDelta / 2) ** 2

  return 6371 * 2 * Math.asin(Math.sqrt(Math.min(1, haversine)))
}

export function sortByDistance(vendors) {
  return [...vendors].sort((a, b) => {
    const distanceA = Number.isFinite(a.distanceKm) ? a.distanceKm : Infinity
    const distanceB = Number.isFinite(b.distanceKm) ? b.distanceKm : Infinity
    if (distanceA === distanceB) return 0
    return distanceA < distanceB ? -1 : 1
  })
}
