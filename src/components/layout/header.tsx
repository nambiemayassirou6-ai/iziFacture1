"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  Bell,
  Settings,
  Calendar,
  FileText,
  Users,
  Package,
  X,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { useApp } from "@/lib/context/app-context";
import { formatFCFA } from "@/lib/utils/formatters";

export function Header() {
  const router = useRouter();
  const { invoices, clients, products } = useApp();

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  const today = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
  const formattedToday = today.charAt(0).toUpperCase() + today.slice(1);

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (window.innerWidth < 640) {
          setShowMobileSearch(true);
          setTimeout(() => mobileInputRef.current?.focus(), 50);
        } else {
          inputRef.current?.focus();
          setIsOpen(true);
        }
      } else if (e.key === "Escape") {
        setIsOpen(false);
        setShowMobileSearch(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const trimmed = query.trim().toLowerCase();

  const matchedInvoices = useMemo(() => {
    if (!trimmed) return invoices.slice(0, 4);
    return invoices
      .filter(
        (inv) =>
          inv.clientName.toLowerCase().includes(trimmed) ||
          inv.invoiceNumber.toLowerCase().includes(trimmed) ||
          inv.project.toLowerCase().includes(trimmed) ||
          inv.clientEmail.toLowerCase().includes(trimmed)
      )
      .slice(0, 5);
  }, [invoices, trimmed]);

  const matchedClients = useMemo(() => {
    if (!trimmed) return clients.slice(0, 3);
    return clients
      .filter(
        (c) =>
          c.name.toLowerCase().includes(trimmed) ||
          c.email.toLowerCase().includes(trimmed) ||
          c.city.toLowerCase().includes(trimmed) ||
          c.country.toLowerCase().includes(trimmed)
      )
      .slice(0, 4);
  }, [clients, trimmed]);

  const matchedProducts = useMemo(() => {
    if (!trimmed) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.description.toLowerCase().includes(trimmed)
      )
      .slice(0, 3);
  }, [products, trimmed]);

  const hasResults =
    matchedInvoices.length > 0 ||
    matchedClients.length > 0 ||
    matchedProducts.length > 0;

  const handleSelectRoute = (href: string) => {
    setIsOpen(false);
    setShowMobileSearch(false);
    setQuery("");
    router.push(href);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      if (matchedInvoices.length > 0) {
        handleSelectRoute(`/invoices/${matchedInvoices[0].id}`);
      } else if (matchedClients.length > 0) {
        handleSelectRoute("/clients");
      } else if (matchedProducts.length > 0) {
        handleSelectRoute("/products");
      }
    }
  };

  const renderResultsList = () => (
    <div className="max-h-[70vh] overflow-y-auto p-2 space-y-3">
      {!hasResults ? (
        <div className="py-8 text-center text-xs text-slate-400">
          Aucun résultat trouvé pour &laquo; <span className="text-white">{query}</span> &raquo;.
        </div>
      ) : (
        <>
          {/* Factures / Noms dans la facture */}
          {matchedInvoices.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                <span>
                  {trimmed
                    ? "Factures & Noms correspondants"
                    : "Factures récentes (suggestions)"}
                </span>
                <span className="text-blue-400">{matchedInvoices.length}</span>
              </div>
              <div className="space-y-1 mt-1">
                {matchedInvoices.map((inv) => (
                  <button
                    key={inv.id}
                    type="button"
                    onClick={() => handleSelectRoute(`/invoices/${inv.id}`)}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#1E2533] transition-colors flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-white truncate group-hover:text-blue-300">
                            {inv.clientName}
                          </span>
                          <span className="text-[10px] font-mono text-blue-400 flex-shrink-0">
                            {inv.invoiceNumber}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">
                          {inv.project}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 flex-shrink-0">
                      <span className="text-xs font-mono font-bold text-white hidden sm:inline">
                        {formatFCFA(inv.total)}
                      </span>
                      <StatusBadge status={inv.status} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Clients */}
          {matchedClients.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between border-t border-white/5 pt-2.5">
                <span>Clients</span>
                <span className="text-emerald-400">{matchedClients.length}</span>
              </div>
              <div className="space-y-1 mt-1">
                {matchedClients.map((client) => (
                  <button
                    key={client.id}
                    type="button"
                    onClick={() =>
                      handleSelectRoute(
                        `/clients?search=${encodeURIComponent(client.name)}`
                      )
                    }
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#1E2533] transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
                        <Users className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">
                          {client.name}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {client.city}, {client.country} · {client.email}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Services & Produits */}
          {matchedProducts.length > 0 && (
            <div>
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between border-t border-white/5 pt-2.5">
                <span>Services & Produits</span>
                <span className="text-indigo-400">{matchedProducts.length}</span>
              </div>
              <div className="space-y-1 mt-1">
                {matchedProducts.map((prod) => (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => handleSelectRoute("/products")}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#1E2533] transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0">
                        <Package className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">
                          {prod.name}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {formatFCFA(prod.price)} / {prod.unit}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );

  return (
    <>
      <header className="h-20 border-b border-white/5 bg-[#090B0E]/80 backdrop-blur-md px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 z-30 mt-16 lg:mt-0">
        {/* Left: Desktop Search input with live autocomplete */}
        <div
          ref={searchContainerRef}
          className="flex-1 max-w-md hidden sm:block relative"
        >
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => setIsOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder="Rechercher une facture, un client..."
              className="w-full bg-[#12161E] border border-white/10 rounded-xl pl-10 pr-16 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                className="absolute right-10 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white"
                aria-label="Effacer la recherche"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : null}
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono bg-white/5 text-slate-400 px-1.5 py-0.5 rounded border border-white/10">
              ⌘K
            </kbd>
          </div>

          {/* Live Suggestions Dropdown */}
          {isOpen && (
            <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-[#12161E] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.75)] z-50 overflow-hidden">
              {renderResultsList()}
            </div>
          )}
        </div>

        {/* Mobile Search Button */}
        <button
          type="button"
          onClick={() => {
            setShowMobileSearch(true);
            setTimeout(() => mobileInputRef.current?.focus(), 50);
          }}
          className="sm:hidden p-2.5 rounded-xl bg-[#12161E] border border-white/10 text-slate-300 hover:text-white flex items-center gap-2 text-xs"
        >
          <Search className="w-4 h-4 text-blue-400" />
          <span className="text-slate-400">Rechercher...</span>
        </button>

        {/* Right: Date, Notifications, Quick Action */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 ml-auto">
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-400 bg-[#12161E] px-3 py-2 rounded-xl border border-white/5">
            <Calendar className="w-3.5 h-3.5 text-blue-400" />
            <span>{formattedToday}</span>
          </div>

          <button
            type="button"
            className="p-2.5 rounded-xl bg-[#12161E] border border-white/10 text-slate-300 hover:text-white hover:border-white/20 transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="w-2 h-2 rounded-full bg-blue-500 absolute top-2 right-2 ring-2 ring-[#090B0E]" />
          </button>

          <Link
            href="/settings"
            className="p-2.5 rounded-xl bg-[#12161E] border border-white/10 text-slate-300 hover:text-white hover:border-white/20 transition-colors hidden sm:flex"
            title="Paramètres"
          >
            <Settings className="w-4 h-4" />
          </Link>

          <Link href="/invoices/new">
            <Button variant="primary" size="md" className="gap-2 font-semibold">
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">Créer une facture</span>
              <span className="sm:hidden">Créer</span>
            </Button>
          </Link>
        </div>
      </header>

      {/* Mobile Search Modal Overlay */}
      {showMobileSearch && (
        <div className="sm:hidden fixed inset-0 bg-black/80 backdrop-blur-sm z-50 p-4 flex flex-col">
          <div className="rounded-2xl bg-[#12161E] border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-3 border-b border-white/5 flex items-center gap-2">
              <Search className="w-4 h-4 text-blue-400 flex-shrink-0" />
              <input
                ref={mobileInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Rechercher un nom dans la facture, client..."
                className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowMobileSearch(false)}
                className="p-1.5 rounded-lg bg-[#181D26] text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderResultsList()}
          </div>
        </div>
      )}
    </>
  );
}
