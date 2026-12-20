"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Filter,
  Eye,
  MoreVertical,
  Download,
  Calendar,
  DollarSign,
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/lib/context/app-context";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { InvoiceActionMenu } from "@/components/invoices/invoice-action-menu";
import { formatFCFA, formatDate } from "@/lib/utils/formatters";
import { InvoiceStatus } from "@/types";

export default function InvoicesListPage() {
  const { invoices } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  // Summary counts
  const stats = useMemo(() => {
    const total = invoices.length;
    const paid = invoices.filter((i) => i.status === "paid").length;
    const sent = invoices.filter((i) => i.status === "sent").length;
    const overdue = invoices.filter((i) => i.status === "overdue").length;
    const draft = invoices.filter((i) => i.status === "draft").length;

    const totalAmount = invoices.reduce((acc, i) => acc + i.total, 0);
    const paidAmount = invoices
      .filter((i) => i.status === "paid")
      .reduce((acc, i) => acc + i.total, 0);
    const pendingAmount = invoices
      .filter((i) => i.status === "sent" || i.status === "overdue")
      .reduce((acc, i) => acc + i.total, 0);

    return { total, paid, sent, overdue, draft, totalAmount, paidAmount, pendingAmount };
  }, [invoices]);

  // Filtered invoices
  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const matchSearch =
        inv.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.project.toLowerCase().includes(searchQuery.toLowerCase());

      const matchStatus =
        selectedStatus === "all" ? true : inv.status === selectedStatus;

      return matchSearch && matchStatus;
    });
  }, [invoices, searchQuery, selectedStatus]);

  const filterTabs = [
    { id: "all", label: "Toutes", count: stats.total },
    { id: "paid", label: "Payées", count: stats.paid },
    { id: "sent", label: "Envoyées", count: stats.sent },
    { id: "overdue", label: "En retard", count: stats.overdue },
    { id: "draft", label: "Brouillons", count: stats.draft },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Gestion Complète des Émissions</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Factures Clients
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Gérez vos factures en FCFA, appliquez des filtres et suivez vos recouvrements.
          </p>
        </div>

        <Link href="/invoices/new">
          <Button variant="primary" size="md" className="gap-2 font-semibold">
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Créer une facture</span>
          </Button>
        </Link>
      </div>

      {/* Mini KPI Cards Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#12161E] border border-white/5 p-4 shadow-card flex items-center justify-between">
          <div>
            <p className="text-xs uppercase font-medium text-slate-400">Total Encaissé</p>
            <h4 className="text-lg font-mono font-extrabold text-emerald-400 mt-0.5">
              {formatFCFA(stats.paidAmount)}
            </h4>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shadow-glow-emerald">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-[#12161E] border border-white/5 p-4 shadow-card flex items-center justify-between">
          <div>
            <p className="text-xs uppercase font-medium text-slate-400">À Recouvrer</p>
            <h4 className="text-lg font-mono font-extrabold text-amber-400 mt-0.5">
              {formatFCFA(stats.pendingAmount)}
            </h4>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-[#12161E] border border-white/5 p-4 shadow-card flex items-center justify-between">
          <div>
            <p className="text-xs uppercase font-medium text-slate-400">Total Facturé</p>
            <h4 className="text-lg font-mono font-extrabold text-white mt-0.5">
              {formatFCFA(stats.totalAmount)}
            </h4>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shadow-glow-blue">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Controls Bar: Search & Status Filter Tabs */}
      <div className="rounded-2xl bg-[#12161E] border border-white/5 p-4 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Rechercher par client, n° facture, projet..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#181D26] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {filterTabs.map((tab) => {
            const isActive = selectedStatus === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedStatus(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap flex items-center gap-1.5 border ${
                  isActive
                    ? "bg-blue-600 text-white border-blue-400/40 shadow-glow-blue"
                    : "bg-[#181D26] text-slate-400 hover:text-white border-white/5 hover:border-white/10"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isActive ? "bg-white/20 text-white" : "bg-white/5 text-slate-400"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Invoices Table */}
      <div className="rounded-2xl bg-[#12161E] border border-white/5 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/5 bg-[#0F131A] text-slate-400 text-xs uppercase tracking-wider font-semibold">
                <th className="py-3.5 px-5">N° Facture</th>
                <th className="py-3.5 px-5">Client & Projet</th>
                <th className="py-3.5 px-5">Date Émission</th>
                <th className="py-3.5 px-5">Échéance</th>
                <th className="py-3.5 px-5 text-right">Montant TTC</th>
                <th className="py-3.5 px-5 text-center">Statut</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 text-sm">
                    Aucune facture ne correspond à votre recherche.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className="hover:bg-[#161B24]/60 transition-colors group cursor-pointer"
                  >
                    {/* Invoice Number */}
                    <td className="py-4 px-5 whitespace-nowrap">
                      <Link
                        href={`/invoices/${inv.id}`}
                        className="font-mono text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        {inv.invoiceNumber}
                      </Link>
                    </td>

                    {/* Client & Project */}
                    <td className="py-4 px-5">
                      <Link href={`/invoices/${inv.id}`} className="block">
                        <p className="font-semibold text-slate-100 text-sm">
                          {inv.clientName}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate max-w-[220px]">
                          {inv.project || inv.clientEmail}
                        </p>
                      </Link>
                    </td>

                    {/* Issue Date */}
                    <td className="py-4 px-5 whitespace-nowrap text-xs text-slate-300 font-mono">
                      {formatDate(inv.issueDate)}
                    </td>

                    {/* Due Date */}
                    <td className="py-4 px-5 whitespace-nowrap text-xs text-slate-400 font-mono">
                      {formatDate(inv.dueDate)}
                    </td>

                    {/* Amount FCFA */}
                    <td className="py-4 px-5 whitespace-nowrap text-right">
                      <span className="font-extrabold text-white text-sm font-mono tracking-tight block">
                        {formatFCFA(inv.total)}
                      </span>
                      <span className="text-[10px] text-slate-400 block">
                        TVA 18%: {formatFCFA(inv.taxTotal)}
                      </span>
                    </td>

                    {/* Status Badge */}
                    <td className="py-4 px-5 whitespace-nowrap text-center">
                      <StatusBadge status={inv.status} />
                    </td>

                    {/* Action Link */}
                    <td className="py-4 px-5 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/invoices/${inv.id}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1A202C] text-slate-300 hover:text-white hover:bg-blue-600 transition-colors border border-white/5 text-xs font-medium"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Détails</span>
                        </Link>
                        <InvoiceActionMenu invoice={inv} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="p-4 border-t border-white/5 bg-[#0F131A] flex items-center justify-between text-xs text-slate-400">
          <span>
            Affichage de {filteredInvoices.length} sur {invoices.length} factures
          </span>
          <span className="font-mono text-slate-400">
            Total affiché: {formatFCFA(filteredInvoices.reduce((a, b) => a + b.total, 0))}
          </span>
        </div>
      </div>
    </div>
  );
}
