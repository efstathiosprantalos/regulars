import { redirect } from "next/navigation";
import { Interests } from "@/components/screens/Interests";
import { INTERESTS } from "@/lib/fixtures";

export const metadata = { title: "What are you up for?" };

export default function Page() {
  return (
    <Interests
      initialSelected={INTERESTS}
      initialCustom=""
      backHref="/signup"
      save={async () => {
        "use server";
        redirect("/onboarding/where-when");
      }}
    />
  );
}
