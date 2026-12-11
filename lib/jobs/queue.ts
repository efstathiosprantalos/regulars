import "server-only";
import { after } from "next/server";
import { supabaseAdmin } from "@/lib/db/admin";
import { env } from "@/lib/env";
import { requestOrigin } from "@/lib/origin";

export type JobType =
  | "intake_ask"
  | "match_ask"
  | "invite_accepted"
  | "invite_declined"
  | "invite_expired"
  | "member_left"
  | "plan_confirmed"
  | "plan_reminder"
  | "plan_checkin_open"
  | "plan_live"
  | "plan_complete"
  | "feedback_prompt"
  | "ask_expire"
  | "moderate_text"
  | "report_created"
  | "shoutouts_sent"
  | "send_email"
  | "demo_auto_accept";

/** Queue a job (spec 7.5) and nudge the worker right after the response is sent. */
export async function enqueueJob(type: JobType, payload: Record<string, unknown>, opts: { runAt?: Date; dedupeKey?: string } = {}) {
  const { error } = await supabaseAdmin()
    .from("jobs")
    .upsert(
      { type, payload, run_at: (opts.runAt ?? new Date()).toISOString(), dedupe_key: opts.dedupeKey ?? null },
      { onConflict: "dedupe_key", ignoreDuplicates: true },
    );
  if (error) throw error;
  if (!opts.runAt || opts.runAt.getTime() <= Date.now()) await kickWorker();
}

/** Calls /api/jobs/run after the current response. Safe to call often: the worker claims with SKIP LOCKED. */
export async function kickWorker() {
  const secret = env().CRON_SECRET;
  if (!secret) return;
  let origin: string;
  try {
    origin = await requestOrigin();
  } catch {
    origin = env().NEXT_PUBLIC_APP_URL;
  }
  try {
    after(async () => {
      await fetch(`${origin}/api/jobs/run`, { method: "POST", headers: { authorization: `Bearer ${secret}` } }).catch(() => {});
    });
  } catch {
    // Outside a request (e.g. inside the worker itself): the worker loop picks it up.
  }
}
