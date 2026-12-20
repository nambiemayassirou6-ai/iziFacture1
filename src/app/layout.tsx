import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/lib/context/app-context";
import { AppShell } from "@/components/layout/app-shell";

export const metadata: Metadata = {
  title: "iziFacture — SaaS de Facturation pour Entrepreneurs Africains",
  description:
    "Générez, gérez et suivez vos factures en FCFA avec calcul automatique de TVA 18% et export PDF conforme.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="dark">
      <body className="min-h-screen bg-[#090B0E] text-slate-100 flex antialiased">
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
