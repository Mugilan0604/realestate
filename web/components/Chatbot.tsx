"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createEngine, type BotReply, type Session } from "@/lib/chat";
import { db, inr } from "@/lib/store";

type Msg = { from: "bot" | "me"; reply?: BotReply; text: string };
const engine = createEngine(() => db.cities(), () => db.properties());

export default function Chatbot() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [session, setSession] = useState<Session | null>(null);
  const [input, setInput] = useState("");
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && !session) { const s = engine.start(); setSession(s.session); setMsgs([{ from: "bot", text: s.reply.text, reply: s.reply }]); }
  }, [open, session]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);
  if (path.startsWith("/admin")) return null;

  const send = (text: string) => {
    if (!text.trim() || !session) return;
    const r = engine.respond(session, text);
    if (r.reply.enquiry) {
      const e = r.reply.enquiry;
      db.addEnquiry({ customer_name: e.name, phone: e.phone, email: "", interested_city_id: e.city?.id ?? null, interested_property_id: null, source: "chatbot",
        budget_max: session.slots.budget });
    }
    setSession(r.session);
    setMsgs((m) => [...m, { from: "me", text }, { from: "bot", text: r.reply.text, reply: r.reply }]);
    setInput("");
  };
  const lastBot = [...msgs].reverse().find((m) => m.from === "bot");

  return (
    <>
      {!open && <button onClick={() => setOpen(true)} className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-2xl text-white shadow-lg hover:bg-brand-700" aria-label="Open chat">💬</button>}
      {open && (
        <div className="fixed bottom-5 right-5 z-40 flex h-[32rem] w-[22rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-brand-600 px-4 py-3 text-white">
            <div><div className="font-semibold">Property Assistant</div><div className="text-xs opacity-80">Find your home in minutes</div></div>
            <button onClick={() => setOpen(false)} aria-label="Close">✕</button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3 text-sm">
            {msgs.map((m, i) => (
              <div key={i} className={m.from === "me" ? "text-right" : ""}>
                <div className={`inline-block max-w-[85%] rounded-2xl px-3 py-2 text-left ${m.from === "me" ? "bg-brand-600 text-white" : "bg-white shadow-sm"}`}>{m.text}</div>
                {m.reply?.results?.map((p) => (
                  <Link key={p.id} href={`/property/${p.id}`} className="mt-2 flex gap-2 rounded-lg border bg-white p-2 text-left hover:bg-slate-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.images[0]} alt="" className="h-14 w-16 rounded object-cover" />
                    <div className="min-w-0"><div className="truncate font-medium">{p.title}</div><div className="text-brand-700">{inr(p.price)}</div><div className="text-xs text-slate-500">{p.locality}</div></div>
                  </Link>
                ))}
              </div>
            ))}
            <div ref={end} />
          </div>
          {lastBot?.reply?.chips && (
            <div className="flex flex-wrap gap-1.5 border-t bg-white px-3 pt-2">
              {lastBot.reply.chips.map((c) => <button key={c} onClick={() => send(c)} className="rounded-full border border-brand-500 px-3 py-1 text-xs text-brand-700 hover:bg-brand-50">{c}</button>)}
            </div>
          )}
          <form className="flex gap-2 bg-white p-3" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a message…" />
            <button className="btn">Send</button>
          </form>
        </div>
      )}
    </>
  );
}
