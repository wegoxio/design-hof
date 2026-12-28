import { catalogEnabled, getStoreNavigation, sectionPath } from "@/services/catalog/bridge";
﻿import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/footer/site-footer";
import { getHeaderMerchandisingLinks } from "@/services/cataloguer/catalog";

import { WhatsAppFloatingButton } from "@/components/whatsapp-floating-button";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.design-hof.com"),
  title: "Design HOF",
  description: "Mobiliario y diseño de interiores.",
  openGraph: {
    type: "website",
    url: "https://www.design-hof.com/",
    siteName: "Design HOF",
    locale: "es_VE",
    title: "Design HOF",
    description: "Mobiliario y diseño de interiores.",
    images: [
      {
          url: "/og-logo",
          width: 272,
          height: 272,
          alt: "Design HOF",
      },
    ],
  },
  twitter: {
      card: "summary",
    title: "Design HOF",
    description: "Mobiliario y diseño de interiores.",
      images: ["/og-logo"],
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  let catalogLinks: {label:string;href:string}[] | undefined = catalogEnabled() ? [] : undefined;
  let merchandisingLinks = [] as Awaited<ReturnType<typeof getHeaderMerchandisingLinks>>;
  try {
    merchandisingLinks = await getHeaderMerchandisingLinks();
    if(catalogEnabled()) catalogLinks=(await getStoreNavigation()).map(e=>({label:e.name,href:sectionPath(e.slug)}));
  } catch (error) {

    console.error("Cataloguer unavailable while loading header categories", error);
  }
  return (
    <html
      lang="es"
      className={`${montserrat.className} h-full antialiased`}
    >
      <body className="m-0 flex min-h-full min-w-80 flex-col bg-[#f5f5f3] text-[#1d1d1b]">
        <Suspense fallback={<div className="h-[80px] border-b border-black/8 bg-white max-[930px]:h-[76px]" />}>
          <SiteHeader merchandisingLinks={merchandisingLinks} catalogLinks={catalogLinks} />
        </Suspense>
        <main className="flex-1">{children}</main>
        <WhatsAppFloatingButton />
        <SiteFooter merchandisingLinks={merchandisingLinks} />
      </body>
    </html>
  );
}

