"use client";

import { directionsUrls, preferAppleMaps } from "@/lib/maps";

/** Opens Apple Maps on Apple devices and Google Maps elsewhere, with the venue as destination. */
export function DirectionsButton({
  venue,
  style,
}: {
  venue: { lat: number | null; lng: number | null; name: string; placeId?: string | null };
  style: React.CSSProperties;
}) {
  function go() {
    if (venue.lat === null || venue.lng === null) return;
    const urls = directionsUrls({ lat: venue.lat, lng: venue.lng, name: venue.name, placeId: venue.placeId });
    window.open(preferAppleMaps(navigator.userAgent) ? urls.apple : urls.google, "_blank", "noopener");
  }
  return (
    <button type="button" onClick={go} style={style} disabled={venue.lat === null}>
      Directions
    </button>
  );
}
