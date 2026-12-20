import React from "react";
import { cn } from "@/lib/utils/formatters";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "emerald";
  size?: "sm" | "md" | "lg" | "icon";
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center font-medium transition-all duration-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#090B0E] disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]";

  const variants = {
    primary:
      "bg-primary text-white hover:bg-primary-hover shadow-glow-blue border border-blue-400/30 focus:ring-blue-500",
    secondary:
      "bg-[#181D26] text-slate-200 hover:bg-[#202734] border border-white/10 hover:border-white/20 focus:ring-slate-400",
    outline:
      "bg-transparent text-slate-300 hover:bg-white/5 border border-white/10 hover:border-white/20 hover:text-white",
    ghost:
      "bg-transparent text-slate-400 hover:text-white hover:bg-white/5 focus:ring-slate-400",
    danger:
      "bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 focus:ring-rose-500",
    emerald:
      "bg-emerald-600 hover:bg-emerald-500 text-white shadow-glow-emerald border border-emerald-400/30 focus:ring-emerald-500",
  };

  const sizes = {
    sm: "text-xs px-3 py-1.5 gap-1.5",
    md: "text-sm px-4 py-2.5 gap-2",
    lg: "text-base px-5 py-3 gap-2.5",
    icon: "p-2.5",
  };

  return (
    <button
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}
