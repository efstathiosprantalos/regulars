import { redirect } from "next/navigation";
import { WhereWhen } from "@/components/screens/WhereWhen";

export const metadata = { title: "Where and when?" };

export default function Page() {
  return (
    <WhereWhen
      initial={{ area: "Roma Norte, Mexico City", travelMode: "walk", slots: ["weekday_evening", "weekend_morning", "weekend_afternoon"], lastMinute: true }}
      backHref="/onboarding/interests"
      save={async () => {
        "use server";
        redirect("/onboarding/profile");
      }}
    />
  );
}
