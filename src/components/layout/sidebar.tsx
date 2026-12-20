"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Users,
  Package,
  Settings,
  Menu,
  X,
  CreditCard,
  LogOut,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils/formatters";
import { useApp } from "@/lib/context/app-context";

interface NavItem {
  name: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { name: "Tableau de bord", href: "/", icon: LayoutDashboard },
  { name: "Factures", href: "/invoices", icon: FileText, badge: "6" },
  { name: "Clients", href: "/clients", icon: Users },
  { name: "Services & Produits", href: "/products", icon: Package },
  { name: "Paramètres", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const { invoices, settings, isAdmin, signOut } = useApp();

  return (
    <>
      {/* Mobile Top Navbar with Hamburger */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#0E1218]/90 backdrop-blur-md border-b border-white/5 z-40 px-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-glow-blue border border-blue-400/30">
            <CreditCard className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight text-white flex items-center gap-1">
            izi<span className="text-blue-500">Facture</span>
          </span>
        </Link>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 rounded-xl bg-[#161B24] border border-white/10 text-slate-300 hover:text-white"
          aria-label="Toggle menu"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/70 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container (Desktop fixed, Mobile off-canvas drawer) */}
      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0A0D12] border-r border-white/5 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Top Header & Logo */}
        <div>
          <div className="h-20 px-6 flex items-center justify-between border-b border-white/5">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 via-indigo-600 to-emerald-500 p-0.5 shadow-glow-blue transition-transform group-hover:scale-105">
                <div className="w-full h-full bg-[#0A0D12] rounded-[10px] flex items-center justify-center">
                  <div className="grid grid-cols-2 gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                  </div>
                </div>
              </div>
              <div>
                <span className="font-extrabold text-xl tracking-tight text-white flex items-center gap-0.5">
                  izi<span className="text-blue-500">Facture</span>
                </span>
                <span className="text-[10px] font-medium tracking-wider uppercase text-slate-400 block -mt-1">
                  Afrique Pro
                </span>
              </div>
            </Link>
          </div>

          {/* Quick Indicator Badge */}
          <div className="mx-4 mt-4 p-3 rounded-2xl bg-gradient-to-r from-blue-500/10 via-emerald-500/10 to-transparent border border-white/5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-semibold">
              <Sparkles className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-200 truncate">
                Devise: FCFA ({settings.currency})
              </p>
              <p className="text-[10px] text-slate-400">
                TVA UEMOA {settings.defaultTaxRate}% par défaut
              </p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="px-3 py-6 space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(item.href);

              const badgeCount = item.href === "/invoices" ? `${invoices.length}` : item.badge;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative",
                    isActive
                      ? "bg-blue-600 text-white shadow-glow-blue border border-blue-400/30"
                      : "text-slate-400 hover:text-slate-100 hover:bg-[#141822] border border-transparent"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={cn(
                        "w-5 h-5 transition-transform duration-200",
                        isActive
                          ? "text-white scale-105"
                          : "text-slate-400 group-hover:text-slate-200"
                      )}
                    />
                    <span>{item.name}</span>
                  </div>

                  {badgeCount && (
                    <span
                      className={cn(
                        "text-[10px] px-2 py-0.5 rounded-full font-bold",
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-[#1B212D] text-slate-400 group-hover:text-slate-200"
                      )}
                    >
                      {badgeCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Profile Section */}
        <div className="p-4 border-t border-white/5 space-y-3">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#12161E] border border-white/5 hover:border-white/10 transition-colors">
            {settings.companyLogo ? (
              <div className="w-9 h-9 rounded-xl overflow-hidden border border-emerald-400/30 flex-shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.companyLogo}
                  alt={settings.companyName}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white font-bold text-sm shadow-[0_0_12px_rgba(16,185,129,0.3)] flex-shrink-0">
                {settings.companyInitials || "ND"}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-semibold text-slate-200 truncate">
                  {settings.companyName}
                </p>
                <span
                  className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold flex-shrink-0 ${
                    isAdmin
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-rose-500/15 text-rose-400"
                  }`}
                >
                  {isAdmin ? "Admin" : "Lecture"}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate">
                {settings.companyEmail}
              </p>
            </div>
            <Link
              href="/settings"
              onClick={() => setIsOpen(false)}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5"
              title="Paramètres"
            >
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => signOut()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-rose-400 bg-[#12161E] hover:bg-rose-500/10 border border-white/5 hover:border-rose-500/20 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>
    </>
  );
}
