"use client";

import React, { useState } from "react";
import {
  TrendingUp,
  ArrowUpRight,
  Sparkles,
  Calendar,
  CheckCircle2,
} from "lucide-react";
import { formatFCFA } from "@/lib/utils/formatters";
import { useApp } from "@/lib/context/app-context";

interface DataPoint {
  month: string;
  shortMonth: string;
  amount: number;
  growth: string;
  x: number;
  y: number;
}

export function RevenueOverview() {
  const [hoveredPoint, setHoveredPoint] = useState<DataPoint | null>(null);
  const { settings } = useApp();

  // Données mensuelles 2026 (en FCFA) avec coordonnées normalisées pour le SVG (viewBox 0 0 600 200)
  // Max scale = 6 000 000 FCFA (y = 20), Min = 0 (y = 180)
  const dataPoints: DataPoint[] = [
    { month: "Juin 2026", shortMonth: "Juin", amount: 2400000, growth: "+8%", x: 40, y: 132 },
    { month: "Juillet 2026", shortMonth: "Juil", amount: 3100000, growth: "+29%", x: 144, y: 110 },
    { month: "Août 2026", shortMonth: "Août", amount: 2800000, growth: "-9%", x: 248, y: 120 },
    { month: "Septembre 2026", shortMonth: "Sept", amount: 3900000, growth: "+39%", x: 352, y: 84 },
    { month: "Octobre 2026", shortMonth: "Oct", amount: 4800000, growth: "+23%", x: 456, y: 55 },
    { month: "Novembre 2026", shortMonth: "Nov", amount: 5600000, growth: "+16%", x: 560, y: 30 },
  ];

  // Tracé lisse (Bézier cubique) pour la courbe
  const curvePath = "M 40 132 C 92 132, 92 110, 144 110 C 196 110, 196 120, 248 120 C 300 120, 300 84, 352 84 C 404 84, 404 55, 456 55 C 508 55, 508 30, 560 30";
  // Zone fermée sous la courbe pour le dégradé
  const areaPath = `${curvePath} L 560 180 L 40 180 Z`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Monthly Revenue Curve Chart */}
      <div className="lg:col-span-2 rounded-2xl bg-[#12161E] border border-white/5 p-5 sm:p-6 shadow-card flex flex-col justify-between relative overflow-hidden">
        {/* Glow ambient background effect */}
        <div className="absolute top-0 right-1/4 w-72 h-36 bg-gradient-to-b from-blue-500/10 via-emerald-500/5 to-transparent blur-3xl pointer-events-none" />

        {/* Card Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
              <h3 className="text-base font-bold text-white tracking-tight">
                Évolution du Chiffre d&apos;Affaires
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Courbe de croissance mensuelle des factures encaissées (FCFA)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-left sm:text-right">
              <span className="text-[11px] text-slate-400 uppercase tracking-wider block">
                Total Novembre (Record)
              </span>
              <span className="text-base sm:text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
                5 600 000 FCFA
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shadow-glow-emerald">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+32%</span>
            </div>
          </div>
        </div>

        {/* Interactive SVG Curve Chart */}
        <div className="relative w-full pt-2 pb-4 z-10">
          {/* Active tooltip when hovering point */}
          {hoveredPoint && (
            <div
              className="absolute -top-1 pointer-events-none transform -translate-x-1/2 transition-all duration-150 z-20"
              style={{ left: `${(hoveredPoint.x / 600) * 100}%` }}
            >
              <div className="bg-[#1A2130] text-white text-xs py-1.5 px-3 rounded-xl border border-blue-400/30 shadow-[0_4px_20px_rgba(0,0,0,0.5)] flex flex-col items-center gap-0.5 whitespace-nowrap">
                <span className="text-[10px] text-slate-400 font-medium">
                  {hoveredPoint.month}
                </span>
                <span className="font-extrabold text-blue-400 font-mono">
                  {formatFCFA(hoveredPoint.amount)}
                </span>
                <span className="text-[10px] text-emerald-400 font-semibold">
                  Progression : {hoveredPoint.growth}
                </span>
              </div>
            </div>
          )}

          <div className="w-full h-52 sm:h-60">
            <svg
              viewBox="0 0 600 200"
              className="w-full h-full overflow-visible"
              preserveAspectRatio="none"
            >
              <defs>
                {/* Gradient for area under curve */}
                <linearGradient id="revenueAreaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity="0.35" />
                  <stop offset="60%" stopColor="#10B981" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#090B0E" stopOpacity="0.0" />
                </linearGradient>

                {/* Gradient for the main curve stroke */}
                <linearGradient id="revenueStrokeGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="60%" stopColor="#60A5FA" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>

                {/* Glow filter for the curve */}
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Horizontal Reference Grid Lines */}
              <g className="stroke-white/5" strokeDasharray="4 4" strokeWidth="1">
                <line x1="30" y1="30" x2="570" y2="30" />
                <line x1="30" y1="80" x2="570" y2="80" />
                <line x1="30" y1="130" x2="570" y2="130" />
                <line x1="30" y1="180" x2="570" y2="180" />
              </g>

              {/* Y Axis Legend values */}
              <g className="fill-slate-500 text-[10px] font-mono">
                <text x="5" y="34">6M</text>
                <text x="5" y="84">4M</text>
                <text x="5" y="134">2M</text>
                <text x="5" y="184">0</text>
              </g>

              {/* Filled Area under Curve */}
              <path d={areaPath} fill="url(#revenueAreaGradient)" />

              {/* Glow backdrop for curve line */}
              <path
                d={curvePath}
                fill="none"
                stroke="url(#revenueStrokeGradient)"
                strokeWidth="4"
                filter="url(#glow)"
                opacity="0.75"
              />

              {/* Main Crisp Curve Line */}
              <path
                d={curvePath}
                fill="none"
                stroke="url(#revenueStrokeGradient)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Interactive Data Points */}
              {dataPoints.map((point, index) => {
                const isHovered = hoveredPoint?.month === point.month;
                const isLast = index === dataPoints.length - 1;

                return (
                  <g
                    key={point.month}
                    className="cursor-pointer group"
                    onMouseEnter={() => setHoveredPoint(point)}
                    onMouseLeave={() => setHoveredPoint(null)}
                  >
                    {/* Pulsing ring for latest record point (Nov) */}
                    {isLast && (
                      <circle
                        cx={point.x}
                        cy={point.y}
                        r="10"
                        className="fill-emerald-400/20 animate-ping"
                      />
                    )}

                    {/* Outer hover ring */}
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r={isHovered ? "8" : "5"}
                      className={`transition-all duration-200 ${
                        isHovered
                          ? "fill-emerald-400 stroke-white stroke-2 shadow-[0_0_15px_rgba(16,185,129,1)]"
                          : isLast
                          ? "fill-emerald-400 stroke-[#12161E] stroke-2"
                          : "fill-blue-500 stroke-[#12161E] stroke-2"
                      }`}
                    />

                    {/* Center core */}
                    <circle
                      cx={point.x}
                      cy={point.y}
                      r="2"
                      className="fill-white pointer-events-none"
                    />

                    {/* Month Label below the axis */}
                    <text
                      x={point.x}
                      y="198"
                      textAnchor="middle"
                      className={`text-[11px] font-medium transition-colors ${
                        isHovered || isLast
                          ? "fill-emerald-400 font-bold"
                          : "fill-slate-400"
                      }`}
                    >
                      {point.shortMonth}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Card Footer Legend & Indicators */}
        <div className="pt-3 border-t border-white/5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 z-10">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-1 rounded-full bg-gradient-to-r from-blue-500 to-emerald-400" />
              <span className="text-slate-300">Courbe de croissance nette</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-slate-400">Pic d&apos;activité : Novembre</span>
            </div>
          </div>
          <span className="text-emerald-400/90 font-medium">
            +3 200 000 FCFA générés sur les 6 derniers mois
          </span>
        </div>
      </div>

      {/* Quick Summary Card & Conformité Fiscale */}
      <div className="rounded-2xl bg-gradient-to-b from-[#131822] to-[#0E121A] border border-white/5 p-5 sm:p-6 shadow-card flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">
              Profil Fiscal
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-glow-emerald">
              Conforme UEMOA
            </span>
          </div>

          <div className="mt-4 p-4 rounded-xl bg-[#181E2A] border border-white/5 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Régime fiscal</span>
              <span className="font-semibold text-slate-200">{settings.taxRegime}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Taux TVA appliqué</span>
              <span className="font-bold text-blue-400">
                {Number(settings.defaultTaxRate).toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">TVA collectée (Nov)</span>
              <span className="font-mono font-bold text-white">1 008 000 FCFA</span>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>Avis de performance</span>
            </div>
            <div className="text-[11px] text-slate-300 bg-white/5 rounded-xl p-3 border border-white/5 leading-relaxed">
              La croissance est en hausse continue depuis août grâce aux contrats récurrents. Pensez à relancer la facture de <strong>Sahara Logistics</strong> (échéance dépassée).
            </div>
          </div>
        </div>

        <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <span>RCCM: {settings.rccm}</span>
          <span>NIF: {settings.nif}</span>
        </div>
      </div>
    </div>
  );
}
