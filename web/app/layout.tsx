import "./globals.css";
import type { Metadata } from "next";
import Header from "@/components/Header";
import Chatbot from "@/components/Chatbot";

export const metadata: Metadata = { title: "UrbanNest — Homes across India's top cities", description: "Browse apartments, villas, plots and commercial spaces in Mumbai, Bengaluru, Hyderabad and Chennai." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body>
      <Header />
      <main className="min-h-[70vh]">{children}</main>
      <footer className="mt-16 border-t bg-white py-8 text-center text-sm text-slate-500">© 2026 UrbanNest · Demo build · <a className="underline" href="/admin/login">Admin</a></footer>
      <Chatbot />
    </body></html>
  );
}
