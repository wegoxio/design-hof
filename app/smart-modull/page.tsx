import type { Metadata } from "next";
import { SmartModullScreen } from "@/screens/smart-modull/smart-modull-screen";

export const metadata: Metadata = {
  title: "Smart Modull Group | Design HOF",
  description: "Comprehensive integral space solutions. Discover Smart Modull Group, our brands, projects and stores.",
  alternates: { languages: { en: "/smart-modull", es: "/smart-modull-es" } },
};

export default function SmartModullPage() {
  return <SmartModullScreen language="en" />;
}
