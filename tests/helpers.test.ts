import { describe, expect, it } from "vitest";
import { safeNext } from "@/lib/safeNext";
import { haversineM, parsePoint, roundPoint, toWkt, travelCopy } from "@/lib/geo";
import { toE164 } from "@/lib/phone";

describe("safeNext", () => {
  it("keeps same-site paths", () => {
    expect(safeNext("/plans/abc?x=1")).toBe("/plans/abc?x=1");
  });
  it.each([null, undefined, "", "https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)"])(
    "falls back for %s",
    (v) => expect(safeNext(v)).toBe("/home"),
  );
});

describe("geo", () => {
  it("rounds home points to a ~500m grid", () => {
    const p = roundPoint({ lat: 19.41437, lng: -99.16218 });
    expect(p).toEqual({ lat: 19.415, lng: -99.16 });
    expect(haversineM(p, { lat: 19.41437, lng: -99.16218 })).toBeLessThan(400);
  });
  it("writes lng before lat in WKT", () => {
    expect(toWkt({ lat: 19.4, lng: -99.1 })).toBe("SRID=4326;POINT(-99.1 19.4)");
  });
  it("describes trips", () => {
    expect(travelCopy(400)).toBe("7 min walk");
    expect(travelCopy(5000)).toMatch(/min ride$/);
  });
  it("parses GeoJSON and EWKB points", () => {
    expect(parsePoint({ type: "Point", coordinates: [-99.1692, 19.4122] })).toEqual({ lat: 19.4122, lng: -99.1692 });
    const buf = Buffer.alloc(25);
    buf.writeUInt8(1, 0);
    buf.writeUInt32LE(0x20000001, 1);
    buf.writeUInt32LE(4326, 5);
    buf.writeDoubleLE(-99.1692, 9);
    buf.writeDoubleLE(19.4122, 17);
    expect(parsePoint(buf.toString("hex"))).toEqual({ lat: 19.4122, lng: -99.1692 });
    expect(parsePoint("nope")).toBeNull();
  });
});

describe("toE164", () => {
  it.each([
    ["55 1234 5678", "+525512345678"],
    ["+1 (415) 555-0100", "+14155550100"],
    ["0044 20 7946 0958", "+442079460958"],
    ["", null],
    ["12345", null],
  ])("%s → %s", (input, out) => expect(toE164(input)).toBe(out));
});
