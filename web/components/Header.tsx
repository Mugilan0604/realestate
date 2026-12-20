"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCities } from "@/lib/store";

export default function Header() {
  const path = usePathname(); const cities = useCities();
  if (path.startsWith("/admin")) return null;
  return (
    <header className="sticky top-0 z-30 border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold text-brand-700">🏙️ UrbanNest</Link>
        <nav className="flex gap-1 overflow-x-auto text-sm">
          {cities.filter((c) => c.is_active).map((c) => (
            <Link key={c.id} href={`/${c.slug}`} className={`rounded-md px-3 py-1.5 hover:bg-slate-100 ${path === "/" + c.slug ? "bg-brand-50 font-medium text-brand-700" : ""}`}>{c.name}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
