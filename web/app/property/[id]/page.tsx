"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { inr, useCities, useProperties } from "@/lib/store";
import EnquiryForm from "@/components/EnquiryForm";
import MediaSections from "@/components/MediaSections";

export default function PropertyPage() {
  const { id } = useParams<{ id: string }>();
  const p = useProperties().find((x) => x.id === +id);
  const city = useCities().find((c) => c.id === p?.city_id);
  const [img, setImg] = useState(0);
  if (!p) return <div className="p-16 text-center text-slate-500">Property not found.</div>;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="text-sm text-slate-500"><Link href="/" className="hover:underline">Home</Link> / <Link href={`/${city?.slug}`} className="hover:underline">{city?.name}</Link> / {p.title}</div>
      <div className="mt-4 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.images[img]} alt={p.title} className="aspect-[10/7] w-full rounded-xl bg-slate-200 object-cover" />
          <div className="mt-3 flex gap-2">{p.images.map((u, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={u} src={u} alt="" onClick={() => setImg(i)} className={`h-16 w-24 cursor-pointer rounded object-cover ${i === img ? "ring-2 ring-brand-500" : "opacity-70"}`} />))}</div>
          <h1 className="mt-6 text-2xl font-bold">{p.title}</h1>
          <p className="text-slate-500">📍 {p.address}</p>
          <div className="mt-4 text-3xl font-bold text-brand-700">{inr(p.price)}{p.listing === "rent" && <span className="text-base font-normal text-slate-500"> /month</span>}</div>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[["Type", p.property_type], ["Bedrooms", p.bedrooms || "—"], ["Bathrooms", p.bathrooms], ["Area", `${p.built_up_area} sq ft`]].map(([k, v]) => (
              <div key={k as string} className="card p-3"><div className="text-xs text-slate-500">{k}</div><div className="font-medium capitalize">{v}</div></div>))}
          </div>
          <h2 className="mt-8 text-lg font-semibold">About this property</h2>
          <p className="mt-2 text-slate-600">{p.description}</p>
          <h2 className="mt-6 text-lg font-semibold">Amenities</h2>
          <div className="mt-2 flex flex-wrap gap-2">{p.amenities.map((a) => <span key={a} className="rounded-full bg-brand-50 px-3 py-1 text-sm text-brand-700">{a}</span>)}</div>
          <MediaSections p={p} />
          <h2 className="mt-8 text-lg font-semibold">Location</h2>
          <iframe title="Map" className="mt-2 h-64 w-full rounded-xl border" loading="lazy"
            src={`https://www.google.com/maps?q=${encodeURIComponent(p.locality + ", " + (city?.name ?? ""))}&output=embed`} />
        </div>
        <aside className="lg:sticky lg:top-20 lg:self-start">
          {p.availability_status === "available" ? <EnquiryForm property={p} /> : <div className="card p-5 text-center capitalize text-red-600">This property is {p.availability_status}.</div>}
        </aside>
      </div>
    </div>
  );
}
