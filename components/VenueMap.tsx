/* eslint-disable @next/next/no-img-element */
import { staticMapUrl } from "@/lib/maps";
import { publicEnv } from "@/lib/env.public";
import { VenueMapArt } from "./MapArt";

export type VenueMapProps = { lat: number | null; lng: number | null; name: string };

/** Venue map: a palette-styled Google static map when a browser key is set, otherwise the design's illustration. */
export function VenueMap({ lat, lng, name, variant }: VenueMapProps & { variant: "proposal" | "details" }) {
  const key = publicEnv.mapsBrowserKey;
  if (!key || lat === null || lng === null) return <VenueMapArt variant={variant} />;
  const h = variant === "proposal" ? 180 : 200;
  return (
    <div style={{ marginTop: variant === "proposal" ? 8 : undefined, position: "relative", height: h, borderRadius: 20, background: "#E7DCC4", overflow: "hidden" }}>
      <img
        src={staticMapUrl({ lat, lng, width: 640, height: h, key })}
        alt={`Map showing ${name}`}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        loading="lazy"
      />
    </div>
  );
}
