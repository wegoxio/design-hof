import type { Metadata } from "next";
import { SmartModullScreen } from "@/screens/smart-modull/smart-modull-screen";

export const metadata: Metadata = {
  title: "Smart Modull Group | Design HOF",
  description: "Soluciones integrales para el espacio. Conoce Smart Modull Group, nuestras marcas, proyectos y tiendas.",
  alternates: { languages: { en: "/smart-modull", es: "/smart-modull-es" } },
};

export default function SmartModullSpanishPage() {
  return <SmartModullScreen language="es" />;
}
