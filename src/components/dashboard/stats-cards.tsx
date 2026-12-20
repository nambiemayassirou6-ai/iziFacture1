import React from "react";
import {
  FileText,
  DollarSign,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  TrendingUp,
} from "lucide-react";
import { formatFCFA } from "@/lib/utils/formatters";
import { DashboardStats } from "@/types";

interface StatsCardsProps {
  stats: DashboardStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "Factures émises",
      value: `${stats.totalInvoices}`,
      subtitle: "+3 ce mois-ci",
      icon: FileText,
      accent: "text-blue-400",
      bgGlow: "from-blue-500/10 to-transparent",
      iconBg: "bg-blue-500/10 border-blue-500/20 text-blue-400",
      trend: "+12%",
      trendPositive: true,
    },
    {
      title: "Total facturé",
      value: formatFCFA(stats.totalInvoicedAmount),
      subtitle: "Exercice en cours",
      icon: DollarSign,
      accent: "text-indigo-400",
      bgGlow: "from-indigo-500/10 to-transparent",
      iconBg: "bg-indigo-500/10 border-indigo-500/20 text-indigo-400",
      trend: "+18.4%",
      trendPositive: true,
    },
    {
      title: "Montant encaissé (Payé)",
      value: formatFCFA(stats.totalPaidAmount),
      subtitle: `${stats.paidPercentage}% taux de recouvrement`,
      icon: CheckCircle2,
      accent: "text-emerald-400",
      bgGlow: "from-emerald-500/10 to-transparent",
      iconBg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400 shadow-glow-emerald",
      trend: "+24.5%",
      trendPositive: true,
    },
    {
      title: "En attente / Retards",
      value: formatFCFA(stats.totalPendingAmount),
      subtitle: "2 factures à relancer",
      icon: Clock,
      accent: "text-amber-400",
      bgGlow: "from-amber-500/10 to-transparent",
      iconBg: "bg-amber-500/10 border-amber-500/20 text-amber-400",
      trend: "-5.2%",
      trendPositive: false,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="relative rounded-2xl bg-[#12161E] border border-white/5 p-5 shadow-card hover:border-white/10 transition-all duration-300 group overflow-hidden"
          >
            {/* Top gradient glow overlay on hover */}
            <div
              className={`absolute -top-12 -right-12 w-28 h-28 bg-gradient-to-br ${card.bgGlow} rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500 pointer-events-none`}
            />

            <div className="flex items-start justify-between">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center border ${card.iconBg} transition-transform group-hover:scale-105`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div
                className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${
                  card.trendPositive
                    ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                    : "text-amber-400 bg-amber-500/10 border-amber-500/20"
                }`}
              >
                <ArrowUpRight className="w-3 h-3" />
                <span>{card.trend}</span>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-xs font-medium text-slate-400 tracking-wide uppercase">
                {card.title}
              </p>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mt-1 truncate">
                {card.value}
              </h3>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                <span>{card.subtitle}</span>
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
