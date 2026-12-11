import { describe, expect, it } from "vitest";
import { buildProgress } from "@/lib/askProgress";
import { ASK_EVENTS } from "@/lib/fixtures";

describe("buildProgress", () => {
  it("starts with step 1 active", () => {
    const p = buildProgress([]);
    expect(p.steps.map((s) => s.state)).toEqual(["active", "todo", "todo", "todo"]);
    expect(p.outcome).toBe("working");
  });
  it("matches the design mid-way state with exact copy", () => {
    const p = buildProgress(ASK_EVENTS);
    expect(p.steps[0].title).toBe("Found 9 people nearby who are up for it");
    expect(p.steps[1].title).toBe("7:30 pm works for 7 of them");
    expect(p.steps[2]).toMatchObject({ title: "Picking the best spot", state: "active" });
    expect(p.steps[3]).toMatchObject({ title: "Your plan, ready to say yes to", state: "todo" });
  });
  it("links to the invite when ready", () => {
    const p = buildProgress([...ASK_EVENTS, { id: "x", kind: "ready", payload: { invite_id: "abc" }, created_at: "" }]);
    expect(p.outcome).toBe("ready");
    expect(p.inviteHref).toBe("/invites/abc");
    expect(p.steps.every((s) => s.state === "done")).toBe(true);
  });
  it("reports no match", () => {
    expect(buildProgress([{ id: "x", kind: "no_match", payload: { suggestions: ["Coffee tomorrow"] }, created_at: "" }])).toMatchObject({
      outcome: "no_match",
      suggestions: ["Coffee tomorrow"],
    });
  });
});
