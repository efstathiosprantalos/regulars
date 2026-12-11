import { SignUp } from "@/components/screens/SignUp";
import { safeNext } from "@/lib/safeNext";
import { sendSignInEmail, startGoogleSignIn, verifySignInCode } from "@/lib/actions/auth";

export const metadata = { title: "Sign up" };

const ERRORS: Record<string, string> = {
  link: "That sign-in link has expired or was already used. Enter your email to get a new one.",
  google: "Google sign-in didn't finish. Try again, or use your email.",
};

export default async function Page({ searchParams }: { searchParams: Promise<{ ask?: string; next?: string; error?: string }> }) {
  const sp = await searchParams;
  const next = sp.ask ? `/home?prompt=${encodeURIComponent(sp.ask.slice(0, 280))}` : safeNext(sp.next);
  return (
    <SignUp
      initialMode="signup"
      next={next}
      sendEmail={sendSignInEmail}
      verifyCode={verifySignInCode}
      startGoogle={startGoogleSignIn}
      initialError={sp.error ? ERRORS[sp.error] : undefined}
    />
  );
}
