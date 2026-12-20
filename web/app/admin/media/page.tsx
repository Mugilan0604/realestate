"use client";
import { useState } from "react";
import AdminShell from "@/components/AdminShell";
import VideoPlayer from "@/components/VideoPlayer";
import { db, useCities, useProperties } from "@/lib/store";

// Downscale uploaded photos so they fit in localStorage (demo storage; real app -> storage adapter / S3).
function fileToDataUrl(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 900 / Math.max(img.width, img.height)); const c = document.createElement("canvas");
      c.width = img.width * k; c.height = img.height * k; c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => rej(new Error("Not an image")); img.src = url;
  });
}

export default function Media() {
  const props = useProperties(); const cities = useCities();
  const [tab, setTab] = useState<"photos" | "videos">("photos");
  const [cityF, setCityF] = useState(0); const [propF, setPropF] = useState(0);
  const [url, setUrl] = useState(""); const [err, setErr] = useState("");
  const scoped = props.filter((p) => (!cityF || p.city_id === cityF) && (!propF || p.id === propF));
  const items = scoped.flatMap((p) => (tab === "photos" ? p.images : p.videos ?? []).map((u, idx) => ({ p, u, idx })));
  const counts = { photos: scoped.reduce((n, p) => n + p.images.length, 0), videos: scoped.reduce((n, p) => n + (p.videos ?? []).length, 0) };

  const mutate = (pid: number, fn: (list: string[]) => string[]) =>
    db.saveProperties(props.map((x) => (x.id !== pid ? x : tab === "photos" ? { ...x, images: fn(x.images) } : { ...x, videos: fn(x.videos ?? []) })));
  const add = async (value: string) => { if (!propF) return setErr("Select a property first."); setErr(""); mutate(propF, (l) => [...l, value]); setUrl(""); };

  return (
    <AdminShell title="Photos & Videos">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select className="input !w-44" value={cityF} onChange={(e) => { setCityF(+e.target.value); setPropF(0); }}><option value={0}>All cities</option>{cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select className="input !w-72" value={propF} onChange={(e) => setPropF(+e.target.value)}><option value={0}>All properties</option>{props.filter((p) => !cityF || p.city_id === cityF).map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}</select>
        <div className="ml-auto flex overflow-hidden rounded-lg border">
          {(["photos", "videos"] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 text-sm capitalize ${tab === t ? "bg-brand-600 text-white" : "bg-white hover:bg-slate-100"}`}>{t} ({counts[t]})</button>)}
        </div>
      </div>

      <form className="card mb-6 flex flex-wrap items-center gap-3 p-4" onSubmit={(e) => { e.preventDefault(); url.trim() && add(url.trim()); }}>
        <input className="input !w-auto flex-1" placeholder={tab === "photos" ? "Photo URL (https://…)" : "Video URL (mp4, YouTube or Vimeo link)"} value={url} onChange={(e) => setUrl(e.target.value)} />
        <button className="btn">Add {tab === "photos" ? "photo" : "video"}</button>
        {tab === "photos" && <label className="btn-ghost cursor-pointer">Upload file<input type="file" accept="image/*" hidden onChange={async (e) => {
          const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
          try { await add(await fileToDataUrl(f)); } catch { setErr("Could not read that image."); } }} /></label>}
        {err ? <span className="w-full text-sm text-red-600">{err}</span> : <span className="w-full text-xs text-slate-500">Pick a single property above to add media to it.</span>}
      </form>

      {items.length === 0 ? <div className="card p-10 text-center text-slate-500">No {tab} found for this selection.</div> : (
        <div className={`grid gap-4 ${tab === "photos" ? "sm:grid-cols-3 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
          {items.map(({ p, u, idx }) => (
            <div key={p.id + u + idx} className="card overflow-hidden">
              {tab === "photos"
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={u} alt="" loading="lazy" className="aspect-[4/3] w-full bg-slate-200 object-cover" />
                : <VideoPlayer url={u} className="!rounded-none" />}
              <div className="flex items-center justify-between gap-2 p-3 text-sm">
                <div className="min-w-0"><div className="truncate font-medium">{p.title}</div><div className="text-xs text-slate-500">{cities.find((c) => c.id === p.city_id)?.name} · {p.locality}</div></div>
                <button className="shrink-0 text-red-600 hover:underline" onClick={() => confirm("Remove this item?") && mutate(p.id, (l) => l.filter((_, i) => i !== idx))}>Remove</button>
              </div>
            </div>))}
        </div>)}
    </AdminShell>
  );
}
