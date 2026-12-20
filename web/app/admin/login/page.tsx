"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/store";

export default function Login() {
  const router = useRouter(); const [email, setEmail] = useState("admin@demo.com"); const [pw, setPw] = useState(""); const [err, setErr] = useState("");
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-900 to-brand-600 p-4">
      <form className="card w-full max-w-sm space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); auth.login(email, pw) ? router.push("/admin/dashboard") : setErr("Invalid credentials"); }}>
        <h1 className="text-xl font-bold">Admin login</h1>
        <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
        <input className="input" type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password" required />
        {err && <p className="text-sm text-red-600">{err}</p>}
        <button className="btn w-full">Sign in</button>
        <p className="text-xs text-slate-500">Demo credentials: admin@demo.com / admin123</p>
      </form>
    </div>
  );
}
