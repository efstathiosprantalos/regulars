import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/db/server";
import { safeNext } from "@/lib/safeNext";
import { NEXT_COOKIE } from "@/lib/askCookie";

/** Magic link target from the sign-in email (token_hash flow, works across devices). */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = (searchParams.get("type") ?? "email") as EmailOtpType;
  const next = safeNext(searchParams.get("next") ?? request.cookies.get(NEXT_COOKIE)?.value);
  if (tokenHash) {
    const sb = await supabaseServer();
    const { error } = await sb.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error) {
      const res = NextResponse.redirect(new URL(next, request.url));
      res.cookies.delete(NEXT_COOKIE);
      return res;
    }
  }
  return NextResponse.redirect(new URL("/login?error=link", request.url));
}
