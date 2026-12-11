import { MyPlans } from "@/components/screens/MyPlans";
import { ME, PAST, UPCOMING } from "@/lib/fixtures";

export const metadata = { title: "My plans" };

export default function Page() {
  return <MyPlans initials={ME.initials} upcoming={UPCOMING} past={PAST} />;
}
