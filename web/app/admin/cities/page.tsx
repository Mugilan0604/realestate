"use client";
import { useState } from "react";
import AdminShell from "@/components/AdminShell";
import { db, useCities } from "@/lib/store";

export default function Cities() {
  const cities = useCities(); const [name, setName] = useState(""); const [intro, setIntro] = useState("");
  const slug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-");
  return (
    <AdminShell title="Cities">
      <form className="card mb-6 grid gap-3 p-4 sm:grid-cols-[1fr_2fr_auto]" onSubmit={(e) => { e.preventDefault(); db.saveCities([...cities, { id: Math.max(0, ...cities.map((c) => c.id)) + 1, name, slug: slug(name), intro_text: intro, is_active: true }]); setName(""); setIntro(""); }}>
        <input required className="input" placeholder="City name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="input" placeholder="Intro text" value={intro} onChange={(e) => setIntro(e.target.value)} />
        <button className="btn">Add city</button>
      </form>
      <div className="card divide-y">{cities.map((c) => (
        <div key={c.id} className="flex items-center justify-between gap-4 p-4">
          <div><div className="font-medium">{c.name} <span className="text-xs text-slate-400">/{c.slug}</span></div><div className="text-sm text-slate-500">{c.intro_text}</div></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={c.is_active} onChange={(e) => db.saveCities(cities.map((x) => (x.id === c.id ? { ...x, is_active: e.target.checked } : x)))} /> Active</label>
        </div>))}</div>
    </AdminShell>
  );
}
