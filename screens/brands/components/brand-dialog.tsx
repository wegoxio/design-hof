"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Brand } from "../types/brands";
import styles from "./brand-dialog.module.css";

export function BrandDialog({ brand, onClose }: { brand: Brand | null; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!brand) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    delete dialog.dataset.closing;
    dialog.showModal();
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
      closeTimer.current = null;
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
    };
  }, [brand]);

  function close() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.dataset.closing) return;
    dialog.dataset.closing = "true";
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 180;
    closeTimer.current = setTimeout(() => dialog.close(), delay);
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="brand-dialog-title"
      aria-describedby="brand-dialog-description"
      onClose={onClose}
      onKeyDown={(event) => {
        // The close button is the only interactive control inside this dialog.
        if (event.key === "Tab") {
          event.preventDefault();
          event.currentTarget.querySelector<HTMLButtonElement>("button")?.focus();
        }
      }}
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close();
      }}
    >
      {brand && <>
        <button type="button" autoFocus onClick={close} aria-label={`Cerrar información de ${brand.name}`} className={styles.close}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.5" /></svg>
        </button>
        <h2 id="brand-dialog-title" className="sr-only">{brand.name}</h2>
        <div className={styles.logo}>
          <Image src={brand.logoUrl} alt={brand.name} fill sizes="(max-width: 600px) 200px, 260px" className="object-contain" />
        </div>
        <div id="brand-dialog-description" className={styles.description}>
          {brand.description.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>
      </>}
    </dialog>
  );
}
