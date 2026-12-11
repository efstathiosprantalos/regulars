import "server-only";
import { env } from "@/lib/env";
import type { LatLng } from "@/lib/geo";

export type Area = { label: string; point: LatLng };

/** Known launch-area neighborhoods, used when no Google key is configured (local dev, demo). */
const CDMX: Record<string, Area> = {
  "roma norte": { label: "Roma Norte", point: { lat: 19.4194, lng: -99.1617 } },
  "roma sur": { label: "Roma Sur", point: { lat: 19.4072, lng: -99.1597 } },
  condesa: { label: "Condesa", point: { lat: 19.4116, lng: -99.1736 } },
  "hipódromo condesa": { label: "Hipódromo Condesa", point: { lat: 19.4089, lng: -99.1689 } },
  juárez: { label: "Juárez", point: { lat: 19.4269, lng: -99.1578 } },
  narvarte: { label: "Narvarte", point: { lat: 19.3933, lng: -99.1556 } },
  "del valle": { label: "Del Valle", point: { lat: 19.3846, lng: -99.1665 } },
  polanco: { label: "Polanco", point: { lat: 19.4333, lng: -99.1958 } },
  coyoacán: { label: "Coyoacán", point: { lat: 19.3497, lng: -99.1617 } },
  centro: { label: "Centro", point: { lat: 19.4326, lng: -99.1332 } },
  "mexico city": { label: "Mexico City", point: { lat: 19.4326, lng: -99.1332 } },
};

const strip = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function fallbackLookup(text: string): Area | null {
  const t = strip(text);
  for (const [k, v] of Object.entries(CDMX)) if (t.includes(strip(k))) return v;
  return null;
}

function nearestFallback(p: LatLng): Area {
  let best = CDMX["mexico city"];
  let bestD = Infinity;
  for (const a of Object.values(CDMX)) {
    const d = (a.point.lat - p.lat) ** 2 + (a.point.lng - p.lng) ** 2;
    if (d < bestD) {
      bestD = d;
      best = a;
    }
  }
  return { label: best.label, point: p };
}

type GeoResult = { address_components: { long_name: string; types: string[] }[]; geometry: { location: LatLng } };

function labelFrom(r: GeoResult): string {
  const pick = (...types: string[]) => r.address_components.find((c) => types.some((t) => c.types.includes(t)))?.long_name;
  return pick("neighborhood", "sublocality_level_1", "sublocality") ?? pick("locality") ?? "Your area";
}

async function geocode(params: Record<string, string>): Promise<GeoResult | null> {
  const key = env().GOOGLE_PLACES_API_KEY;
  if (!key) return null;
  const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("key", key);
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return null;
  const json = (await res.json()) as { status: string; results: GeoResult[] };
  return json.status === "OK" ? json.results[0] ?? null : null;
}

/** "Roma Norte, Mexico City" → label + point. */
export async function lookupArea(text: string): Promise<Area | null> {
  const r = await geocode({ address: text, region: "mx" });
  if (r) return { label: labelFrom(r), point: r.geometry.location };
  return fallbackLookup(text);
}

/** Browser coordinates → neighborhood label. */
export async function reverseArea(p: LatLng): Promise<Area> {
  const r = await geocode({ latlng: `${p.lat},${p.lng}`, result_type: "neighborhood|sublocality|locality" });
  if (r) return { label: labelFrom(r), point: p };
  return nearestFallback(p);
}
