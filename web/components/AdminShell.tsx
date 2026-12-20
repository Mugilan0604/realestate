"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { auth } from "@/lib/store";

const nav = [["/admin/dashboard", "📊 Dashboard"], ["/admin/properties", "🏠 Properties"], ["/admin/media", "🎞️ Photos & Videos"], ["/admin/enquiries", "📨 Enquiries"], ["/admin/cities", "🌆 Cities"]];
export default function AdminShell({ title, children }: { title: string; children: React.ReactNode }) {
  const path = usePathname(); const router = useRouter(); const [ok, setOk] = useState(false);
  useEffect(() => { if (!auth.isIn()) router.replace("/admin/login"); else setOk(true); }, [router]);
  if (!ok) return null;
  return (
    <div className="flex min-h-screen">
      <aside className="w-56 shrink-0 bg-brand-900 p-4 text-sm text-white">
        <div className="mb-6 text-lg font-bold">🏙️ UrbanNest Admin</div>
        <nav className="space-y-1">{nav.map(([h, l]) => <Link key={h} href={h} className={`block rounded-md px-3 py-2 hover:bg-white/10 ${path === h ? "bg-white/15 font-medium" : ""}`}>{l}</Link>)}</nav>
        <div className="mt-8 space-y-1 border-t border-white/20 pt-4">
          <Link href="/" className="block px-3 py-2 hover:underline">↗ View site</Link>
          <button className="block px-3 py-2 hover:underline" onClick={() => { auth.logout(); router.replace("/admin/login"); }}>Log out</button>
        </div>
      </aside>
      <section className="flex-1 overflow-x-auto p-6"><h1 className="mb-6 text-2xl font-bold">{title}</h1>{children}</section>
    </div>
  );
}
