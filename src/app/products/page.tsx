"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Package,
  Plus,
  Edit2,
  Trash2,
  X,
  Lock,
  Unlock,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  KeyRound,
  Search,
  FilePlus2,
} from "lucide-react";
import { useApp } from "@/lib/context/app-context";
import { Button } from "@/components/ui/button";
import { formatFCFA } from "@/lib/utils/formatters";
import { Product } from "@/types";

const UNIT_OPTIONS = [
  "forfait",
  "mission",
  "sprint",
  "mois",
  "heure",
  "jour",
  "unité",
];

export default function ProductsPage() {
  const {
    products,
    settings,
    isAdmin,
    userRole,
    addProduct,
    updateProduct,
    deleteProduct,
    unlockAdmin,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);

  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number>(250000);
  const [unit, setUnit] = useState("forfait");
  const [useDefaultTax, setUseDefaultTax] = useState(true);
  const [customTaxRate, setCustomTaxRate] = useState<number>(
    Number(settings.defaultTaxRate)
  );

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const getEffectiveTaxRate = (p: Product) => {
    return p.useDefaultTax !== false
      ? Number(settings.defaultTaxRate)
      : Number(p.taxRate);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.unit.toLowerCase().includes(q)
    );
  }, [products, searchQuery]);

  const handleOpenAdd = () => {
    if (!isAdmin) {
      showToast(
        "error",
        "Accès refusé : seul l'administrateur du site peut ajouter un service."
      );
      return;
    }
    setEditingProduct(null);
    setName("");
    setDescription("");
    setPrice(250000);
    setUnit("forfait");
    setUseDefaultTax(true);
    setCustomTaxRate(Number(settings.defaultTaxRate));
    setShowModal(true);
  };

  const handleOpenEdit = (product: Product) => {
    if (!isAdmin) {
      showToast(
        "error",
        "Accès refusé : seul l'administrateur du site peut modifier un service."
      );
      return;
    }
    setEditingProduct(product);
    setName(product.name);
    setDescription(product.description);
    setPrice(product.price);
    setUnit(product.unit);
    setUseDefaultTax(product.useDefaultTax !== false);
    setCustomTaxRate(getEffectiveTaxRate(product));
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      showToast(
        "error",
        "Accès refusé : seul l'administrateur peut enregistrer un service."
      );
      return;
    }

    if (!name.trim()) {
      showToast("error", "Le nom du service est obligatoire.");
      return;
    }

    const effectiveRate = useDefaultTax
      ? Number(settings.defaultTaxRate)
      : Number(customTaxRate);

    if (editingProduct) {
      const res = await updateProduct(editingProduct.id, {
        name: name.trim(),
        description: description.trim(),
        price: Math.max(0, Number(price)),
        unit,
        useDefaultTax,
        taxRate: effectiveRate,
      });
      if (res.success) {
        showToast("success", `Service "${name}" mis à jour sur Supabase !`);
        setShowModal(false);
      } else {
        showToast("error", res.error || "Erreur lors de la mise à jour.");
      }
    } else {
      const res = await addProduct({
        name: name.trim(),
        description: description.trim(),
        price: Math.max(0, Number(price)),
        unit,
        useDefaultTax,
        taxRate: effectiveRate,
      });
      if (res.success) {
        showToast("success", `Nouveau service "${name}" enregistré sur Supabase !`);
        setShowModal(false);
      } else {
        showToast("error", res.error || "Erreur lors de l'ajout.");
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    const res = await deleteProduct(deletingProduct.id);
    if (res.success) {
      showToast("success", `Service "${deletingProduct.name}" supprimé.`);
    } else {
      showToast("error", res.error || "Suppression refusée.");
    }
    setDeletingProduct(null);
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = unlockAdmin(pinInput);
    if (res.success) {
      setShowUnlockModal(false);
      setPinInput("");
      setPinError(null);
      showToast(
        "success",
        "Mode Administrateur activé. Vous pouvez gérer les services."
      );
    } else {
      setPinError(res.error || "Code PIN incorrect.");
    }
  };

  const modalTaxRate = useDefaultTax
    ? Number(settings.defaultTaxRate)
    : Number(customTaxRate);
  const modalPriceTTC = Math.round(price * (1 + modalTaxRate / 100));

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
              {isAdmin ? (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-rose-400" />
              )}
              <span>
                {isAdmin
                  ? "Gestion Administrateur"
                  : `Mode Lecture seule (${userRole === "client" ? "Client" : "Tiers"})`}
              </span>
            </span>

            <Link
              href="/settings"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold hover:bg-emerald-500/20 transition-colors"
              title="Modifier le taux de TVA dans les paramètres"
            >
              <span>TVA Paramètres : {settings.defaultTaxRate}%</span>
            </Link>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Services & Produits
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Catalogue de vos prestations récurrentes pour facturer en un clic.
          </p>
        </div>

        {isAdmin ? (
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={handleOpenAdd}
            className="gap-2 font-semibold self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Ajouter un service</span>
          </Button>
        ) : (
          <Button
            type="button"
            variant="secondary"
            size="md"
            onClick={() => {
              setPinError(null);
              setPinInput("");
              setShowUnlockModal(true);
            }}
            className="gap-2 self-start sm:self-auto"
          >
            <Lock className="w-4 h-4 text-rose-400" />
            <span>Réservé à l&apos;Admin</span>
          </Button>
        )}
      </div>

      {/* Admin Restriction Banner for non-admin */}
      {!isAdmin && (
        <div className="rounded-2xl bg-rose-500/10 border border-rose-500/20 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_0_20px_rgba(239,68,68,0.12)]">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center flex-shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-rose-300">
                Catalogue protégé — Privilège Administrateur requis
              </h2>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                L&apos;ajout, la modification et la suppression de services & produits sont exclusivement réservés à l&apos;administrateur du site.
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={() => {
              setPinError(null);
              setPinInput("");
              setShowUnlockModal(true);
            }}
            className="whitespace-nowrap flex-shrink-0"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Déverrouiller (Admin)</span>
          </Button>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            toast.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400 shadow-glow-emerald"
              : "bg-rose-500/10 border-rose-500/20 text-rose-400 shadow-[0_0_12px_rgba(239,68,68,0.15)]"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Search Bar */}
      <div className="rounded-2xl bg-[#12161E] border border-white/5 p-4 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un service ou produit..."
            className="w-full bg-[#181D26] border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </div>
        <span className="text-xs text-slate-400">
          {filteredProducts.length} service(s) disponible(s)
        </span>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl bg-[#12161E] border border-white/5 p-12 text-center space-y-3">
          <Package className="w-10 h-10 text-slate-500 mx-auto" />
          <p className="text-sm text-slate-400">
            Aucun service trouvé pour cette recherche.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filteredProducts.map((p) => {
            const effectiveTax = getEffectiveTaxRate(p);
            const priceTTC = Math.round(p.price * (1 + effectiveTax / 100));

            return (
              <div
                key={p.id}
                className="rounded-2xl bg-[#12161E] border border-white/5 p-5 sm:p-6 shadow-card hover:border-white/10 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      <Package className="w-5 h-5" />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 font-semibold">
                        TVA {effectiveTax}%
                      </span>

                      {isAdmin && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(p)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                            title="Modifier ce service"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingProduct(p)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                            title="Supprimer ce service"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <h3 className="font-bold text-base text-white mt-3.5">
                    {p.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {p.description || "Aucune description renseignée."}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-white/5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs text-slate-400 capitalize block">
                      Par {p.unit}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      TTC : <strong className="text-emerald-400">{formatFCFA(priceTTC)}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-base font-extrabold font-mono text-white">
                      {formatFCFA(p.price)}
                    </span>
                    <Link
                      href={`/invoices/new?productId=${p.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-xl bg-[#181D26] border border-white/10 text-blue-400 hover:bg-blue-600 hover:text-white hover:border-blue-400/30 transition-all"
                      title="Créer une facture avec ce service"
                    >
                      <FilePlus2 className="w-3.5 h-3.5" />
                      <span>Facturer</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================= ADD / EDIT SERVICE MODAL (ADMIN ONLY) ================= */}
      {showModal && isAdmin && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="rounded-2xl bg-[#12161E] border border-white/10 p-6 max-w-lg w-full shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {editingProduct
                      ? "Modifier le service / produit"
                      : "Fiche d'ajout de service"}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Modification réservée à l&apos;administrateur
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">
                  Nom du service ou produit *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Développement Site E-commerce"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">
                  Description de la prestation
                </label>
                <textarea
                  rows={2}
                  placeholder="Détails de la prestation incluse..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300 block">
                    Prix unitaire HT (FCFA) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={price}
                    onChange={(e) =>
                      setPrice(Math.max(0, Number(e.target.value)))
                    }
                    className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300 block">
                    Unité de facturation
                  </label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    {UNIT_OPTIONS.map((u) => (
                      <option key={u} value={u} className="bg-[#181D26] text-white">
                        {u.charAt(0).toUpperCase() + u.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* TVA Sync Option */}
              <div className="p-3.5 rounded-xl bg-[#181D26] border border-white/10 space-y-3">
                <label className="flex items-center gap-2.5 cursor-pointer text-xs text-slate-200 font-medium">
                  <input
                    type="checkbox"
                    checked={useDefaultTax}
                    onChange={(e) => setUseDefaultTax(e.target.checked)}
                    className="w-4 h-4 rounded border-white/20 bg-[#12161E] text-blue-600 focus:ring-blue-500"
                  />
                  <span>
                    Appliquer automatiquement la TVA des paramètres ({settings.defaultTaxRate}%)
                  </span>
                </label>

                {!useDefaultTax && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-300 block">
                      Taux de TVA personnalisé (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={customTaxRate}
                      onChange={(e) =>
                        setCustomTaxRate(
                          Math.max(0, Math.min(100, Number(e.target.value)))
                        )
                      }
                      className="w-full bg-[#12161E] border border-white/10 rounded-xl px-3.5 py-2 text-sm text-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>
                )}

                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    Aperçu TTC (TVA {modalTaxRate}%) :
                  </span>
                  <span className="font-mono font-extrabold text-emerald-400">
                    {formatFCFA(modalPriceTTC)}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-white/5 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setShowModal(false)}
                >
                  Annuler
                </Button>
                <Button type="submit" variant="primary" size="md">
                  {editingProduct ? "Enregistrer" : "Ajouter le service"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= DELETE CONFIRMATION MODAL ================= */}
      {deletingProduct && isAdmin && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="rounded-2xl bg-[#12161E] border border-white/10 p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-white">
                Supprimer ce service ?
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Voulez-vous vraiment supprimer{" "}
                <strong className="text-slate-200">{deletingProduct.name}</strong> du catalogue ?
              </p>
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => setDeletingProduct(null)}
              >
                Annuler
              </Button>
              <Button
                type="button"
                variant="danger"
                size="md"
                onClick={handleConfirmDelete}
              >
                Oui, supprimer
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ADMIN UNLOCK MODAL ================= */}
      {showUnlockModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="rounded-2xl bg-[#12161E] border border-white/10 p-6 max-w-md w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Accès Administrateur
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Code PIN requis pour gérer le catalogue
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowUnlockModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUnlockSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">
                  Code PIN administrateur
                </label>
                <input
                  type="password"
                  autoFocus
                  placeholder="••••"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError(null);
                  }}
                  className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
                {pinError && (
                  <p className="text-xs text-rose-400 font-medium">{pinError}</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setShowUnlockModal(false)}
                >
                  Annuler
                </Button>
                <Button type="submit" variant="primary" size="md">
                  <Unlock className="w-4 h-4" />
                  <span>Déverrouiller</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
