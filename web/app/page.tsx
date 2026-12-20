"use client";
import Link from "next/link";
import { useCities, useProperties } from "@/lib/store";
import PropertyCard from "@/components/PropertyCard";

export default function Home() {
  const cities = useCities().filter((c) => c.is_active); const props = useProperties();
  const featured = props.filter((p) => p.is_published && p.availability_status === "available").slice(0, 100).filter((_, i) => i % 5 === 0).slice(0, 6);
  return (
    <>
      <section className="bg-gradient-to-br from-brand-900 to-brand-600 py-20 text-white">
        <div className="mx-auto max-w-6xl px-4">
          <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">Find your next home in India&apos;s top cities</h1>
          <p className="mt-4 max-w-xl text-lg text-blue-100">Apartments, villas, plots and commercial spaces — or just chat with our assistant and let it find the match.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {cities.map((c) => <Link key={c.id} href={`/${c.slug}`} className="rounded-full bg-white/15 px-5 py-2 font-medium backdrop-blur hover:bg-white/25">{c.name} →</Link>)}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-semibold">Explore by city</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cities.map((c) => (
            <Link key={c.id} href={`/${c.slug}`} className="card p-5 transition hover:shadow-md">
              <div className="text-xl font-semibold text-brand-700">{c.name}</div>
              <p className="mt-2 line-clamp-3 text-sm text-slate-600">{c.intro_text}</p>
              <div className="mt-3 text-sm font-medium">{props.filter((p) => p.city_id === c.id && p.is_published).length} listings</div>
            </Link>
          ))}
        </div>
        <h2 className="mt-12 text-2xl font-semibold">Featured properties</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{featured.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
      </section>
    </>
  );
}
