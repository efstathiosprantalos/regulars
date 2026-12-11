import { redirect } from "next/navigation";
import { SignUp } from "@/components/screens/SignUp";

export const metadata = { title: "Log in" };

export default function Page() {
  return (
    <SignUp
      initialMode="login"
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
