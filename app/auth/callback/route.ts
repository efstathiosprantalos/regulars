import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/db/server";
import { safeNext } from "@/lib/safeNext";
import { NEXT_COOKIE } from "@/lib/askCookie";

/** OAuth (Google) return URL. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = safeNext(request.nextUrl.searchParams.get("next") ?? request.cookies.get(NEXT_COOKIE)?.value);
  if (code) {
    const sb = await supabaseServer();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) {
      const res = NextResponse.redirect(new URL(next, request.url));
      res.cookies.delete(NEXT_COOKIE);
      return res;
    }
  }
  return NextResponse.redirect(new URL("/login?error=google", request.url));
}
