"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  UserPlus,
  Search,
  Mail,
  Phone,
  MapPin,
  FileText,
  DollarSign,
  Edit2,
  Trash2,
  X,
  Plus,
  Sparkles,
  CheckCircle,
} from "lucide-react";
import { useApp } from "@/lib/context/app-context";
import { Button } from "@/components/ui/button";
import { CountrySelect } from "@/components/ui/country-select";
import { formatFCFA } from "@/lib/utils/formatters";
import { Client } from "@/types";

export default function ClientsPage() {
  const { clients, addClient, updateClient, deleteClient } = useApp();

  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("search");
    if (q) setSearchQuery(q);
  }, []);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Abidjan");
  const [country, setCountry] = useState("Côte d'Ivoire");

  // Filter clients
  const filteredClients = useMemo(() => {
    return clients.filter((c) => {
      const q = searchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        c.phone.includes(q)
      );
    });
  }, [clients, searchQuery]);

  // Overall client metrics
  const totalVolume = useMemo(() => {
    return clients.reduce((acc, c) => acc + c.totalInvoiced, 0);
  }, [clients]);

  const handleOpenAdd = () => {
    setEditingClient(null);
    setName("");
    setEmail("");
    setPhone("");
    setAddress("");
    setCity("Abidjan");
    setCountry("Côte d'Ivoire");
    setShowAddModal(true);
  };

  const handleOpenEdit = (client: Client) => {
    setEditingClient(client);
    setName(client.name);
    setEmail(client.email);
    setPhone(client.phone);
    setAddress(client.address);
    setCity(client.city);
    setCountry(client.country);
    setShowAddModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingClient) {
      await updateClient(editingClient.id, {
        name,
        email,
        phone,
        address,
        city,
        country,
      });
      setNotification(`Client "${name}" mis à jour sur Supabase !`);
    } else {
      await addClient({
        name,
        email,
        phone,
        address,
        city,
        country,
      });
      setNotification(`Nouveau client "${name}" enregistré sur Supabase !`);
    }

    setShowAddModal(false);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleDelete = async (id: string, clientName: string) => {
    if (confirm(`Confirmez-vous la suppression du client "${clientName}" ?`)) {
      await deleteClient(id);
      setNotification(`Client "${clientName}" supprimé.`);
      setTimeout(() => setNotification(null), 3000);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Répertoire d&apos;Affaires & Partenaires</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Clients & Entreprises
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Gérez votre portefeuille clients en Afrique (UEMOA / CEMAC) et suivez leurs facturations.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={handleOpenAdd}
          className="gap-2 font-semibold"
        >
          <UserPlus className="w-4 h-4 stroke-[2.5]" />
          <span>Ajouter un client</span>
        </Button>
      </div>

      {notification && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center gap-2 shadow-glow-emerald">
          <CheckCircle className="w-4 h-4" />
          <span>{notification}</span>
        </div>
      )}

      {/* Quick Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#12161E] border border-white/5 p-4 shadow-card flex items-center justify-between">
          <div>
            <p className="text-xs uppercase font-medium text-slate-400">Total Clients</p>
            <h4 className="text-xl font-mono font-extrabold text-white mt-0.5">
              {clients.length} entreprises
            </h4>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shadow-glow-blue">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-[#12161E] border border-white/5 p-4 shadow-card flex items-center justify-between">
          <div>
            <p className="text-xs uppercase font-medium text-slate-400">Chiffre d&apos;affaires cumulé</p>
            <h4 className="text-xl font-mono font-extrabold text-emerald-400 mt-0.5">
              {formatFCFA(totalVolume)}
            </h4>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shadow-glow-emerald">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-2xl bg-[#12161E] border border-white/5 p-4 shadow-card flex items-center justify-between">
          <div>
            <p className="text-xs uppercase font-medium text-slate-400">Moyenne par client</p>
            <h4 className="text-xl font-mono font-extrabold text-indigo-400 mt-0.5">
              {formatFCFA(clients.length > 0 ? totalVolume / clients.length : 0)}
            </h4>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="rounded-2xl bg-[#12161E] border border-white/5 p-4 shadow-card flex items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Rechercher par nom, ville, email ou téléphone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#181D26] border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </div>
        <span className="text-xs text-slate-400 hidden sm:inline">
          {filteredClients.length} client(s) répertorié(s)
        </span>
      </div>

      {/* Clients Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredClients.map((client) => (
          <div
            key={client.id}
            className="rounded-2xl bg-[#12161E] border border-white/5 p-5 sm:p-6 shadow-card hover:border-white/10 transition-all duration-300 flex flex-col justify-between group"
          >
            <div>
              {/* Card Header */}
              <div className="flex items-start justify-between">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-blue-600/30 to-indigo-500/20 border border-white/10 flex items-center justify-center text-sm font-extrabold text-blue-300">
                  {client.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-slate-300">
                    {client.invoicesCount} facture(s)
                  </span>
                  <button
                    onClick={() => handleOpenEdit(client)}
                    className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
                    title="Modifier ce client"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(client.id, client.name)}
                    className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
                    title="Supprimer ce client"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Client Name & Address */}
              <h3 className="font-bold text-base text-white mt-3.5 truncate">
                {client.name}
              </h3>

              <div className="mt-3.5 space-y-2 text-xs text-slate-400">
                <div className="flex items-center gap-2 truncate">
                  <Mail className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                  <span className="truncate">{client.email || "Non renseigné"}</span>
                </div>
                <div className="flex items-center gap-2 truncate">
                  <Phone className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                  <span>{client.phone || "Non renseigné"}</span>
                </div>
                <div className="flex items-center gap-2 truncate">
                  <MapPin className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <span>
                    {client.address ? `${client.address}, ` : ""}
                    {client.city}, {client.country}
                  </span>
                </div>
              </div>
            </div>

            {/* Total Invoiced Footer */}
            <div className="mt-5 pt-3.5 border-t border-white/5 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">Total Facturé</span>
              <span className="font-mono font-extrabold text-sm text-emerald-400">
                {formatFCFA(client.totalInvoiced)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ================= ADD / EDIT MODAL ================= */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="rounded-2xl bg-[#12161E] border border-white/10 p-6 max-w-lg w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-blue-400" />
                <span>
                  {editingClient ? "Modifier le client" : "Ajouter un nouveau client"}
                </span>
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">
                  Nom ou Raison Sociale *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Afritech Solutions SARL"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300 block">
                    Email de contact
                  </label>
                  <input
                    type="email"
                    placeholder="contact@entreprise.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300 block">
                    Téléphone (avec indicatif)
                  </label>
                  <input
                    type="text"
                    placeholder="+225 07 00 11 22 33"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">
                  Adresse postale / Quartier
                </label>
                <input
                  type="text"
                  placeholder="Ex: Plateau, Boulevard de la République"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300 block">
                    Ville
                  </label>
                  <input
                    type="text"
                    placeholder="Abidjan, Dakar, Douala..."
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300 block">
                    Pays
                  </label>
                  <CountrySelect
                    value={country}
                    onChange={(val) => setCountry(val)}
                    className="w-full bg-[#181D26] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-white/5 flex items-center justify-end gap-2.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setShowAddModal(false)}
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                >
                  {editingClient ? "Enregistrer" : "Créer le client"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
