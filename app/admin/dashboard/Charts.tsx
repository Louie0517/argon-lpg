import { useId } from "react";
import styles from "./Dashboard.module.css";
import { AnimatedValue } from "./DashboardMotion";

export type Point = { key: string; label: string; total: number };

const count = new Intl.NumberFormat("en-PH");

export function MonthlyAreaChart({ points, format }: {
  points: Point[];
  format: (value: number) => string;
}) {
  const width = 600;
  const baseline = 102;
  const slot = width / points.length;
  const max = Math.max(1, ...points.map(({ total }) => total));
  const anchors: [number, number][] = points.map(({ total }, index) => [
    (index + 0.5) * slot, baseline - (total / max) * 82,
  ]);
  const line = smoothPath([[0, anchors[0][1]], ...anchors, [width, anchors[anchors.length - 1][1]]]);
  const area = `${line} L${width} ${baseline} H0 Z`;

  return (
    <div className={styles.monthlyChart}>
      <dl className={styles.monthlyValues}>
        {points.map(({ key, label, total }) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd title={format(total)}>
              <span aria-hidden="true"><AnimatedValue value={total} format="compactPesos" /></span>
              <span className="visually-hidden">{format(total)}</span>
            </dd>
          </div>
        ))}
      </dl>
      <svg className={`${styles.monthlyArea} ${styles.chartReveal}`} viewBox={`0 0 ${width} ${baseline}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="monthly-order-fill">
            <stop stopColor="var(--blue)" />
            <stop offset="100%" stopColor="var(--chart-end)" />
          </linearGradient>
          <pattern id="monthly-order-stripes" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line x1="0" x2="0" y1="0" y2="8" stroke="white" strokeOpacity=".28" strokeWidth="2" />
          </pattern>
        </defs>
        <path d={area} fill="url(#monthly-order-fill)" />
        <path d={area} fill="url(#monthly-order-stripes)" />
        {points.slice(1).map(({ key }, index) => (
          <line key={key} x1={(index + 1) * slot} x2={(index + 1) * slot} y1="0" y2={baseline} stroke="#659ad8" strokeOpacity=".35" />
        ))}
        <path d={line} fill="none" stroke="#004994" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

function niceScale(max: number) {
  if (max <= 0) return { step: 1, top: 4 };
  const raw = max / 4;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const n = raw / pow;
  const step = Math.max(1, (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow);
  return { step, top: step * 4 };
}

/** Smooth curve through points that never overshoots (monotone cubic), so lines never dip below zero. */
function smoothPath(p: [number, number][]) {
  const n = p.length;
  if (n === 0) return "";
  if (n === 1) return `M${p[0][0]} ${p[0][1]}`;
  const dx: number[] = [], m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = p[i + 1][0] - p[i][0];
    m[i] = (p[i + 1][1] - p[i][1]) / dx[i];
  }
  const t: number[] = [m[0]];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  t[n - 1] = m[n - 2];
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
    const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
  }
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C${(p[i][0] + h).toFixed(1)} ${(p[i][1] + t[i] * h).toFixed(1)} ${(p[i + 1][0] - h).toFixed(1)} ${(p[i + 1][1] - t[i + 1] * h).toFixed(1)} ${p[i + 1][0].toFixed(1)} ${p[i + 1][1].toFixed(1)}`;
  }
  return d;
}

export function TrendChart({ points, format }: {
  points: Point[];
  format: (value: number) => string;
}) {
  const fillId = useId();
  const width = 480;
  const baseline = 142;
  const { top } = niceScale(Math.max(0, ...points.map(({ total }) => total)));
  const coordinates = points.map(({ total }, index): [number, number] => [
    (index + .5) * width / points.length,
    baseline - total / top * 122,
  ]);
  const line = smoothPath(coordinates);
  const first = coordinates[0];
  const last = coordinates.at(-1);
  if (!first || !last) return null;

  return (
    <>
      <svg className={styles.trendChart} viewBox={`0 0 ${width} 148`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id={fillId} x2="0" y2="100%">
            <stop stopColor="var(--chart-teal)" stopOpacity=".42" />
            <stop offset="100%" stopColor="var(--chart-end)" stopOpacity=".05" />
          </linearGradient>
        </defs>
        {[20, 61, 101, baseline].map((y) => (
          <line key={y} x1="0" x2={width} y1={y} y2={y} className={styles.gridLine} />
        ))}
        <g className={styles.chartReveal}>
          <path d={`${line} L${last[0]} ${baseline} H${first[0]} Z`} fill={`url(#${fillId})`} />
          <path d={line} className={styles.line} vectorEffect="non-scaling-stroke" />
          {coordinates.map(([x, y], index) => <circle key={points[index].key} cx={x} cy={y} r="4" className={styles.dot} />)}
        </g>
      </svg>
      <dl className={styles.trendValues}>
        {points.map(({ key, label, total }) => <div key={key}><dt>{label}</dt><dd>{format(total)}</dd></div>)}
      </dl>
    </>
  );
}

export function ActivityColumns({ points }: { points: Point[] }) {
  const peak = Math.max(0, ...points.map(({ total }) => total));
  return (
    <dl className={styles.activityColumns}>
      {points.map(({ key, label, total }) => (
        <div key={key} className={styles.activityDay}>
          <dt title={key}>{label}</dt>
          <dd>
            <div className={styles.activityLevel} style={{ height: `${peak ? total / peak * 100 : 0}%` }}>
              <strong>{count.format(total)}</strong>
              {total > 0 && <span className={styles.activityBar} data-peak={total === peak} aria-hidden="true" />}
            </div>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function CustomerGauge({ active, total }: { active: number; total: number }) {
  const id = useId();
  const share = total > 0 ? Math.min(100, active / total * 100) : 0;
  const arc = "M22 150 A128 128 0 0 1 278 150";
  return (
    <>
      <div className={styles.customerGauge}>
        <svg viewBox="0 0 300 157" aria-hidden="true">
          <defs>
            <linearGradient id={`${id}-fill`} x2="100%" y2="0">
              <stop stopColor="var(--blue-2)" />
              <stop offset="100%" stopColor="var(--chart-teal)" />
            </linearGradient>
            <mask id={`${id}-segments`} maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="157">
              <path d={arc} pathLength="100" fill="none" stroke="white" strokeWidth="31" strokeDasharray="4.1 .9" />
            </mask>
          </defs>
          <g mask={`url(#${id}-segments)`} fill="none" strokeWidth="28">
            <path d={arc} stroke="var(--track)" />
            {share > 0 && (
              <path d={arc} pathLength="100" stroke={`url(#${id}-fill)`} strokeDasharray={`${share} 100`} />
            )}
          </g>
        </svg>
        <div className={styles.gaugeValue}>
          <strong><AnimatedValue value={active} /></strong>
          <span>{active === 1 ? "Customer ordered" : "Customers ordered"}</span>
        </div>
      </div>
      <p className={styles.gaugeNote}>
        {total > 0 ? `${new Intl.NumberFormat("en-PH", { style: "percent", maximumFractionDigits: 1 }).format(active / total)} of ${count.format(total)} registered ${total === 1 ? "customer" : "customers"}`
          : "No registered customers yet."}
      </p>
    </>
  );
}



export function Sparkline({ points, label, format = count.format }: {
  points: Point[];
  label: string;
  format?: (value: number) => string;
}) {
  const fillId = useId();
  if (points.length === 0) return null;

  const width = 240;
  const baseline = 64;
  const max = Math.max(1, ...points.map(({ total }) => total));
  const coordinates = points.map(({ total }, index): [number, number] => [
    index / Math.max(1, points.length - 1) * width,
    baseline - 2 - total / max * 52,
  ]);
  if (coordinates.length === 1) coordinates.push([width, coordinates[0][1]]);
  const line = smoothPath(coordinates);
  const values = points.map(({ label: period, total }) => `${period}: ${format(total)}`).join(", ");
  return (
    <svg className={`${styles.sparkline} ${styles.chartReveal}`} viewBox={`0 0 ${width} ${baseline}`} preserveAspectRatio="none"
      role="img" aria-label={`${label}. ${values}`}>
      <defs>
        <linearGradient id={fillId} x2="0" y2="100%">
          <stop stopColor="var(--chart-end)" stopOpacity=".4" />
          <stop offset="100%" stopColor="var(--chart-end)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${width} ${baseline} H0 Z`} fill={`url(#${fillId})`} />
      <path d={line} className={styles.sparklineLine} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Progress ring for a single percentage. */
export function Ring({ percent }: { percent: number }) {
  const gradientId = useId();
  const r = 18;
  const p = Math.min(100, Math.max(0, percent));
  return (
    <svg className={styles.ring} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x2="100%" y2="100%">
          <stop stopColor="var(--blue)" />
          <stop offset="100%" stopColor="var(--chart-end)" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r={r} className={styles.ringTrack} />
      {p > 0 && <circle cx="24" cy="24" r={r} pathLength={100} className={styles.ringValue} stroke={`url(#${gradientId})`} strokeDasharray={`${p} 100`} transform="rotate(-90 24 24)" />}
    </svg>
  );
}
