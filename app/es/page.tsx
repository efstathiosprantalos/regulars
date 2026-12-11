import type { Metadata } from "next";
import { Landing } from "@/components/screens/Landing";

export const metadata: Metadata = {
  title: { absolute: "Up For · Encuentra a tu gente. Cuando sea, donde sea." },
  description: "Di qué se te antoja hacer. Encontramos gente cerca que se apunta, elegimos el lugar y lo organizamos.",
  alternates: { canonical: "/es", languages: { en: "/", es: "/es" } },
};

export default function Page() {
  return <Landing lang="es" />;
}
