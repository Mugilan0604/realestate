"use client";
import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { useCities, useProperties } from "@/lib/store";
import PropertyCard from "@/components/PropertyCard";

const PAGE = 6;
export default function CityPage() {
  const { citySlug } = useParams<{ citySlug: string }>();
  const city = useCities().find((c) => c.slug === citySlug && c.is_active);
  const all = useProperties();
  const [f, setF] = useState({ listing: "", type: "", beds: "", max: "", q: "" });
  const [page, setPage] = useState(1);
  const list = useMemo(() => all.filter((p) => city && p.city_id === city.id && p.is_published &&
    (!f.listing || p.listing === f.listing) && (!f.type || p.property_type === f.type) &&
    (!f.beds || p.bedrooms >= +f.beds) && (!f.max || p.price <= +f.max) &&
    (!f.q || p.locality.toLowerCase().includes(f.q.toLowerCase()))), [all, city, f]);
  if (!city) return <div className="p-16 text-center text-slate-500">City not found or inactive.</div>;
  const set = (k: string, v: string) => { setF({ ...f, [k]: v }); setPage(1); };
  const shown = list.slice(0, page * PAGE);
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">Properties in {city.name}</h1>
      <p className="mt-2 max-w-2xl text-slate-600">{city.intro_text}</p>
      <div className="card mt-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <select className="input" value={f.listing} onChange={(e) => set("listing", e.target.value)}><option value="">Buy or rent</option><option value="sale">Buy</option><option value="rent">Rent</option></select>
        <select className="input" value={f.type} onChange={(e) => set("type", e.target.value)}><option value="">All types</option><option value="apartment">Apartment</option><option value="villa">Villa</option><option value="plot">Plot</option><option value="commercial">Commercial</option></select>
        <select className="input" value={f.beds} onChange={(e) => set("beds", e.target.value)}><option value="">Any bedrooms</option>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}+ BHK</option>)}</select>
        <select className="input" value={f.max} onChange={(e) => set("max", e.target.value)}><option value="">Any budget</option><option value="100000">Up to ₹1 L</option><option value="5000000">Up to ₹50 L</option><option value="10000000">Up to ₹1 Cr</option><option value="30000000">Up to ₹3 Cr</option></select>
        <input className="input" placeholder="Locality" value={f.q} onChange={(e) => set("q", e.target.value)} />
      </div>
      <div className="mt-4 text-sm text-slate-500">{list.length} result{list.length !== 1 && "s"}</div>
      {list.length === 0 ? <div className="card mt-4 p-10 text-center text-slate-500">No properties match your filters.</div> :
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{shown.map((p) => <PropertyCard key={p.id} p={p} />)}</div>}
      {shown.length < list.length && <div className="mt-8 text-center"><button className="btn-ghost" onClick={() => setPage(page + 1)}>Load more</button></div>}
    </div>
  );
}
