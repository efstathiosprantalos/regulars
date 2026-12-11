"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/db/admin";
import { getViewer } from "@/lib/session";
import { ACTIVITIES } from "@/lib/activities";
import { SLOT_IDS } from "@/lib/slots";
import { lookupArea, reverseArea } from "@/lib/places/geocode";
import { roundPoint, toWkt } from "@/lib/geo";
import { toE164 } from "@/lib/phone";
import { enqueueJob } from "@/lib/jobs/queue";
import { GENERIC_ERROR } from "@/lib/errors";
import type { SaveResult } from "@/components/screens/Interests";
import type { WhereWhenInput } from "@/components/screens/WhereWhen";
import type { ProfileSetupInput } from "@/components/screens/ProfileSetup";

const SLUGS = new Set(ACTIVITIES.map((a) => a.slug));

const interestsSchema = z.object({
  tags: z.array(z.string()).max(24).transform((t) => [...new Set(t)].filter((s) => SLUGS.has(s))),
  custom: z.string().trim().max(60),
});

export async function saveInterests(input: { tags: string[]; custom: string }, editing: boolean): Promise<SaveResult> {
  const v = await getViewer();
  const parsed = interestsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Something in that list didn't look right. Try again." };
  if (parsed.data.tags.length === 0 && !parsed.data.custom) return { ok: false, error: "Pick at least one thing you're up for." };

  const db = supabaseAdmin();
  const { error: delErr } = await db.from("profile_interests").delete().eq("profile_id", v.userId);
  const { error: insErr } = parsed.data.tags.length
    ? await db.from("profile_interests").insert(parsed.data.tags.map((tag_slug) => ({ profile_id: v.userId, tag_slug })))
    : { error: null };
  const { error: upErr } = await db
    .from("profiles")
    .update({ custom_interest: parsed.data.custom || null, onboarding_step: Math.max(v.profile.onboarding_step, 2) })
    .eq("id", v.userId);
  if (delErr || insErr || upErr) return { ok: false, error: GENERIC_ERROR };
  if (parsed.data.custom) await enqueueJob("moderate_text", { kind: "custom_interest", profile_id: v.userId });

  revalidatePath("/profile");
  redirect(editing ? "/profile" : "/onboarding/where-when");
}

const whereSchema = z.object({
  area: z.string().trim().max(120),
  coords: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).nullable(),
  travelMode: z.enum(["walk", "ride", "city"]),
  slots: z.array(z.enum(SLOT_IDS)).max(6),
  lastMinute: z.boolean(),
  timezone: z.string().max(64),
});

function validTimezone(tz: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export async function saveWhereWhen(input: WhereWhenInput, editing: boolean): Promise<SaveResult> {
  const v = await getViewer();
  const parsed = whereSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Something didn't look right. Check your area and try again." };
  const d = parsed.data;

  const area = d.coords ? await reverseArea(d.coords) : d.area ? await lookupArea(d.area) : null;
  if (!area) return { ok: false, error: "We couldn't find that area. Try a neighborhood and city, like “Roma Norte, Mexico City”." };

  const db = supabaseAdmin();
  const { error: upErr } = await db
    .from("profiles")
    .update({
      home_label: area.label,
      home_point: toWkt(roundPoint(area.point)),
      travel_mode: d.travelMode,
      last_minute_ok: d.lastMinute,
      timezone: validTimezone(d.timezone) ? d.timezone : v.profile.timezone,
      onboarding_step: Math.max(v.profile.onboarding_step, 3),
    })
    .eq("id", v.userId);
  const { error: delErr } = await db.from("availability_slots").delete().eq("profile_id", v.userId);
  const { error: insErr } = d.slots.length
    ? await db.from("availability_slots").insert([...new Set(d.slots)].map((slot) => ({ profile_id: v.userId, slot })))
    : { error: null };
  // Keep the "Last-minute plans" notification setting in step with the onboarding switch.
  await db.from("notification_prefs").update({ last_minute: d.lastMinute }).eq("profile_id", v.userId);
  if (upErr || delErr || insErr) return { ok: false, error: GENERIC_ERROR };

  revalidatePath("/profile");
  redirect(editing ? "/profile" : "/onboarding/profile");
}

const profileSchema = z.object({
  firstName: z.string().trim().min(1).max(40),
  line: z.string().trim().max(80),
  phone: z.string().trim().max(32),
  adult: z.boolean(),
  guidelines: z.boolean(),
  photoPath: z.string().max(200).nullable(),
});

export async function saveProfile(input: ProfileSetupInput, editing: boolean): Promise<SaveResult> {
  const v = await getViewer();
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Add your first name (up to 40 letters) and a short line." };
  const d = parsed.data;
  const alreadyAttested = !!v.profile.adult_attested_at && !!v.profile.guidelines_accepted_at;
  if (!alreadyAttested && (!d.adult || !d.guidelines)) {
    return { ok: false, error: "Please confirm you're 18 or older and that you'll follow the guidelines." };
  }
  const phone = d.phone ? toE164(d.phone) : null;
  if (d.phone && !phone) return { ok: false, error: "That phone number doesn't look right. Include your country code, like +52 55 1234 5678." };
  if (d.photoPath && !d.photoPath.startsWith(`${v.userId}/`)) return { ok: false, error: "That photo didn't upload properly. Try again." };

  const now = new Date().toISOString();
  const { error } = await supabaseAdmin()
    .from("profiles")
    .update({
      first_name: d.firstName,
      line: d.line,
      phone_e164: phone,
      photo_path: d.photoPath,
      adult_attested_at: v.profile.adult_attested_at ?? now,
      guidelines_accepted_at: v.profile.guidelines_accepted_at ?? now,
      onboarding_step: 4,
    })
    .eq("id", v.userId);
  if (error) return { ok: false, error: GENERIC_ERROR };
  if (d.line && d.line !== v.profile.line) await enqueueJob("moderate_text", { kind: "profile_line", profile_id: v.userId });

  revalidatePath("/", "layout");
  redirect(editing ? "/profile" : "/home");
}
