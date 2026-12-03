// Google Places v1 uses location; the legacy endpoint uses result.geometry.
export function normalizePlaceDetails(payload) {
  const legacy = payload?.result?.geometry?.location;
  const lat = payload?.location?.latitude ?? legacy?.lat;
  const lng = payload?.location?.longitude ?? legacy?.lng;
  if (
    lat === null ||
    lng === null ||
    lat === undefined ||
    lng === undefined ||
    !Number.isFinite(Number(lat)) ||
    !Number.isFinite(Number(lng)) ||
    Math.abs(Number(lat)) > 90 ||
    Math.abs(Number(lng)) > 180
  )
    return null;
  return {
    ...payload,
    location: { latitude: Number(lat), longitude: Number(lng) },
  };
}
