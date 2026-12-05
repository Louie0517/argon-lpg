"use client";

import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

const duration = 850;
const ProgressContext = createContext(1);
const formats = {
  count: new Intl.NumberFormat("en-PH"),
  pesos: new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }),
  compactPesos: new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", notation: "compact", maximumFractionDigits: 1 }),
  percent: new Intl.NumberFormat("en-PH", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }),
};

export default function DashboardMotion({ className, children }: { className: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const dashboard = root.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!dashboard) return;
    if (preference.matches) {
      const frame = window.requestAnimationFrame(() => setProgress(1));
      return () => window.cancelAnimationFrame(frame);
    }

    let frame: number;
    let started: number | undefined;
    function render(now: number) {
      if (started === undefined) {
        started = now;
        dashboard?.setAttribute("data-dashboard-motion", "");
      }
      const elapsed = Math.min((now - started) / duration, 1);
      setProgress(1 - (1 - elapsed) ** 3);
      if (elapsed < 1) frame = window.requestAnimationFrame(render);
    }

    function stopForReducedMotion() {
      if (!preference.matches) return;
      window.cancelAnimationFrame(frame);
      dashboard?.removeAttribute("data-dashboard-motion");
      setProgress(1);
    }

    frame = window.requestAnimationFrame(render);
    preference.addEventListener("change", stopForReducedMotion);
    return () => {
      window.cancelAnimationFrame(frame);
      dashboard.removeAttribute("data-dashboard-motion");
      preference.removeEventListener("change", stopForReducedMotion);
    };
  }, []);

  return (
    <ProgressContext.Provider value={progress}>
      <main ref={root} className={className} style={{ "--dashboard-motion-duration": `${duration}ms` } as CSSProperties}>
        {children}
      </main>
    </ProgressContext.Provider>
  );
}

export function AnimatedValue({ value, format = "count" }: { value: number; format?: keyof typeof formats }) {
  const progress = useContext(ProgressContext);
  const normalized = format === "percent" ? value / 100 : value;
  return (
    <>
      <span aria-hidden="true">{formats[format].format(normalized * progress)}</span>
      <span className="visually-hidden">{formats[format].format(normalized)}</span>
    </>
  );
}
