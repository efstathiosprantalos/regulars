import type { Metadata } from "next";
import { Landing } from "@/components/screens/Landing";

export const metadata: Metadata = {
  title: { absolute: "Up For · Find your people. Anytime, anywhere." },
  alternates: { canonical: "/", languages: { en: "/", es: "/es" } },
};

export default function Page() {
  return <Landing lang="en" />;
}
