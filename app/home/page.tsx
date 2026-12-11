import { Home } from "@/components/screens/Home";
import { ME, NEXT_PLAN, OPEN_SPOTS } from "@/lib/fixtures";

export const metadata = { title: "Home" };

export default function Page() {
  return (
    <Home
      firstName={ME.firstName}
      initials={ME.initials}
      nextPlan={NEXT_PLAN}
      openSpots={OPEN_SPOTS}
      areaNote="Roma Norte · walking distance"
      submitAsk={async () => {
        "use server";
        return { kind: "ok", href: "/asks/demo" };
      }}
    />
  );
}
