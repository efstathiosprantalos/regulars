/** Location helpers. Home points are stored rounded to about 500m (spec 8, location privacy). */
export type LatLng = { lat: number; lng: number };

const STEP = 0.005; // ~550m of latitude, ~520m of longitude at Mexico City

export function roundPoint(p: LatLng): LatLng {
  const r = (v: number) => Math.round(v / STEP) * STEP;
  return { lat: Number(r(p.lat).toFixed(4)), lng: Number(r(p.lng).toFixed(4)) };
}

/** WKT for PostGIS geography columns. */
export function toWkt(p: LatLng) {
  return `SRID=4326;POINT(${p.lng} ${p.lat})`;
}

export function haversineM(a: LatLng, b: LatLng) {
  const R = 6_371_000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Rough trip time copy from straight-line distance ("6 min walk", "20 min ride"). */
export function travelCopy(meters: number): string {
  const walkMin = Math.max(1, Math.round((meters * 1.3) / 80)); // 1.3 detour factor, 80 m/min
  if (walkMin <= 25) return `${walkMin} min walk`;
  const rideMin = Math.max(5, Math.round((meters * 1.4) / 350) + 5);
  return `${rideMin} min ride`;
}

/** Parse PostGIS geography returned by PostgREST (GeoJSON or EWKB hex). */
export function parsePoint(v: unknown): LatLng | null {
  if (!v) return null;
  if (typeof v === "object" && v && "coordinates" in v) {
    const [lng, lat] = (v as { coordinates: [number, number] }).coordinates;
    return { lat, lng };
  }
  if (typeof v === "string" && /^[0-9a-f]+$/i.test(v) && v.length >= 50) {
    const buf = Buffer.from(v, "hex");
    const le = buf[0] === 1;
    const type = le ? buf.readUInt32LE(1) : buf.readUInt32BE(1);
    const hasSrid = (type & 0x20000000) !== 0;
    const off = 5 + (hasSrid ? 4 : 0);
    const x = le ? buf.readDoubleLE(off) : buf.readDoubleBE(off);
    const y = le ? buf.readDoubleLE(off + 8) : buf.readDoubleBE(off + 8);
    return { lat: y, lng: x };
  }
  return null;
}
