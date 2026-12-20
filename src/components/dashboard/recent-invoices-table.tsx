"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Eye,
  ArrowRight,
} from "lucide-react";
import { Invoice } from "@/types";
import { StatusBadge } from "@/components/ui/badge";
import { InvoiceActionMenu } from "@/components/invoices/invoice-action-menu";
import { formatFCFA, formatDate } from "@/lib/utils/formatters";

interface RecentInvoicesTableProps {
  invoices: Invoice[];
}

export function RecentInvoicesTable({ invoices }: RecentInvoicesTableProps) {
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const filteredInvoices = invoices.filter((inv) => {
    if (activeFilter === "all") return true;
    return inv.status === activeFilter;
  });

  const filterTabs = [
    { id: "all", label: "Toutes", count: invoices.length },
    { id: "paid", label: "Payées", count: invoices.filter((i) => i.status === "paid").length },
    { id: "sent", label: "Envoyées", count: invoices.filter((i) => i.status === "sent").length },
    { id: "overdue", label: "En retard", count: invoices.filter((i) => i.status === "overdue").length },
    { id: "draft", label: "Brouillons", count: invoices.filter((i) => i.status === "draft").length },
  ];

  return (
    <div className="rounded-2xl bg-[#12161E] border border-white/5 shadow-card overflow-hidden">
      {/* Table Header with Tabs */}
      <div className="p-5 border-b border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white tracking-tight">
            Dernières Factures
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Suivi des émissions et des paiements récents
          </p>
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {filterTabs.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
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

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/5 bg-[#0F131A] text-slate-400 text-xs uppercase tracking-wider font-semibold">
              <th className="py-3.5 px-5">N° Facture</th>
              <th className="py-3.5 px-5">Client & Projet</th>
              <th className="py-3.5 px-5">Émission</th>
              <th className="py-3.5 px-5">Échéance</th>
              <th className="py-3.5 px-5 text-right">Montant TTC</th>
              <th className="py-3.5 px-5 text-center">Statut</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredInvoices.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400 text-sm">
                  Aucune facture trouvée pour ce statut.
                </td>
              </tr>
            ) : (
              filteredInvoices.map((inv) => (
                <tr
                  key={inv.id}
                  className="hover:bg-[#161B24]/60 transition-colors group"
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

                  {/* Client Info */}
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600/30 to-indigo-500/20 border border-white/10 flex items-center justify-center text-xs font-bold text-blue-300">
                        {inv.clientName.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-slate-100 text-xs sm:text-sm truncate">
                          {inv.clientName}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate max-w-[200px]">
                          {inv.project || inv.clientEmail}
                        </p>
                      </div>
                    </div>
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
                    <span className="font-extrabold text-white text-sm tracking-tight">
                      {formatFCFA(inv.total)}
                    </span>
                    <span className="block text-[10px] text-slate-400">
                      dont TVA 18%: {formatFCFA(inv.taxTotal)}
                    </span>
                  </td>

                  {/* Status Badge */}
                  <td className="py-4 px-5 whitespace-nowrap text-center">
                    <StatusBadge status={inv.status} />
                  </td>

                  {/* Actions */}
                  <td className="py-4 px-5 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/invoices/${inv.id}`}
                        className="p-1.5 rounded-lg bg-[#1A202C] text-slate-300 hover:text-white hover:bg-blue-600 transition-colors border border-white/5"
                        title="Voir le détail"
                      >
                        <Eye className="w-4 h-4" />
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
        <span>Affichage de {filteredInvoices.length} sur {invoices.length} factures</span>
        <Link
          href="/invoices"
          className="inline-flex items-center gap-1.5 font-medium text-blue-400 hover:text-blue-300 transition-colors"
        >
          <span>Accéder à toutes les factures</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
