import type { Metadata } from "next";
import { Landing } from "@/components/screens/Landing";

export const metadata: Metadata = { title: { absolute: "Up For · Find your people. Anytime, anywhere." } };

export default function Page() {
  return <Landing />;
}
