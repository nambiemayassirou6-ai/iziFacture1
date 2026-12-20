"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Save,
  Send,
  Calendar,
  ArrowLeft,
  CheckCircle,
  FileText,
} from "lucide-react";
import { useApp } from "@/lib/context/app-context";
import { Button } from "@/components/ui/button";
import { formatFCFA } from "@/lib/utils/formatters";
import { Invoice, InvoiceItem, InvoiceStatus } from "@/types";

interface InvoiceEditorProps {
  initialInvoice?: Invoice;
}

export function InvoiceEditor({ initialInvoice }: InvoiceEditorProps) {
  const router = useRouter();
  const { clients, products, settings, addInvoice, updateInvoice } = useApp();
  const isEditMode = Boolean(initialInvoice);

  const todayFormatted = useMemo(
    () =>
      new Intl.DateTimeFormat("fr-FR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(new Date()),
    []
  );

  const defaultDueDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(d);
  }, []);

  const matchedClient = useMemo(() => {
    if (!initialInvoice) return clients[0];
    return clients.find(
      (c) => c.name.toLowerCase() === initialInvoice.clientName.toLowerCase()
    );
  }, [clients, initialInvoice]);

  const [invoiceNumber, setInvoiceNumber] = useState(
    initialInvoice?.invoiceNumber ||
      `${settings.invoicePrefix || "FAC-2026-"}00${Math.floor(Math.random() * 90) + 10}`
  );
  const [selectedClientId, setSelectedClientId] = useState(
    initialInvoice ? (matchedClient ? matchedClient.id : "custom") : clients[0]?.id || "custom"
  );
  const [customClientName, setCustomClientName] = useState(
    initialInvoice && !matchedClient ? initialInvoice.clientName : ""
  );
  const [customClientEmail, setCustomClientEmail] = useState(
    initialInvoice && !matchedClient ? initialInvoice.clientEmail : ""
  );
  const [issueDate, setIssueDate] = useState(
    initialInvoice?.issueDate || todayFormatted
  );
  const [dueDate, setDueDate] = useState(
    initialInvoice?.dueDate || defaultDueDate
  );
  const [projectName, setProjectName] = useState(
    initialInvoice?.project || "Développement Plateforme & Intégration"
  );
  const [status, setStatus] = useState<InvoiceStatus>(
    initialInvoice?.status || "draft"
  );
  const [terms, setTerms] = useState(
    initialInvoice?.terms || settings.defaultTerms
  );

  const defaultTax = Number(settings.defaultTaxRate ?? 18);

  const [items, setItems] = useState<InvoiceItem[]>(
    initialInvoice?.items?.length
      ? initialInvoice.items
      : [
          {
            id: "item-1",
            description: "Conception UI/UX & Architecture Front-End Next.js",
            quantity: 1,
            unitPrice: 1500000,
            taxRate: defaultTax,
            taxAmount: 1500000 * (defaultTax / 100),
            total: 1500000 * (1 + defaultTax / 100),
          },
          {
            id: "item-2",
            description: "Intégration API & Base de données PostgreSQL",
            quantity: 1,
            unitPrice: 1000000,
            taxRate: defaultTax,
            taxAmount: 1000000 * (defaultTax / 100),
            total: 1000000 * (1 + defaultTax / 100),
          },
        ]
  );

  // Sync default terms/tax and optional ?productId= in create mode
  useEffect(() => {
    if (!isEditMode) {
      setTerms(settings.defaultTerms);

      const urlParams = new URLSearchParams(window.location.search);
      const productId = urlParams.get("productId");
      if (productId) {
        const foundProd = products.find((p) => p.id === productId);
        if (foundProd) {
          const rate =
            foundProd.useDefaultTax !== false
              ? Number(settings.defaultTaxRate)
              : Number(foundProd.taxRate);
          setProjectName(foundProd.name);
          setItems([
            {
              id: `item-${Date.now()}`,
              description: `${foundProd.name}${
                foundProd.description ? ` — ${foundProd.description}` : ""
              }`,
              quantity: 1,
              unitPrice: foundProd.price,
              taxRate: rate,
              taxAmount: foundProd.price * (rate / 100),
              total: foundProd.price * (1 + rate / 100),
            },
          ]);
          return;
        }
      }

      // Otherwise ensure default items inherit latest defaultTaxRate
      setItems((prev) =>
        prev.map((item) => {
          const lineSub = item.quantity * item.unitPrice;
          const lineTax = lineSub * (defaultTax / 100);
          return {
            ...item,
            taxRate: defaultTax,
            taxAmount: lineTax,
            total: lineSub + lineTax,
          };
        })
      );
    }
  }, [isEditMode, settings.defaultTerms, settings.defaultTaxRate, defaultTax, products]);

  const [showPreview, setShowPreview] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  const currentClient = useMemo(() => {
    const found = clients.find((c) => c.id === selectedClientId);
    if (found) return found;
    return {
      id: "custom",
      name: customClientName || "Client Partenaire",
      email: customClientEmail || "client@entreprise.com",
      phone: "+225 00 00 00 00",
      address: "Zone Commerciale",
      city: settings.companyCity || "Abidjan",
      country: settings.companyCountry || "Côte d'Ivoire",
      totalInvoiced: 0,
      invoicesCount: 0,
    };
  }, [
    clients,
    selectedClientId,
    customClientName,
    customClientEmail,
    settings.companyCity,
    settings.companyCountry,
  ]);

  const { subtotal, taxTotal, total } = useMemo(() => {
    let sub = 0;
    let tax = 0;
    items.forEach((item) => {
      const lineSub = (item.quantity || 0) * (item.unitPrice || 0);
      const rate = item.taxRate ?? defaultTax;
      const lineTax = lineSub * (rate / 100);
      sub += lineSub;
      tax += lineTax;
    });
    return {
      subtotal: sub,
      taxTotal: tax,
      total: sub + tax,
    };
  }, [items, defaultTax]);

  const handleAddItem = () => {
    const newItem: InvoiceItem = {
      id: `item-${Date.now()}`,
      description: "Nouvelle prestation ou produit",
      quantity: 1,
      unitPrice: 250000,
      taxRate: defaultTax,
      taxAmount: 250000 * (defaultTax / 100),
      total: 250000 * (1 + defaultTax / 100),
    };
    setItems([...items, newItem]);
  };

  const handleAddFromCatalog = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    const rate =
      prod.useDefaultTax !== false
        ? Number(settings.defaultTaxRate)
        : Number(prod.taxRate);
    const newItem: InvoiceItem = {
      id: `item-${Date.now()}`,
      description: `${prod.name}${prod.description ? ` — ${prod.description}` : ""}`,
      quantity: 1,
      unitPrice: prod.price,
      taxRate: rate,
      taxAmount: prod.price * (rate / 100),
      total: prod.price * (1 + rate / 100),
    };
    setItems((prev) => [...prev, newItem]);
  };

  const handleUpdateItem = (
    id: string,
    field: keyof InvoiceItem,
    value: string | number
  ) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        const updated = { ...item, [field]: value };
        const q = field === "quantity" ? Number(value) : item.quantity;
        const p = field === "unitPrice" ? Number(value) : item.unitPrice;
        const r = field === "taxRate" ? Number(value) : item.taxRate;

        const lineSub = q * p;
        const lineTax = lineSub * (r / 100);

        return {
          ...updated,
          quantity: q,
          unitPrice: p,
          taxRate: r,
          taxAmount: lineTax,
          total: lineSub + lineTax,
        };
      })
    );
  };

  const handleDeleteItem = (id: string) => {
    if (items.length <= 1) return;
    setItems(items.filter((item) => item.id !== id));
  };

  const handleSave = async (targetStatus?: InvoiceStatus) => {
    setIsSubmitting(true);
    const finalStatus = targetStatus ?? status;

    if (isEditMode && initialInvoice) {
      const res = await updateInvoice(initialInvoice.id, {
        invoiceNumber,
        clientName: currentClient.name,
        clientEmail: currentClient.email,
        issueDate,
        dueDate,
        project: projectName,
        items,
        subtotal,
        taxTotal,
        total,
        status: finalStatus,
        currency: settings.currency || "XOF",
        terms,
      });

      if (res.success) {
        setNotification(`Facture ${invoiceNumber} modifiée avec succès !`);
        setTimeout(() => {
          router.push(`/invoices/${initialInvoice.id}`);
        }, 500);
      } else {
        setIsSubmitting(false);
      }
    } else {
      const newInv = await addInvoice({
        invoiceNumber,
        clientName: currentClient.name,
        clientEmail: currentClient.email,
        issueDate,
        dueDate,
        project: projectName,
        items,
        subtotal,
        taxTotal,
        total,
        status: finalStatus,
        currency: settings.currency || "XOF",
        terms,
      });

      if (newInv) {
        setNotification(
          finalStatus === "draft"
            ? "Facture sauvegardée sur Supabase (brouillon) !"
            : "Facture enregistrée et marquée comme envoyée !"
        );

        setTimeout(() => {
          router.push(`/invoices/${newInv.id}`);
        }, 500);
      } else {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
        <div className="flex items-center gap-3">
          <Link
            href={isEditMode && initialInvoice ? `/invoices/${initialInvoice.id}` : "/invoices"}
            className="p-2 rounded-xl bg-[#12161E] border border-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              {isEditMode
                ? `Modifier la facture ${invoiceNumber}`
                : "Créer une nouvelle facture"}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Modifiez les champs à gauche, l&apos;aperçu s&apos;actualise en temps réel
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
            className="inline-flex"
          >
            {showPreview ? (
              <>
                <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                <span>Masquer l&apos;aperçu</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-blue-400" />
                <span>Afficher l&apos;aperçu</span>
              </>
            )}
          </Button>

          {isEditMode ? (
            <>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
                className="bg-[#181D26] border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="draft">Brouillon</option>
                <option value="sent">Envoyée</option>
                <option value="paid">Payée</option>
                <option value="overdue">En retard</option>
              </select>

              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => handleSave()}
                disabled={isSubmitting}
                className="gap-2"
              >
                <Save className="w-4 h-4" />
                <span>Enregistrer les modifications</span>
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => handleSave("draft")}
                disabled={isSubmitting}
              >
                <Save className="w-4 h-4 text-slate-300" />
                <span>Sauvegarder brouillon</span>
              </Button>

              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => handleSave("sent")}
                disabled={isSubmitting}
                className="gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Envoyer la facture</span>
              </Button>
            </>
          )}
        </div>
      </div>

      {notification && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center gap-2 shadow-glow-emerald">
          <CheckCircle className="w-4 h-4" />
          <span>{notification}</span>
        </div>
      )}

      {/* Main Grid : Form (Left) + Live Preview (Right) */}
      <div
        className={`grid gap-6 items-start ${
          showPreview ? "grid-cols-1 lg:grid-cols-12" : "grid-cols-1 max-w-4xl mx-auto"
        }`}
      >
        {/* ================= LEFT COLUMN: FORM ================= */}
        <div
          className={`space-y-6 ${
            showPreview ? "lg:col-span-7 xl:col-span-7" : "w-full"
          }`}
        >
          {/* Card: Invoice Details */}
          <div className="rounded-2xl bg-[#12161E] border border-white/5 p-5 sm:p-6 shadow-card space-y-5">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-400" />
              Informations Générales
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Invoice Number */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">
                  Numéro de facture
                </label>
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                />
              </div>

              {/* Client Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">
                  Sélection du Client
                </label>
                <select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id} className="bg-[#181D26] text-white">
                      {c.name} ({c.city})
                    </option>
                  ))}
                  <option value="custom" className="bg-[#181D26] text-white">
                    + Autre client personnalisé...
                  </option>
                </select>
              </div>

              {selectedClientId === "custom" && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-300 block">
                      Nom du client
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Ivoire Digital Consulting"
                      value={customClientName}
                      onChange={(e) => setCustomClientName(e.target.value)}
                      className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-300 block">
                      Email du client
                    </label>
                    <input
                      type="email"
                      placeholder="contact@ivoiredigital.ci"
                      value={customClientEmail}
                      onChange={(e) => setCustomClientEmail(e.target.value)}
                      className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>
                </>
              )}

              {/* Issue Date */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">
                  Date d&apos;émission (DD/MM/YYYY)
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full bg-[#181D26] border border-white/10 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              </div>

              {/* Due Date */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">
                  Date d&apos;échéance (DD/MM/YYYY)
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-[#181D26] border border-white/10 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              </div>
            </div>

            {/* Project / Service Description */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 block">
                Objet / Intitulé de la mission
              </label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Ex: Conception Application Mobile & Dashboard"
                className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
          </div>

          {/* Card: Dynamic Billing Items */}
          <div className="rounded-2xl bg-[#12161E] border border-white/5 p-5 sm:p-6 shadow-card space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-white/5">
              <div>
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">
                  Lignes de Facturation
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Calcul automatique de la TVA ({defaultTax}%) par ligne
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {products.length > 0 && (
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddFromCatalog(e.target.value);
                      }
                    }}
                    className="bg-[#181D26] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    <option value="" disabled>
                      + Depuis le catalogue...
                    </option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id} className="bg-[#181D26] text-white">
                        {p.name} ({formatFCFA(p.price)})
                      </option>
                    ))}
                  </select>
                )}

                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleAddItem}
                  className="gap-1.5 text-xs text-blue-400 hover:text-white self-start sm:self-auto"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ajouter un article</span>
                </Button>
              </div>
            </div>

            {/* Items List */}
            <div className="space-y-3.5">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-[#181D26] border border-white/5 hover:border-white/10 transition-colors space-y-3 group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-slate-400">
                      #{String(index + 1).padStart(2, "0")}
                    </span>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id)}
                        className="text-slate-400 hover:text-rose-400 p-1 rounded-lg hover:bg-rose-500/10 transition-colors"
                        title="Supprimer cette ligne"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Description */}
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">
                      Description de la prestation / article
                    </label>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) =>
                        handleUpdateItem(item.id, "description", e.target.value)
                      }
                      placeholder="Description détaillée..."
                      className="w-full bg-[#12161E] border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>

                  {/* Pricing Fields */}
                  <div className="grid grid-cols-12 gap-3 items-end">
                    <div className="col-span-5">
                      <label className="text-[11px] text-slate-400 block mb-1">
                        Prix unitaire (FCFA)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={item.unitPrice}
                        onChange={(e) =>
                          handleUpdateItem(
                            item.id,
                            "unitPrice",
                            Math.max(0, Number(e.target.value))
                          )
                        }
                        className="w-full bg-[#12161E] border border-white/10 rounded-xl px-3 py-2 text-sm text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      />
                    </div>

                    <div className="col-span-3">
                      <label className="text-[11px] text-slate-400 block mb-1">
                        Qté
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) =>
                          handleUpdateItem(
                            item.id,
                            "quantity",
                            Math.max(1, Number(e.target.value))
                          )
                        }
                        className="w-full bg-[#12161E] border border-white/10 rounded-xl px-3 py-2 text-sm text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      />
                    </div>

                    <div className="col-span-4">
                      <label className="text-[11px] text-slate-400 block mb-1">
                        TVA (%)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.5"
                        value={item.taxRate}
                        onChange={(e) =>
                          handleUpdateItem(
                            item.id,
                            "taxRate",
                            Math.max(0, Math.min(100, Number(e.target.value)))
                          )
                        }
                        className="w-full bg-[#12161E] border border-white/10 rounded-xl px-3 py-2 text-xs text-blue-400 font-mono font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      />
                    </div>
                  </div>

                  {/* Line Total preview */}
                  <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Total ligne TTC :</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {formatFCFA(item.total)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Terms and Conditions */}
            <div className="pt-3 space-y-1.5">
              <label className="text-xs font-medium text-slate-300 block">
                Modalités et conditions de règlement
              </label>
              <textarea
                rows={2}
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
          </div>
        </div>

        {/* ================= RIGHT COLUMN: LIVE PREVIEW (InvoPilot Style) ================= */}
        {showPreview && (
          <div className="lg:col-span-5 xl:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Eye className="w-3.5 h-3.5 text-blue-400" />
                Aperçu Direct de la Facture
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold animate-pulse">
                Temps Réel
              </span>
            </div>

            {/* Document Preview Card */}
            <div className="rounded-2xl bg-[#11151D] border border-white/10 shadow-2xl overflow-hidden relative">
              {/* Top Gradient Banner Header */}
              <div className="p-5 sm:p-6 bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-[#12161E] border-b border-white/10 relative">
                <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-bl from-white/10 to-transparent pointer-events-none" />

                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {settings.companyLogo ? (
                      <div className="w-9 h-9 rounded-lg overflow-hidden border border-blue-400/30 flex-shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={settings.companyLogo}
                          alt={settings.companyName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-blue-500/20 border border-blue-400/30 flex items-center justify-center flex-shrink-0">
                        <div className="grid grid-cols-2 gap-0.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                          <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                        </div>
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-extrabold text-white text-sm sm:text-base tracking-tight font-mono truncate">
                        {invoiceNumber || "FAC-XXXX-XXXX"}
                      </h3>
                      <p className="text-xs text-blue-300 font-medium truncate">
                        {projectName || "Prestation de services"}
                      </p>
                    </div>
                  </div>

                  <div className="text-right text-[11px] font-mono text-slate-300 flex-shrink-0">
                    <div>
                      Émission : <span className="text-white font-semibold">{issueDate}</span>
                    </div>
                    <div>
                      Échéance :{" "}
                      <span className="text-emerald-400 font-semibold">{dueDate}</span>
                    </div>
                  </div>
                </div>

                {/* From / Billed To Section */}
                <div className="grid grid-cols-2 gap-4 mt-6 pt-4 border-t border-white/10 text-xs">
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                      Émetteur (De)
                    </span>
                    <p className="font-bold text-white mt-0.5 truncate">
                      {settings.companyName}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {settings.companyEmail}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {settings.companyCity}, {settings.companyCountry}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                      Destinataire (À)
                    </span>
                    <p className="font-bold text-white mt-0.5 truncate">
                      {currentClient.name}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {currentClient.email}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {currentClient.city}, {currentClient.country}
                    </p>
                  </div>
                </div>
              </div>

              {/* Items Table in Preview */}
              <div className="p-5 space-y-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400 text-[10px] uppercase tracking-wider font-semibold">
                        <th className="pb-2">Description</th>
                        <th className="pb-2 text-center">Qté</th>
                        <th className="pb-2 text-right">P.U</th>
                        <th className="pb-2 text-right">Total HT</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {items.map((item, idx) => (
                        <tr key={idx} className="text-slate-300">
                          <td className="py-2.5 pr-2">
                            <p className="font-medium text-white truncate max-w-[140px]">
                              {item.description || "Article"}
                            </p>
                            <span className="text-[10px] text-slate-400">
                              TVA {item.taxRate ?? defaultTax}%
                            </span>
                          </td>
                          <td className="py-2.5 text-center font-mono">
                            {item.quantity}
                          </td>
                          <td className="py-2.5 text-right font-mono text-slate-400 whitespace-nowrap">
                            {formatFCFA(item.unitPrice)}
                          </td>
                          <td className="py-2.5 text-right font-mono font-semibold text-white whitespace-nowrap">
                            {formatFCFA(item.quantity * item.unitPrice)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Subtotals & Final Amount Box */}
                <div className="pt-3 border-t border-white/10 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Sous-total HT</span>
                    <span className="font-mono text-slate-200">{formatFCFA(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>TVA ({defaultTax}% standard)</span>
                    <span className="font-mono text-blue-400">{formatFCFA(taxTotal)}</span>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex justify-between items-center">
                    <span className="font-bold text-white text-sm">Total Général TTC</span>
                    <span className="font-black font-mono text-base text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-emerald-400">
                      {formatFCFA(total)}
                    </span>
                  </div>
                </div>

                {/* Terms and conditions footnote */}
                <div className="pt-3 border-t border-white/5 text-[10px] text-slate-400 space-y-1">
                  <span className="font-bold text-slate-300 uppercase tracking-wider block">
                    Modalités de règlement
                  </span>
                  <p className="leading-relaxed">{terms}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
