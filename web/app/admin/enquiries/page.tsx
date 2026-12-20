"use client";
import AdminShell from "@/components/AdminShell";
import { db, useCities, useEnquiries } from "@/lib/store";
import type { Enquiry, EnquiryStatus } from "@/lib/types";

export default function Enquiries() {
  const enq = useEnquiries(); const cities = useCities();
  const upd = (id: number, patch: Partial<Enquiry>) => db.saveEnquiries(enq.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  return (
    <AdminShell title="Enquiries">
      <div className="card overflow-hidden"><table className="w-full text-left text-sm">
        <thead className="bg-slate-100 text-xs uppercase text-slate-500"><tr><th className="p-3">Customer</th><th>City</th><th>Source</th><th>Status</th><th>Follow-up notes</th><th>Date</th></tr></thead>
        <tbody>{enq.map((e) => (
          <tr key={e.id} className="border-t align-top">
            <td className="p-3"><div className="font-medium">{e.customer_name}</div><div className="text-xs text-slate-500">{e.phone}{e.email && ` · ${e.email}`}</div></td>
            <td>{cities.find((c) => c.id === e.interested_city_id)?.name ?? "—"}</td>
            <td className="capitalize">{e.source}</td>
            <td><select className="input !w-auto !py-1" value={e.status} onChange={(ev) => upd(e.id, { status: ev.target.value as EnquiryStatus })}><option>new</option><option>contacted</option><option>closed</option></select></td>
            <td className="pr-3"><input className="input !py-1" defaultValue={e.follow_up_notes} placeholder="Add notes…" onBlur={(ev) => ev.target.value !== e.follow_up_notes && upd(e.id, { follow_up_notes: ev.target.value })} /></td>
            <td className="whitespace-nowrap pr-3 text-xs text-slate-500">{new Date(e.created_at).toLocaleDateString()}</td>
          </tr>))}</tbody></table>
        {!enq.length && <p className="p-8 text-center text-slate-500">No enquiries yet.</p>}
      </div>
    </AdminShell>
  );
}
