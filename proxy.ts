import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const PUBLIC = [/^\/$/, /^\/es$/, /^\/(signup|login)$/, /^\/auth\//, /^\/share\//, /^\/(terms|privacy|guidelines)$/, /^\/api\//];
const ONBOARDING = ["/onboarding/interests", "/onboarding/where-when", "/onboarding/profile"];

/**
 * Refreshes the Supabase session cookie, sends signed-out people to /login and people who haven't
 * finished onboarding to their next step (spec 5). Pages re-check on the server; this is the fast path.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });

  const path = request.nextUrl.pathname;
  // If Supabase fell back to the Site URL for a magic link, hand it to the confirm route.
  if (path === "/" && request.nextUrl.searchParams.has("token_hash")) {
    const to = new URL("/auth/confirm", request.url);
    to.search = request.nextUrl.search;
    return NextResponse.redirect(to);
  }

  const { data } = await supabase.auth.getUser();
  const isPublic = PUBLIC.some((re) => re.test(path));

  const redirectTo = (to: string) => {
    const r = NextResponse.redirect(new URL(to, request.url));
    for (const c of response.cookies.getAll()) r.cookies.set(c);
    return r;
  };

  if (!data.user) {
    if (isPublic) return response;
    const next = encodeURIComponent(path + request.nextUrl.search);
    return redirectTo(`/login?next=${next}`);
  }

  if (path === "/signup" || path === "/login") return redirectTo("/home");
  if (isPublic) return response;

  const { data: profile } = await supabase.from("profiles").select("onboarding_step, is_admin").eq("id", data.user.id).single();
  const step = profile?.onboarding_step ?? 1;
  const editing = request.nextUrl.searchParams.get("edit") === "1";

  if (step < 4) {
    const allowed = ONBOARDING.slice(0, step);
    if (!allowed.includes(path)) return redirectTo(ONBOARDING[step - 1]);
  } else if (path.startsWith("/onboarding/") && !editing) {
    return redirectTo("/home");
  }
  if (path.startsWith("/admin") && !profile?.is_admin) return redirectTo("/home");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|apple-icon|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|svg|webp|ico)$).*)"],
};
