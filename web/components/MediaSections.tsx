"use client";
import { useState } from "react";
import type { Property } from "@/lib/types";
import VideoPlayer from "./VideoPlayer";

/** Public property-page Photos grid (with lightbox) and Videos list. */
export default function MediaSections({ p }: { p: Property }) {
  const [open, setOpen] = useState<number | null>(null);
  const videos = p.videos ?? [];
  return (
    <>
      <h2 className="mt-8 text-lg font-semibold">Photos <span className="text-sm font-normal text-slate-500">({p.images.length})</span></h2>
      {p.images.length === 0 ? <p className="mt-2 text-sm text-slate-500">No photos yet.</p> : (
        <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {p.images.map((u, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={u + i} src={u} alt={`${p.title} photo ${i + 1}`} loading="lazy" onClick={() => setOpen(i)} className="aspect-[4/3] w-full cursor-zoom-in rounded-lg bg-slate-200 object-cover transition hover:opacity-90" />))}
        </div>)}
      <h2 className="mt-8 text-lg font-semibold">Videos <span className="text-sm font-normal text-slate-500">({videos.length})</span></h2>
      {videos.length === 0 ? <p className="mt-2 text-sm text-slate-500">No videos yet.</p> : (
        <div className="mt-2 grid gap-4 sm:grid-cols-2">{videos.map((v, i) => <VideoPlayer key={v + i} url={v} />)}</div>)}
      {open !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4" onClick={() => setOpen(null)}>
          <button className="absolute right-4 top-4 text-3xl text-white" aria-label="Close">✕</button>
          <button className="absolute left-4 text-4xl text-white" aria-label="Previous" onClick={(e) => { e.stopPropagation(); setOpen((open + p.images.length - 1) % p.images.length); }}>‹</button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.images[open]} alt="" className="max-h-full max-w-full rounded-lg" onClick={(e) => e.stopPropagation()} />
          <button className="absolute right-4 text-4xl text-white" aria-label="Next" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % p.images.length); }}>›</button>
        </div>)}
    </>
  );
}
