export const STUDIO_GOOGLE_MAPS_URL = 'https://maps.app.goo.gl/e2NzWnPD9T3Q4iDZ8?g_st=iw';

export function getGoogleMapsLocationUrl(locationQuery?: string): string {
  if (!locationQuery || !locationQuery.trim()) {
    return STUDIO_GOOGLE_MAPS_URL;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    locationQuery.trim()
  )}`;
}
