"use client";

import React, { useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Printer,
  Send,
  Trash2,
  CheckCircle,
  Clock,
  FileEdit,
  Building,
  Mail,
  Phone,
  MapPin,
  Calendar,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/lib/context/app-context";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { formatFCFA, formatDate } from "@/lib/utils/formatters";
import { InvoiceStatus } from "@/types";

export default function InvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const invoiceId = params?.id as string;
  const { invoices, updateInvoice, deleteInvoice, clients, settings } = useApp();

  const invoice = useMemo(() => {
    return invoices.find((inv) => inv.id === invoiceId);
  }, [invoices, invoiceId]);

  const [notification, setNotification] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Client details
  const clientInfo = useMemo(() => {
    const found = clients.find(
      (c) => c.name.toLowerCase() === invoice?.clientName?.toLowerCase()
    );
    return (
      found || {
        name: invoice?.clientName || "Client Partenaire",
        email: invoice?.clientEmail || "client@entreprise.com",
        phone: "+225 07 00 00 00 00",
        address: "Zone d'activités",
        city: "Abidjan",
        country: "Côte d'Ivoire",
      }
    );
  }, [clients, invoice]);

  if (!invoice) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="text-slate-400">Facture introuvable.</p>
        <Link href="/invoices">
          <Button variant="secondary">Retour aux factures</Button>
        </Link>
      </div>
    );
  }

  const handleStatusChange = async (newStatus: InvoiceStatus) => {
    await updateInvoice(invoice.id, { status: newStatus });
    setNotification(`Statut de la facture mis à jour : ${newStatus.toUpperCase()}`);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleDelete = async () => {
    await deleteInvoice(invoice.id);
    router.push("/invoices");
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSendEmail = async () => {
    await handleStatusChange("sent");
    setNotification(
      `Facture envoyée avec succès par email à ${clientInfo.email} !`
    );
    setTimeout(() => setNotification(null), 3500);
  };

  return (
    <div className="space-y-6 pb-16 max-w-5xl mx-auto">
      {/* Top Bar Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/invoices"
            className="p-2 rounded-xl bg-[#12161E] border border-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight font-mono">
                {invoice.invoiceNumber}
              </h1>
              <StatusBadge status={invoice.status} />
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Émise le {formatDate(invoice.issueDate)} · Échéance le{" "}
              {formatDate(invoice.dueDate)}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Quick Status Switcher */}
          <select
            value={invoice.status}
            onChange={(e) =>
              handleStatusChange(e.target.value as InvoiceStatus)
            }
            className="bg-[#181D26] border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          >
            <option value="draft">Brouillon</option>
            <option value="sent">Envoyée</option>
            <option value="paid">Payée</option>
            <option value="overdue">En retard</option>
          </select>

          <Link href={`/invoices/${invoice.id}/edit`}>
            <Button variant="secondary" size="sm" className="gap-1.5">
              <FileEdit className="w-3.5 h-3.5 text-blue-400" />
              <span>Modifier</span>
            </Button>
          </Link>

          <Button
            variant="secondary"
            size="sm"
            onClick={handlePrint}
            className="gap-1.5"
            title="Imprimer ou enregistrer en PDF"
          >
            <Printer className="w-3.5 h-3.5 text-slate-300" />
            <span>Imprimer / PDF</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handleSendEmail}
            className="gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Envoyer au client</span>
          </Button>

          <button
            onClick={() => setShowDeleteModal(true)}
            className="p-2.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20 transition-colors"
            title="Supprimer la facture"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center gap-2 shadow-glow-emerald">
          <CheckCircle className="w-4 h-4" />
          <span>{notification}</span>
        </div>
      )}

      {/* ================= INVOICE DOCUMENT PAPER CARD ================= */}
      <div className="rounded-2xl bg-[#11151E] border border-white/10 shadow-2xl overflow-hidden print:border-none print:shadow-none print:bg-white print:text-black">
        {/* Header Ribbon & Issuer Info */}
        <div className="p-6 sm:p-8 bg-gradient-to-r from-blue-950/50 via-indigo-950/40 to-[#12161E] border-b border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
            {/* Company Details */}
            <div className="flex items-start gap-4">
              {settings.companyLogo ? (
                <div className="w-12 h-12 rounded-2xl overflow-hidden border border-blue-400/30 shadow-glow-blue flex-shrink-0 bg-[#0A0D12]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={settings.companyLogo}
                    alt={settings.companyName}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-emerald-400 p-0.5 shadow-glow-blue flex-shrink-0">
                  <div className="w-full h-full bg-[#0A0D12] rounded-[14px] flex items-center justify-center">
                    <div className="grid grid-cols-2 gap-1">
                      <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                      <div className="w-2 h-2 rounded-full bg-indigo-400"></div>
                      <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                      <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                    </div>
                  </div>
                </div>
              )}
              <div>
                <h2 className="font-extrabold text-xl text-white tracking-tight">
                  {settings.companyName}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  RCCM : {settings.rccm} · NIF : {settings.nif}
                </p>
                <p className="text-xs text-slate-400">
                  {settings.companyAddress}, {settings.companyCity} · {settings.companyCountry}
                </p>
                <p className="text-xs text-slate-400">
                  Email : {settings.companyEmail} · Tél : {settings.companyPhone}
                </p>
              </div>
            </div>

            {/* Invoice Meta Box */}
            <div className="text-left sm:text-right space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-widest text-blue-400 bg-blue-500/10 px-2.5 py-0.5 rounded-full border border-blue-500/20">
                FACTURE OFFICIELLE
              </span>
              <h3 className="text-2xl font-black text-white font-mono tracking-tight mt-1">
                {invoice.invoiceNumber}
              </h3>
              <p className="text-xs text-slate-300 font-medium">
                Objet : {invoice.project}
              </p>
              <div className="pt-2 text-xs text-slate-400 font-mono space-y-0.5">
                <div>Date d&apos;émission : <strong className="text-white">{formatDate(invoice.issueDate)}</strong></div>
                <div>Date d&apos;échéance : <strong className="text-emerald-400">{formatDate(invoice.dueDate)}</strong></div>
              </div>
            </div>
          </div>

          {/* Client Billed-To Grid */}
          <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">
                Facturé À (Client)
              </span>
              <h4 className="text-base font-bold text-white">{clientInfo.name}</h4>
              <p className="text-xs text-slate-300 mt-1">{clientInfo.address}</p>
              <p className="text-xs text-slate-400">
                {clientInfo.city}, {clientInfo.country}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Email : {clientInfo.email} · Tél : {clientInfo.phone}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">
                  Statut & Modalités de Paiement
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <StatusBadge status={invoice.status} />
                  <span className="text-xs text-slate-300">
                    {invoice.status === "paid"
                      ? "Règlement reçu avec succès"
                      : "En attente de virement"}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Devise applicable : <strong>Franc CFA ({settings.currency})</strong> · Régime TVA ({settings.defaultTaxRate}%)
              </p>
            </div>
          </div>
        </div>

        {/* ================= ITEMS TABLE ================= */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 text-xs uppercase tracking-wider font-semibold">
                  <th className="py-3 px-3">#</th>
                  <th className="py-3 px-3">Description de la prestation</th>
                  <th className="py-3 px-3 text-center">Quantité</th>
                  <th className="py-3 px-3 text-right">Prix Unitaire (HT)</th>
                  <th className="py-3 px-3 text-center">TVA</th>
                  <th className="py-3 px-3 text-right">Total HT</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {invoice.items.map((item, index) => (
                  <tr key={item.id || index} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-3 font-mono text-xs text-slate-500">
                      {String(index + 1).padStart(2, "0")}
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-semibold text-white">{item.description}</p>
                      <span className="text-[11px] text-slate-400">
                        Prestation de service certifiée
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono text-xs">
                      {item.quantity}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs text-slate-300">
                      {formatFCFA(item.unitPrice)}
                    </td>
                    <td className="py-3.5 px-3 text-center font-mono text-xs text-blue-400">
                      {item.taxRate || 18}%
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs font-bold text-white">
                      {formatFCFA(item.quantity * item.unitPrice)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ================= TOTALS SUMMARY BLOCK ================= */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 pt-6 border-t border-white/10">
            {/* Legal terms */}
            <div className="max-w-md space-y-1.5 text-xs text-slate-400">
              <span className="font-bold text-slate-300 uppercase tracking-wider text-[11px] block">
                Conditions de paiement & Coordonnées Bancaires
              </span>
              <p className="leading-relaxed">
                {invoice.terms || settings.defaultTerms} RIB : {settings.bankRib}.
                Paiement Mobile Money accepté : Wave Business / Orange Money au {settings.mobileMoneyNumber}.
              </p>
            </div>

            {/* Calculations Box */}
            <div className="w-full sm:w-80 rounded-xl bg-white/5 border border-white/10 p-4 space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Sous-total Hors Taxes (HT)</span>
                <span className="font-mono text-slate-200 font-semibold">
                  {formatFCFA(invoice.subtotal)}
                </span>
              </div>

              <div className="flex justify-between text-slate-400">
                <span>TVA Collectée (18% UEMOA)</span>
                <span className="font-mono text-blue-400 font-semibold">
                  {formatFCFA(invoice.taxTotal)}
                </span>
              </div>

              <div className="pt-2.5 border-t border-white/10 flex justify-between items-center">
                <span className="font-extrabold text-white text-sm">
                  TOTAL GÉNÉRAL (TTC)
                </span>
                <span className="font-black font-mono text-lg text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-emerald-400">
                  {formatFCFA(invoice.total)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Guarantee Stamp */}
        <div className="p-4 bg-[#0A0D12] border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-2">
          <span>
            Document généré électroniquement via <strong>iziFacture</strong> · Conforme aux normes OHADA / UEMOA.
          </span>
          <span className="font-mono text-slate-400">
            ID: {invoice.id}
          </span>
        </div>
      </div>

      {/* ================= DELETE CONFIRMATION MODAL ================= */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="rounded-2xl bg-[#12161E] border border-white/10 p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-white">
                Supprimer la facture {invoice.invoiceNumber} ?
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Êtes-vous sûr de vouloir supprimer cette facture ? Cette action est irréversible et supprimera également les lignes associées.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                variant="secondary"
                size="md"
                onClick={() => setShowDeleteModal(false)}
              >
                Annuler
              </Button>
              <Button
                variant="danger"
                size="md"
                onClick={handleDelete}
              >
                Oui, supprimer définitivement
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
