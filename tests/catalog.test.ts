import { describe, expect, it } from "vitest";
import { ACTIVITIES, CATEGORIES } from "@/lib/activities";
import { describeSlots } from "@/lib/slots";

describe("activity catalog", () => {
  it("has the 24 interests from the design, 4 per category", () => {
    expect(ACTIVITIES).toHaveLength(24);
    for (const c of CATEGORIES) expect(ACTIVITIES.filter((a) => a.category === c)).toHaveLength(4);
  });
  it("has sane group sizes and venue types", () => {
    for (const a of ACTIVITIES) {
      expect(a.minGroup).toBeGreaterThanOrEqual(2);
      expect(a.maxGroup).toBeGreaterThanOrEqual(a.minGroup);
      expect(a.venueTypes.length).toBeGreaterThan(0);
    }
  });
});

describe("describeSlots", () => {
  it("matches the profile design wording", () => {
    expect(describeSlots(["weekday_evening", "weekend_morning", "weekend_afternoon"])).toBe("Weekday evenings, weekend mornings and afternoons");
  });
});

describe("activity_tags migration", () => {
  it("matches lib/activities.ts (regenerate with pnpm tsx scripts/gen-activity-tags.ts)", async () => {
    const { readFileSync } = await import("node:fs");
    const { activityTagsSql } = await import("../scripts/gen-activity-tags");
    expect(readFileSync("supabase/migrations/20261210000004_activity_tags.sql", "utf8")).toBe(activityTagsSql());
  });
});
