/** Maps RPC error codes to user-facing copy (spec 10: say what happened and what to do next). */
const COPY: Record<string, string> = {
  not_signed_in: "Your session ended. Sign in again to keep going.",
  not_found: "We couldn't find that plan. It may have been cancelled.",
  invite_closed: "This invite has closed. Ask again and we'll find you a new plan.",
  plan_closed: "This plan is no longer open.",
  plan_full: "This plan just filled up. Ask again and we'll find you another one.",
  overlap: "You're already in a plan at that time. Leave that one first if you'd rather do this.",
  too_early: "Check-in opens 15 minutes before the start.",
  not_going: "You're not on the list for this plan any more.",
  bad_minutes: "Pick 5 or 15 minutes.",
  bad_time: "That time isn't available any more. Pick another one.",
  already_sent: "You've already told us how it went. Thanks!",
  rate_limited: "You've sent a lot of these today. Try again tomorrow, or email us if it's urgent.",
  bad_subject: "You can only report people you've been in a plan with.",
};

export const GENERIC_ERROR = "Something went wrong on our side. Try again in a moment.";

export function friendlyError(err: unknown): string {
  const msg = typeof err === "object" && err && "message" in err ? String((err as { message: unknown }).message) : String(err ?? "");
  for (const [code, copy] of Object.entries(COPY)) if (msg.includes(code)) return copy;
  return GENERIC_ERROR;
}
