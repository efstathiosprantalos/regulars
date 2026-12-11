"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseServer } from "@/lib/db/server";
import { requestOrigin } from "@/lib/origin";
import type { AuthResult } from "@/components/screens/SignUp";
import { ASK_COOKIE, NEXT_COOKIE } from "@/lib/askCookie";
import { safeNext } from "@/lib/safeNext";

const emailSchema = z.string().trim().toLowerCase().email().max(254);

async function rememberAsk(next: string) {
  (await cookies()).set(NEXT_COOKIE, safeNext(next), { httpOnly: true, sameSite: "lax", maxAge: 60 * 60, path: "/" });
  const ask = new URL(next, "http://x").searchParams.get("prompt");
  if (ask) (await cookies()).set(ASK_COOKIE, ask.slice(0, 280), { httpOnly: true, sameSite: "lax", maxAge: 60 * 60 * 24, path: "/" });
}

export async function sendSignInEmail(email: string, next: string): Promise<AuthResult> {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) return { ok: false, error: "That email doesn't look right. Check it and try again." };
  await rememberAsk(next);
  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithOtp({
    email: parsed.data,
    options: { shouldCreateUser: true, emailRedirectTo: `${await requestOrigin()}/auth/confirm` },
  });
  if (error) {
    if (error.status === 429) return { ok: false, error: "We just sent you an email. Wait a minute before asking for another." };
    return { ok: false, error: "We couldn't send the email. Check the address and try again." };
  }
  return { ok: true };
}

export async function verifySignInCode(email: string, code: string): Promise<AuthResult> {
  const parsedEmail = emailSchema.safeParse(email);
  if (!parsedEmail.success || !/^\d{6}$/.test(code)) return { ok: false, error: "Enter the 6-digit code from the email." };
  const sb = await supabaseServer();
  const { error } = await sb.auth.verifyOtp({ email: parsedEmail.data, token: code, type: "email" });
  if (error) return { ok: false, error: "That code didn't work. It may have expired. Ask for a new email and try again." };
  const jar = await cookies();
  const dest = safeNext(jar.get(NEXT_COOKIE)?.value);
  jar.delete(NEXT_COOKIE);
  return { ok: true, next: dest };
}

export async function startGoogleSignIn(next: string): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  await rememberAsk(next);
  const sb = await supabaseServer();
  const { data, error } = await sb.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${await requestOrigin()}/auth/callback`, skipBrowserRedirect: true },
  });
  if (error || !data.url) return { ok: false, error: "Google sign-in isn't available right now. Use your email instead." };
  return { ok: true, url: data.url };
}

export async function logout(): Promise<void> {
  const sb = await supabaseServer();
  await sb.auth.signOut();
  redirect("/");
}
