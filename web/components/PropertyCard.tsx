import Link from "next/link";
import type { Property } from "@/lib/types";
import { inr } from "@/lib/store";

export default function PropertyCard({ p }: { p: Property }) {
  return (
    <Link href={`/property/${p.id}`} className="card group overflow-hidden transition hover:shadow-md">
      <div className="relative aspect-[10/7] bg-gradient-to-br from-brand-100 to-slate-200">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.images[0]} alt={p.title} loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
        <span className="absolute left-2 top-2 rounded bg-white/90 px-2 py-0.5 text-xs font-medium capitalize">For {p.listing}</span>
        {p.availability_status !== "available" && <span className="absolute right-2 top-2 rounded bg-red-600 px-2 py-0.5 text-xs font-medium capitalize text-white">{p.availability_status}</span>}
      </div>
      <div className="p-4">
        <div className="text-lg font-semibold text-brand-700">{inr(p.price)}{p.listing === "rent" && <span className="text-sm font-normal text-slate-500"> /mo</span>}</div>
        <div className="mt-1 line-clamp-1 font-medium">{p.title}</div>
        <div className="text-sm text-slate-500">📍 {p.locality}</div>
        <div className="mt-2 flex gap-3 text-xs text-slate-600">
          {p.bedrooms > 0 && <span>🛏 {p.bedrooms}</span>}{p.bedrooms > 0 && <span>🛁 {p.bathrooms}</span>}<span>📐 {p.built_up_area} sq ft</span>
        </div>
      </div>
    </Link>
  );
}
