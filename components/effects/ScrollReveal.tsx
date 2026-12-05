"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import styles from "./ScrollReveal.module.css";

export default function ScrollReveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current || !("IntersectionObserver" in window)) return;
    const element = ref.current;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => {
      element.dataset.reveal = entry.isIntersecting ? "visible" : "hidden";
    }, { rootMargin: "0px 0px -36px 0px" });

    function updateMotion() {
      observer.disconnect();
      if (reducedMotion.matches) {
        delete element.dataset.reveal;
        return;
      }

      const bounds = element.getBoundingClientRect();
      element.dataset.reveal = bounds.bottom > 0 && bounds.top < window.innerHeight - 36
        ? "visible" : "hidden";
      observer.observe(element);
    }

    updateMotion();
    reducedMotion.addEventListener("change", updateMotion);
    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", updateMotion);
      delete element.dataset.reveal;
    };
  }, []);

  return <div ref={ref} className={`${styles.reveal} ${className}`}>{children}</div>;
}
