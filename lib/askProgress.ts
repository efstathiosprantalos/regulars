/** Turns ask_events into the four matching steps (spec 7.6). Shared by server render and realtime updates. */

export type AskEvent = { id: string; kind: string; payload: Record<string, unknown>; created_at: string };

export type StepState = "done" | "active" | "todo";
export type Step = { title: string; sub: string; state: StepState };

export type AskProgress = {
  steps: Step[];
  outcome: "working" | "ready" | "no_match" | "cancelled" | "unsafe" | "clarify";
  inviteHref: string | null;
  candidates: number;
  message: string | null;
  suggestions: string[];
};

const str = (v: unknown, d = "") => (typeof v === "string" ? v : typeof v === "number" ? String(v) : d);
const num = (v: unknown, d = 0) => (typeof v === "number" ? v : d);

export function buildProgress(events: AskEvent[]): AskProgress {
  const by = (k: string) => [...events].reverse().find((e) => e.kind === k);
  const found = by("found");
  const time = by("time");
  const venue = by("venue");
  const ready = by("ready");
  const noMatch = by("no_match");
  const cancelled = by("cancelled");
  const unsafe = by("rejected");
  const clarify = by("clarify");

  const n = num(found?.payload.n);
  const steps: Step[] = [
    {
      title: found ? `Found ${n} ${n === 1 ? "person" : "people"} nearby who ${n === 1 ? "is" : "are"} up for it` : "Finding people nearby who are up for it",
      sub: found ? str(found.payload.sub) : "Checking who's around and free",
      state: found ? "done" : "active",
    },
    {
      title: time ? `${str(time.payload.time)} works for ${num(time.payload.n)} of them` : "Finding a time that works",
      sub: time ? str(time.payload.sub) : "Comparing when everyone is free",
      state: time ? "done" : found ? "active" : "todo",
    },
    {
      title: "Picking the best spot",
      sub: venue ? str(venue.payload.sub) : "Somewhere public and easy to get to",
      state: ready ? "done" : time ? "active" : "todo",
    },
    {
      title: "Your plan, ready to say yes to",
      sub: "Nothing is booked until you do",
      state: ready ? "done" : "todo",
    },
  ];

  let outcome: AskProgress["outcome"] = "working";
  if (cancelled) outcome = "cancelled";
  else if (unsafe) outcome = "unsafe";
  else if (ready) outcome = "ready";
  else if (noMatch) outcome = "no_match";
  else if (clarify) outcome = "clarify";

  return {
    steps,
    outcome,
    inviteHref: ready ? `/invites/${str(ready.payload.invite_id)}` : null,
    candidates: n,
    message: str(noMatch?.payload.message ?? unsafe?.payload.message, "") || null,
    suggestions: Array.isArray(noMatch?.payload.suggestions) ? (noMatch!.payload.suggestions as string[]) : [],
  };
}
