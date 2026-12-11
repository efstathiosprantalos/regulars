import { redirect } from "next/navigation";
import { SignUp } from "@/components/screens/SignUp";

export const metadata = { title: "Sign up" };

export default function Page() {
  return (
    <SignUp
      initialMode="signup"
      next="/onboarding/interests"
      sendEmail={async () => {
        "use server";
        return { ok: true };
      }}
      verifyCode={async () => {
        "use server";
        return { ok: true, next: "/onboarding/interests" };
      }}
      startGoogle={async () => {
        "use server";
        redirect("/onboarding/interests");
      }}
    />
  );
}
