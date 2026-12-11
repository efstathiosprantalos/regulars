/** Map helpers shared by server and client. No secrets here: only the referrer-restricted browser key. */

const STYLE = [
  "feature:landscape|color:0xE7DCC4",
  "feature:poi.park|color:0x6E8B3D",
  "feature:water|color:0x8DB8CC",
  "feature:road|color:0xFBF8F1",
  "feature:road|element:labels|visibility:off",
  "feature:poi.business|visibility:off",
  "feature:transit|visibility:simplified",
  "element:labels.text.fill|color:0x1A2A1F",
];

/** Google Static Maps URL in the palette with a sun pin on the venue. */
export function staticMapUrl(opts: { lat: number; lng: number; width: number; height: number; key: string; zoom?: number }) {
  const p = new URLSearchParams();
  p.set("center", `${opts.lat},${opts.lng}`);
  p.set("zoom", String(opts.zoom ?? 15));
  p.set("size", `${Math.min(640, opts.width)}x${Math.min(640, opts.height)}`);
  p.set("scale", "2");
  p.set("markers", `color:0xE8B04B|${opts.lat},${opts.lng}`);
  p.set("key", opts.key);
  const styles = STYLE.map((s) => `style=${encodeURIComponent(s)}`).join("&");
  return `https://maps.googleapis.com/maps/api/staticmap?${p.toString()}&${styles}`;
}

/** Deep links for Directions. Apple Maps on Apple devices, Google Maps elsewhere. */
export function directionsUrls(v: { lat: number; lng: number; name: string; placeId?: string | null }) {
  const google = new URL("https://www.google.com/maps/dir/");
  google.searchParams.set("api", "1");
  google.searchParams.set("destination", `${v.lat},${v.lng}`);
  if (v.placeId) google.searchParams.set("destination_place_id", v.placeId);
  const apple = new URL("https://maps.apple.com/");
  apple.searchParams.set("daddr", `${v.lat},${v.lng}`);
  apple.searchParams.set("q", v.name);
  return { google: google.toString(), apple: apple.toString() };
}

export function preferAppleMaps(userAgent: string) {
  return /iPhone|iPad|iPod|Macintosh/.test(userAgent) && !/Android/.test(userAgent);
}
