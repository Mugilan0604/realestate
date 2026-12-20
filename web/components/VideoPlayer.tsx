"use client";
/** Renders a YouTube/Vimeo link as an embed, anything else as a native <video>. */
export function embedUrl(url: string): string | null {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  return vm ? `https://player.vimeo.com/video/${vm[1]}` : null;
}
export default function VideoPlayer({ url, className = "" }: { url: string; className?: string }) {
  const e = embedUrl(url);
  return e
    ? <iframe src={e} title="Property video" className={`aspect-video w-full rounded-xl bg-black ${className}`} allowFullScreen loading="lazy" />
    : <video src={url} controls preload="metadata" className={`aspect-video w-full rounded-xl bg-black ${className}`} />;
}
