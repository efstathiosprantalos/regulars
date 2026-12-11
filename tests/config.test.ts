import { describe, expect, it } from "vitest";
import * as config from "@/lib/config";

describe("timing constants", () => {
  it("match the spec", () => {
    expect(config.INVITE_TTL_MIN).toBe(20);
    expect(config.REFILL_CUTOFF_MIN).toBe(60);
    expect(config.REMINDER_BEFORE_MIN).toBe(120);
    expect(config.CHECKIN_OPENS_MIN).toBe(15);
    expect(config.FEEDBACK_AFTER_END_MIN).toBe(30);
    expect(config.MAX_UNSOLICITED_INVITES_PER_DAY).toBe(3);
    expect(config.MAX_ASKS_PER_HOUR).toBe(5);
  });
});
