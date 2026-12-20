"use client";
import { useState } from "react";
import { db } from "@/lib/store";
import type { Property } from "@/lib/types";

export default function EnquiryForm({ property }: { property: Property }) {
  const [sent, setSent] = useState(false);
  const [f, setF] = useState({ name: "", phone: "", email: "" });
  if (sent) return <div className="card p-5 text-center"><div className="text-3xl">✅</div><p className="mt-2 font-medium">Thanks! An agent will contact you shortly.</p></div>;
  return (
    <form className="card space-y-3 p-5" onSubmit={(e) => {
      e.preventDefault();
      db.addEnquiry({ customer_name: f.name, phone: f.phone, email: f.email, interested_city_id: property.city_id, interested_property_id: property.id, source: "form" });
      setSent(true);
    }}>
      <h3 className="font-semibold">Interested? Enquire now</h3>
      <input required className="input" placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <input required className="input" placeholder="Phone" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
      <input type="email" className="input" placeholder="Email (optional)" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      <button className="btn w-full">Request a callback</button>
      <a className="btn-ghost w-full" href={`https://wa.me/?text=${encodeURIComponent("Hi, I'm interested in: " + property.title)}`} target="_blank" rel="noreferrer">💬 Chat on WhatsApp</a>
    </form>
  );
}
