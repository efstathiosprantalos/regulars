/** Timing and rate constants (spec section 9). All values in minutes unless noted. */
export const INVITE_TTL_MIN = 20;
export const REFILL_CUTOFF_MIN = 60;
export const REMINDER_BEFORE_MIN = 120;
export const CHECKIN_OPENS_MIN = 15;
export const FEEDBACK_AFTER_END_MIN = 30;
export const PLAN_COMPLETES_AFTER_END_MIN = 30;
export const MAX_UNSOLICITED_INVITES_PER_DAY = 3;
export const MAX_ASKS_PER_HOUR = 5;
export const MAX_REPORTS_PER_DAY = 10;
export const DEFAULT_ASK_WINDOW_MIN = 180;
export const VENUE_CACHE_DAYS = 30;
export const AGENT_MAX_STEPS = 8;
export const JOB_MAX_ATTEMPTS = 5;
export const RESEND_CODE_COOLDOWN_S = 60;

/** Travel range per mode, in meters, used for matching radius. */
export const TRAVEL_RADIUS_M = {
  walk: 1_200,
  ride: 5_000,
  city: 20_000,
} as const;

export type TravelMode = keyof typeof TRAVEL_RADIUS_M;
