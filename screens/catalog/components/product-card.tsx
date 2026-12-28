import Image from "next/image";
import { CatalogImage } from "@/components/catalog-image";
import Link from "next/link";
import { productWhatsAppUrl } from "@/services/whatsapp";
import { formatUsd } from "@/services/money";
import type { CatalogProduct, CatalogVariant } from "../types/catalog";

export function ProductCard({ product, variant = "general", returnTo }: { product: CatalogProduct; variant?: CatalogVariant; returnTo?: string }) {
  const status = product.tags.includes("new")
    ? { label: "New In", className: "bg-[#111] text-white" }
    : product.tags.includes("special")
      ? { label: "Special Prices", className: "bg-[#474A51] text-white" }
      : null;
  const isH1 = variant === "h1" || product.tags.includes("h1");
  let detailPath = `/mobiliario/${product.slug}${variant === "h1" ? "?catalogo=h1" : variant === "merchandising" ? "?catalogo=merchandising" : variant === "collection" ? "?catalogo=collection" : ""}`;
  if(returnTo) detailPath += (detailPath.includes("?")?"&":"?")+"returnTo="+encodeURIComponent(returnTo);
  const whatsappUrl = productWhatsAppUrl(product.name, detailPath);

  return (
    <article className="group min-w-0 opacity-100 transition-[opacity,transform] duration-700 starting:translate-y-6 starting:opacity-0">
      <Link href={detailPath} className="block text-inherit no-underline">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#f5f5f2] shadow-[0_0_0_rgba(0,0,0,0)] transition-[background-color,box-shadow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-[#efefeb] group-hover:shadow-[0_20px_55px_rgba(0,0,0,0.06)]">
          <CatalogImage unoptimized className={`${product.imageDisplayMode === "cover" ? "object-cover" : "object-contain p-[5%]"} transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.015]`} src={product.imageUrl} alt={product.name} fill sizes="(max-width: 450px) 92vw, (max-width: 650px) 46vw, (max-width: 1000px) 31vw, 330px" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/12 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" aria-hidden="true" />
          <span className="absolute right-4 bottom-4 translate-y-2 text-[8px] font-medium tracking-[2px] text-white uppercase opacity-0 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100">Ver detalle →</span>
          {status && <span className={`absolute top-3 left-3 px-2.5 py-1.5 text-[7px] font-bold tracking-[.8px] uppercase shadow-[0_4px_14px_rgba(0,0,0,.08)] transition-transform duration-500 group-hover:-translate-y-px ${status.className}`}>{status.label}</span>}
          {isH1 && <span className="absolute top-3 right-3 flex h-10 w-14 items-center justify-center transition-transform duration-500 group-hover:-translate-y-px"><Image src="/shared/brand/LOGO_H1_AMARILLO.svg" alt="H1" width={1500} height={1500} className="h-10 w-10 object-contain" /></span>}
        </div>
        {product.brand && <p className="mt-4 text-[8px] font-medium tracking-[2.4px] text-black/42 uppercase transition-colors duration-500 group-hover:text-black/58">{product.brand}</p>}
        <h3 className={`${product.brand ? "mt-1.5" : "mt-5"} text-[15px] leading-[1.3] font-semibold tracking-[-.15px] transition-colors duration-500 group-hover:text-black/72`}>{product.name}</h3>
      </Link>
      {product.price === null || product.contactOnly ? (
        <div className="mt-1.5 flex flex-col items-start gap-1.5">
          {product.price !== null && (
            <div className="flex gap-2 text-[12px] font-normal text-black/65">
              <span>{formatUsd(product.price)}</span>
              {product.previousPrice && (
                <span className="text-black/35 line-through">
                  {formatUsd(product.previousPrice)}
                </span>
              )}
            </div>
          )}
          <a href={whatsappUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center border-b border-black/35 text-[9px] font-semibold tracking-[1.6px] text-black/65 uppercase transition-[border-color,color] hover:border-[#25d366] hover:text-[#128c4a]">{product.price === null ? "Consultar precio por WhatsApp" : "Más información"} <span className="ml-2" aria-hidden="true">→</span></a>
        </div>
      ) : (
        <div className="mt-1.5 flex gap-2 text-[12px] font-normal text-black/65"><span>{formatUsd(product.price)}</span>{product.previousPrice && <span className="text-black/35 line-through">{formatUsd(product.previousPrice)}</span>}</div>
      )}
    </article>
  );
}
