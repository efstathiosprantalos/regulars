import { cookies } from "next/headers";
import { Home } from "@/components/screens/Home";
import { getOnboardedViewer } from "@/lib/session";
import { ASK_COOKIE } from "@/lib/askCookie";
import { TRAVEL_LABEL } from "@/lib/slots";

export const metadata = { title: "Home" };

export default async function Page({ searchParams }: { searchParams: Promise<{ prompt?: string }> }) {
  const v = await getOnboardedViewer();
  const sp = await searchParams;
  // An ask typed on the landing page survives sign-in via ?prompt or a short-lived cookie.
  const initialPrompt = (sp.prompt ?? (await cookies()).get(ASK_COOKIE)?.value ?? "").slice(0, 280);
  const area = [v.profile.home_label, TRAVEL_LABEL[v.profile.travel_mode]].filter(Boolean).join(" · ");
  return (
    <Home
      firstName={v.profile.first_name || "there"}
      initials={v.initials}
      initialPrompt={initialPrompt}
      nextPlan={null}
      openSpots={[]}
      areaNote={area}
      submitAsk={async () => {
        "use server";
        // Real matching arrives in M3.
        return { kind: "error", message: "We're not taking asks just yet. Check back soon." };
      }}
    />
  );
}
