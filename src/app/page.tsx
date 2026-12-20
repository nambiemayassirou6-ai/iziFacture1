"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, UserPlus, Sparkles, Database } from "lucide-react";
import { useApp } from "@/lib/context/app-context";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { RecentInvoicesTable } from "@/components/dashboard/recent-invoices-table";
import { RevenueOverview } from "@/components/dashboard/revenue-overview";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const { invoices, clients, isLoadingData, seedDemoData } = useApp();
  const [seeding, setSeeding] = useState(false);

  const dynamicStats = useMemo(() => {
    const totalInvoices = invoices.length;
    const totalInvoicedAmount = invoices.reduce((acc, i) => acc + i.total, 0);
    const totalPaidAmount = invoices
      .filter((i) => i.status === "paid")
      .reduce((acc, i) => acc + i.total, 0);
    const totalPendingAmount = invoices
      .filter((i) => i.status === "sent" || i.status === "overdue")
      .reduce((acc, i) => acc + i.total, 0);
    const paidPercentage =
      totalInvoicedAmount > 0
        ? Math.round((totalPaidAmount / totalInvoicedAmount) * 100)
        : 0;

    return {
      totalInvoices,
      totalInvoicedAmount,
      totalPaidAmount,
      totalPendingAmount,
      paidPercentage,
    };
  }, [invoices]);

  const handleSeedDemo = async () => {
    setSeeding(true);
    await seedDemoData();
    setSeeding(false);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Page Title & Quick Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Tableau de bord — Connecté à Supabase</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Bienvenue sur izi<span className="text-blue-500">Facture</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Gérez vos factures en FCFA, vos encaissements et votre TVA en toute simplicité.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <Link href="/clients">
            <Button variant="secondary" size="md">
              <UserPlus className="w-4 h-4 text-slate-300" />
              <span>Répertoire clients</span>
            </Button>
          </Link>
          <Link href="/invoices/new">
            <Button variant="primary" size="md" className="gap-2">
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Créer une facture</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Empty account onboarding banner */}
      {!isLoadingData && invoices.length === 0 && clients.length === 0 && (
        <div className="rounded-2xl bg-gradient-to-r from-blue-500/10 via-indigo-500/10 to-emerald-500/10 border border-blue-500/20 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-white">
              Votre espace Supabase est prêt !
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Commencez par créer votre premier client ou chargez des données d&apos;exemple (clients, services et factures en FCFA) pour tester immédiatement.
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={seeding}
            onClick={handleSeedDemo}
            className="whitespace-nowrap flex-shrink-0"
          >
            <Database className="w-3.5 h-3.5" />
            <span>
              {seeding ? "Chargement..." : "Charger des données démo"}
            </span>
          </Button>
        </div>
      )}

      {/* 4 Stat Cards */}
      <section>
        <StatsCards stats={dynamicStats} />
      </section>

      {/* Revenue Growth Curve */}
      <section>
        <RevenueOverview />
      </section>

      {/* Recent Invoices Table */}
      <section>
        <RecentInvoicesTable invoices={invoices} />
      </section>
    </div>
  );
}
