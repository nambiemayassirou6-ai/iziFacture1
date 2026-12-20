import React from "react";
import { cn } from "@/lib/utils/formatters";
import { InvoiceStatus } from "@/types";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status?: InvoiceStatus;
  children?: React.ReactNode;
}

export function StatusBadge({ status, className }: { status: InvoiceStatus; className?: string }) {
  const config = {
    paid: {
      label: "Payée",
      dot: "bg-emerald-400",
      classes: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.15)]",
    },
    sent: {
      label: "Envoyée",
      dot: "bg-amber-400",
      classes: "bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_12px_rgba(245,158,11,0.15)]",
    },
    draft: {
      label: "Brouillon",
      dot: "bg-slate-400",
      classes: "bg-slate-500/10 text-slate-300 border-slate-500/20",
    },
    overdue: {
      label: "En retard",
      dot: "bg-rose-400",
      classes: "bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-[0_0_12px_rgba(239,68,68,0.15)]",
    },
  }[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border backdrop-blur-sm transition-colors",
        config.classes,
        className
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full animate-pulse", config.dot)} />
      {config.label}
    </span>
  );
}

export function Badge({ children, className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-white/5 text-slate-300 border border-white/10",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
