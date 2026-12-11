import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/db/server";
import { initialsOf } from "@/components/Avatar";
import { publicEnv } from "@/lib/env.public";

export type Profile = {
  id: string;
  first_name: string;
  line: string;
  photo_path: string | null;
  home_label: string | null;
  travel_mode: "walk" | "ride" | "city";
  timezone: string;
  last_minute_ok: boolean;
  adult_attested_at: string | null;
  guidelines_accepted_at: string | null;
  phone_e164: string | null;
  custom_interest: string | null;
  onboarding_step: number;
  is_admin: boolean;
};

export type Viewer = { userId: string; email: string; profile: Profile; initials: string; photoUrl: string | null };

export function avatarUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return `${publicEnv.supabaseUrl}/storage/v1/object/public/avatars/${path}`;
}

export const ONBOARDING_ROUTES = ["/onboarding/interests", "/onboarding/where-when", "/onboarding/profile"] as const;

/** The signed-in user and their profile, once per request. Redirects to /login when signed out. */
export const getViewer = cache(async (): Promise<Viewer> => {
  const sb = await supabaseServer();
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) redirect("/login");
  const { data: profile } = await sb
    .from("profiles")
    .select("id, first_name, line, photo_path, home_label, travel_mode, timezone, last_minute_ok, adult_attested_at, guidelines_accepted_at, phone_e164, custom_interest, onboarding_step, is_admin")
    .eq("id", auth.user.id)
    .single<Profile>();
  if (!profile) redirect("/login");
  return {
    userId: auth.user.id,
    email: auth.user.email ?? "",
    profile,
    initials: initialsOf(profile.first_name) || (auth.user.email ?? "?").slice(0, 2).toUpperCase(),
    photoUrl: avatarUrl(profile.photo_path),
  };
});

/** Like getViewer, but also sends people who haven't finished onboarding to their next step. */
export async function getOnboardedViewer(): Promise<Viewer> {
  const v = await getViewer();
  if (v.profile.onboarding_step < 4) redirect(ONBOARDING_ROUTES[v.profile.onboarding_step - 1]);
  return v;
}
