"use client";
import { useState } from "react";

export const PIE_COLORS = ["#2563eb", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6", "#0ea5e9", "#ec4899", "#64748b"];
export interface Slice { label: string; value: number; }

/** Dependency-free SVG pie. Each slice is a stroked circle arc, so a single 100% slice renders correctly. */
export default function PieChart({ data, unit = "" }: { data: Slice[]; unit?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  if (!total) return <p className="py-10 text-center text-sm text-slate-500">No data yet.</p>;
  const R = 16, C = 2 * Math.PI * R; // r=16 with stroke-width 32 fills the disc
  let acc = 0;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative">
        <svg viewBox="0 0 32 32" className="h-44 w-44 -rotate-90" role="img" aria-label="Pie chart">
          {data.map((d, i) => {
            const len = (d.value / total) * C; const off = acc; acc += len;
            return d.value ? (
              <circle key={d.label} cx="16" cy="16" r={R} fill="none" stroke={PIE_COLORS[i % PIE_COLORS.length]} strokeWidth={hover === i ? 33 : 32}
                strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} className="cursor-pointer transition-all"
                onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}><title>{`${d.label}: ${d.value}${unit}`}</title></circle>
            ) : null;
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {hover !== null && (
            <div className="rounded-md bg-white/95 px-2 py-1 text-center text-xs shadow"><div className="font-semibold">{data[hover].label}</div>
              <div>{data[hover].value} · {Math.round((data[hover].value / total) * 100)}%</div></div>)}
        </div>
      </div>
      <ul className="w-full space-y-2 text-sm">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center justify-between gap-3" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />{d.label}</span>
            <span className="text-slate-600"><b className="text-slate-800">{d.value}</b> ({Math.round((d.value / total) * 100)}%)</span>
          </li>))}
      </ul>
    </div>
  );
}
