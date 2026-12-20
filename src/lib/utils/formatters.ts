import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formate un montant en Franc CFA (FCFA)
 * Exemple: 1250000 -> "1 250 000 FCFA"
 */
export function formatFCFA(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(rounded);

  return `${formatted} FCFA`;
}

/**
 * Formate ou valide une date au format jour/mois/année (DD/MM/YYYY)
 */
export function formatDate(dateString: string): string {
  if (!dateString) return "-";
  // Si c'est déjà DD/MM/YYYY, on le retourne
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
    return dateString;
  }
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(d);
  } catch {
    return dateString;
  }
}
