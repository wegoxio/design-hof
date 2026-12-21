"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Content remains visible with no JavaScript or reduced motion enabled. */
export function ScrollReveal({ children, className }: { children: ReactNode; className: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!root || motion.matches || !("IntersectionObserver" in window)) return;
    const targets = [...root.querySelectorAll<HTMLElement>("[data-reveal]")];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.setAttribute("data-reveal", "visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px -24px 0px" });

    targets.forEach((target) => {
      if (target.getBoundingClientRect().top >= window.innerHeight) {
        target.dataset.reveal = "pending";
        observer.observe(target);
      }
    });
    const showAll = () => {
      if (motion.matches) {
        observer.disconnect();
        targets.forEach((target) => { target.dataset.reveal = "visible"; });
      }
    };
    motion.addEventListener("change", showAll);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", showAll);
      targets.forEach((target) => { delete target.dataset.reveal; });
    };
  }, []);

  return <div ref={ref} className={className}>{children}</div>;
}
