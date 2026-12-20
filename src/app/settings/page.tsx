"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Building2,
  Landmark,
  Mail,
  Phone,
  MapPin,
  Save,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  Upload,
  Trash2,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Eye,
  KeyRound,
  FileText,
  CreditCard,
  X,
} from "lucide-react";
import { useApp } from "@/lib/context/app-context";
import { Button } from "@/components/ui/button";
import { CountrySelect } from "@/components/ui/country-select";
import { CompanySettings } from "@/types";

export default function SettingsPage() {
  const {
    settings,
    userRole,
    isAdmin,
    updateSettings,
    resetSettings,
    uploadCompanyLogo,
    lockAsRole,
    unlockAdmin,
  } = useApp();

  const [formState, setFormState] = useState<CompanySettings>(settings);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync form when context settings finish loading or reset
  useEffect(() => {
    setFormState(settings);
  }, [settings]);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const handleChange = <K extends keyof CompanySettings>(
    field: K,
    value: CompanySettings[K]
  ) => {
    if (!isAdmin) return;
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isAdmin) {
      showToast(
        "error",
        "Action refusée : seul l'administrateur peut modifier le logo."
      );
      return;
    }

    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("error", "Veuillez sélectionner une image valide (PNG, JPG, SVG).");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      showToast("error", "Le logo ne doit pas dépasser 2 Mo.");
      return;
    }

    const res = await uploadCompanyLogo(file);
    if (res.success && res.url) {
      setFormState((prev) => ({ ...prev, companyLogo: res.url! }));
      showToast("success", "Logo enregistré sur Supabase Storage !");
    } else {
      showToast("error", res.error || "Erreur lors de l'envoi du logo.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      showToast(
        "error",
        "Accès refusé : seul l'administrateur du site peut enregistrer ces paramètres."
      );
      return;
    }

    if (!formState.companyName.trim()) {
      showToast("error", "La raison sociale de l'entreprise est obligatoire.");
      return;
    }

    if (formState.adminPin.trim().length < 4) {
      showToast(
        "error",
        "Le code PIN administrateur doit contenir au moins 4 caractères."
      );
      return;
    }

    const result = await updateSettings(formState);
    if (result.success) {
      showToast(
        "success",
        "Tous les paramètres de l'entreprise ont été enregistrés sur Supabase !"
      );
    } else {
      showToast("error", result.error || "Erreur lors de la sauvegarde.");
    }
  };

  const handleReset = async () => {
    if (!isAdmin) {
      showToast(
        "error",
        "Accès refusé : seul l'administrateur peut réinitialiser les paramètres."
      );
      return;
    }
    const result = await resetSettings();
    if (result.success) {
      showToast("success", "Paramètres réinitialisés aux valeurs par défaut.");
    } else {
      showToast("error", result.error || "Erreur lors de la réinitialisation.");
    }
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = unlockAdmin(pinInput);
    if (res.success) {
      setShowUnlockModal(false);
      setPinInput("");
      setPinError(null);
      showToast("success", "Mode Administrateur activé. Vous pouvez tout modifier.");
    } else {
      setPinError(res.error || "Code PIN invalide.");
    }
  };

  const roleLabels = {
    admin: "Administrateur du site",
    client: "Client (Lecture seule)",
    third_party: "Tierce personne (Lecture seule)",
  };

  const inputBaseClass = isAdmin
    ? "w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
    : "w-full bg-[#10141C] border border-white/5 rounded-xl px-3.5 py-2.5 text-sm text-slate-400 cursor-not-allowed opacity-75";

  return (
    <div className="space-y-6 pb-16 max-w-5xl mx-auto">
      {/* Header & Role Privilege Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-2">
            {isAdmin ? (
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-rose-400" />
            )}
            <span>Contrôle d&apos;accès : {roleLabels[userRole]}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Paramètres de l&apos;Entreprise
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Personnalisez l&apos;identité, la fiscalité, la facturation et la sécurité de votre espace iziFacture.
          </p>
        </div>

        {/* Role Control Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {isAdmin ? (
            <>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  lockAsRole("client");
                  showToast(
                    "error",
                    "Basculé en vue Client : les paramètres sont maintenant verrouillés."
                  );
                }}
                className="gap-1.5 text-xs"
              >
                <Eye className="w-3.5 h-3.5 text-amber-400" />
                <span>Tester vue Client</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  lockAsRole("third_party");
                  showToast(
                    "error",
                    "Basculé en vue Tierce personne : modifications bloquées."
                  );
                }}
                className="gap-1.5 text-xs"
              >
                <Lock className="w-3.5 h-3.5 text-rose-400" />
                <span>Verrouiller (Tiers)</span>
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => {
                setPinError(null);
                setPinInput("");
                setShowUnlockModal(true);
              }}
              className="gap-2"
            >
              <Unlock className="w-4 h-4" />
              <span>Connexion Administrateur</span>
            </Button>
          )}
        </div>
      </div>

      {/* Strict Restriction Banner for Clients & Third Parties */}
      {!isAdmin && (
        <div className="rounded-2xl bg-rose-500/10 border border-rose-500/20 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_0_20px_rgba(239,68,68,0.12)]">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center flex-shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-rose-300">
                Accès en lecture seule — Privilège Administrateur requis
              </h2>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Les clients et tierces personnes ne sont pas autorisés à modifier les paramètres du site. Tous les champs et boutons d&apos;édition sont désactivés pour protéger la configuration de l&apos;entreprise.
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

      {/* Toast Notification */}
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

      {/* Settings Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* SECTION 1: Identité & Logo */}
        <div className="rounded-2xl bg-[#12161E] border border-white/5 p-5 sm:p-6 shadow-card space-y-6 transition-all duration-300 hover:border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/5">
            <div className="flex items-center gap-4">
              {formState.companyLogo ? (
                <div className="w-16 h-16 rounded-2xl overflow-hidden border border-blue-400/30 shadow-glow-blue bg-[#090B0E] flex-shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={formState.companyLogo}
                    alt="Logo entreprise"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white text-xl font-extrabold border border-blue-400/30 shadow-glow-blue flex-shrink-0">
                  {formState.companyInitials || "ND"}
                </div>
              )}

              <div className="min-w-0">
                <h3 className="text-base font-bold text-white truncate">
                  {formState.companyName || "Votre Entreprise"}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 truncate">
                  {formState.companyTagline || "Slogan ou secteur d'activité"}
                </p>

                {isAdmin ? (
                  <div className="mt-2.5 flex items-center gap-3 flex-wrap">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Changer le logo</span>
                    </button>
                    {formState.companyLogo && (
                      <button
                        type="button"
                        onClick={() => handleChange("companyLogo", null)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400 hover:text-rose-300 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Supprimer</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-slate-500">
                    <Lock className="w-3 h-3" /> Logo verrouillé
                  </span>
                )}
              </div>
            </div>

            <div className="text-xs text-slate-400 bg-[#181D26] px-3 py-2 rounded-xl border border-white/5 self-start sm:self-center">
              Identité affichée sur toutes les factures & PDF
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Building2 className="w-4 h-4 text-blue-400" />
            <h2>Identité & Coordonnées de l&apos;Entreprise</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 block">
                Raison Sociale *
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={formState.companyName}
                onChange={(e) => handleChange("companyName", e.target.value)}
                className={inputBaseClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 block">
                Initiales du badge (si pas de logo)
              </label>
              <input
                type="text"
                maxLength={3}
                disabled={!isAdmin}
                value={formState.companyInitials}
                onChange={(e) =>
                  handleChange("companyInitials", e.target.value.toUpperCase())
                }
                className={`${inputBaseClass} font-mono uppercase`}
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-slate-300 block">
                Activité / Slogan
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={formState.companyTagline}
                onChange={(e) => handleChange("companyTagline", e.target.value)}
                className={inputBaseClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-blue-400" />
                <span>Email professionnel</span>
              </label>
              <input
                type="email"
                disabled={!isAdmin}
                value={formState.companyEmail}
                onChange={(e) => handleChange("companyEmail", e.target.value)}
                className={inputBaseClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>Téléphone</span>
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={formState.companyPhone}
                onChange={(e) => handleChange("companyPhone", e.target.value)}
                className={inputBaseClass}
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                <span>Adresse complète</span>
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={formState.companyAddress}
                onChange={(e) => handleChange("companyAddress", e.target.value)}
                className={inputBaseClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 block">Ville</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={formState.companyCity}
                onChange={(e) => handleChange("companyCity", e.target.value)}
                className={inputBaseClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 block">Pays</label>
              <CountrySelect
                disabled={!isAdmin}
                value={formState.companyCountry}
                onChange={(val) => handleChange("companyCountry", val)}
                className={inputBaseClass}
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: Fiscalité & Mentions Légales */}
        <div className="rounded-2xl bg-[#12161E] border border-white/5 p-5 sm:p-6 shadow-card space-y-5 transition-all duration-300 hover:border-white/10">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Landmark className="w-4 h-4 text-emerald-400" />
            <h2>Fiscalité & Mentions Légales (UEMOA / OHADA)</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 block">
                NIF (Numéro d&apos;Identification Fiscale)
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={formState.nif}
                onChange={(e) => handleChange("nif", e.target.value)}
                className={`${inputBaseClass} font-mono`}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 block">
                RCCM (Registre du Commerce)
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={formState.rccm}
                onChange={(e) => handleChange("rccm", e.target.value)}
                className={`${inputBaseClass} font-mono`}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 block">
                Régime fiscal
              </label>
              <select
                disabled={!isAdmin}
                value={formState.taxRegime}
                onChange={(e) => handleChange("taxRegime", e.target.value)}
                className={inputBaseClass}
              >
                <option value="Réel Simplifié">Réel Simplifié</option>
                <option value="Réel Normal">Réel Normal</option>
                <option value="Régime Synthétique / Micro-Entreprise">
                  Régime Synthétique / Micro-Entreprise
                </option>
                <option value="Exonéré de TVA">Exonéré de TVA</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 block">
                Taux de TVA par défaut (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                disabled={!isAdmin}
                value={formState.defaultTaxRate}
                onChange={(e) =>
                  handleChange(
                    "defaultTaxRate",
                    Math.max(0, Math.min(100, Number(e.target.value)))
                  )
                }
                className={`${inputBaseClass} font-mono`}
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: Préférences de Facturation & Paiement */}
        <div className="rounded-2xl bg-[#12161E] border border-white/5 p-5 sm:p-6 shadow-card space-y-5 transition-all duration-300 hover:border-white/10">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <FileText className="w-4 h-4 text-blue-400" />
            <h2>Préférences de Facturation & Encaissement</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 block">
                Préfixe des factures
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={formState.invoicePrefix}
                onChange={(e) => handleChange("invoicePrefix", e.target.value)}
                className={`${inputBaseClass} font-mono`}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 block">
                Devise principale
              </label>
              <select
                disabled={!isAdmin}
                value={formState.currency}
                onChange={(e) => handleChange("currency", e.target.value)}
                className={inputBaseClass}
              >
                <option value="XOF">FCFA (XOF - Afrique de l&apos;Ouest)</option>
                <option value="XAF">FCFA (XAF - Afrique Centrale)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-indigo-400" />
                <span>RIB / IBAN Bancaire</span>
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={formState.bankRib}
                onChange={(e) => handleChange("bankRib", e.target.value)}
                className={`${inputBaseClass} font-mono`}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300 block">
                Numéro Mobile Money (Wave / Orange Money)
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                value={formState.mobileMoneyNumber}
                onChange={(e) =>
                  handleChange("mobileMoneyNumber", e.target.value)
                }
                className={`${inputBaseClass} font-mono`}
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-medium text-slate-300 block">
                Conditions de paiement par défaut
              </label>
              <textarea
                rows={2}
                disabled={!isAdmin}
                value={formState.defaultTerms}
                onChange={(e) => handleChange("defaultTerms", e.target.value)}
                className={inputBaseClass}
              />
            </div>
          </div>
        </div>

        {/* SECTION 4: Sécurité Administrateur */}
        <div className="rounded-2xl bg-[#12161E] border border-white/5 p-5 sm:p-6 shadow-card space-y-4 transition-all duration-300 hover:border-white/10">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <KeyRound className="w-4 h-4 text-amber-400" />
            <h2>Sécurité & Code PIN Administrateur</h2>
          </div>
          <p className="text-xs text-slate-400">
            Ce code PIN protège les paramètres contre toute modification par un client ou une tierce personne.
          </p>

          <div className="max-w-xs space-y-1.5">
            <label className="text-xs font-medium text-slate-300 block">
              Code PIN Administrateur (min. 4 caractères)
            </label>
            <input
              type={isAdmin ? "text" : "password"}
              disabled={!isAdmin}
              value={isAdmin ? formState.adminPin : "••••"}
              onChange={(e) => handleChange("adminPin", e.target.value)}
              className={`${inputBaseClass} font-mono tracking-widest`}
            />
          </div>
        </div>

        {/* Action Footer */}
        <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
          {isAdmin ? (
            <>
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleReset}
                className="gap-2 w-full sm:w-auto"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Réinitialiser par défaut</span>
              </Button>

              <Button
                type="submit"
                variant="primary"
                size="md"
                className="gap-2 w-full sm:w-auto"
              >
                <Save className="w-4 h-4" />
                <span>Enregistrer les modifications</span>
              </Button>
            </>
          ) : (
            <div className="w-full rounded-xl bg-[#12161E] border border-white/5 p-3.5 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <Lock className="w-3.5 h-3.5 text-rose-400" />
              <span>
                Modification désactivée — Connectez-vous en tant qu&apos;Administrateur pour éditer ces paramètres.
              </span>
            </div>
          )}
        </div>
      </form>

      {/* Admin Unlock Modal */}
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
                    Code PIN requis pour modifier les paramètres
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
                  Entrez le code PIN administrateur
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
