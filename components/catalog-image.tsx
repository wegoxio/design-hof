"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

type Props = Omit<ImageProps, "src"> & {
  src?: ImageProps["src"] | null;
  compact?: boolean;
};

/** A stable image area for catalog media, including unavailable remote files. */
export function CatalogImage({ src, alt, compact = false, className = "", ...props }: Props) {
  const [failedSource, setFailedSource] = useState<Props["src"]>();
  const missing = !src || (typeof src === "string" && (!src.trim() || src.includes("/product-placeholder.svg")));
  if (missing || failedSource === src) {
    return (
      <span
        role="img"
        aria-label={alt ? `${alt}: imagen no disponible` : "Imagen no disponible"}
        data-image-placeholder="true"
        className={`absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(ellipse_at_center,#fafaf8_0%,#efefeb_100%)] text-[#85857c] ${className}`}
      >
        <svg aria-hidden="true" viewBox="0 0 64 64" fill="none" className={compact ? "size-6" : "w-[22%] min-w-8 max-w-16"}>
          <rect x="9" y="9" width="46" height="46" rx="2" stroke="currentColor" strokeWidth="1" opacity=".45" />
          <path d="M9 43 23 29l12 12 7-7 13 13M37 23h.01" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="39" cy="23" r="4" stroke="currentColor" strokeWidth="1.25" />
        </svg>
        {!compact && <span aria-hidden="true" className="px-2 text-center text-[8px] leading-relaxed font-medium tracking-[1.4px] uppercase">Imagen no disponible</span>}
      </span>
    );
  }
  return <Image {...props} src={src!} alt={alt} className={className} onError={() => setFailedSource(src)} />;
}
