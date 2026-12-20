"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import type { User } from "@supabase/supabase-js";
import {
  Invoice,
  InvoiceItem,
  InvoiceStatus,
  Client,
  Product,
  CompanySettings,
  UserRole,
} from "@/types";
import {
  MOCK_INVOICES,
  MOCK_CLIENTS,
  MOCK_PRODUCTS,
  DEFAULT_SETTINGS,
} from "@/lib/data/mock-data";
import { createClient } from "@/lib/supabase/client";

interface ActionResult {
  success: boolean;
  error?: string;
}

interface AppContextType {
  user: User | null;
  isLoadingData: boolean;
  invoices: Invoice[];
  clients: Client[];
  products: Product[];
  settings: CompanySettings;
  userRole: UserRole;
  isAdmin: boolean;
  addInvoice: (invoice: Omit<Invoice, "id">) => Promise<Invoice | null>;
  updateInvoice: (id: string, updates: Partial<Invoice>) => Promise<ActionResult>;
  deleteInvoice: (id: string) => Promise<ActionResult>;
  addClient: (
    client: Omit<Client, "id" | "totalInvoiced" | "invoicesCount">
  ) => Promise<Client | null>;
  updateClient: (id: string, updates: Partial<Client>) => Promise<ActionResult>;
  deleteClient: (id: string) => Promise<ActionResult>;
  addProduct: (
    product: Omit<Product, "id">
  ) => Promise<ActionResult & { product?: Product }>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<ActionResult>;
  deleteProduct: (id: string) => Promise<ActionResult>;
  updateSettings: (updates: Partial<CompanySettings>) => Promise<ActionResult>;
  resetSettings: () => Promise<ActionResult>;
  uploadCompanyLogo: (
    file: File
  ) => Promise<ActionResult & { url?: string }>;
  seedDemoData: () => Promise<ActionResult>;
  lockAsRole: (role: "client" | "third_party") => void;
  unlockAdmin: (pin: string) => ActionResult;
  signOut: () => Promise<void>;
  refreshData: () => Promise<void>;
  getInvoice: (id: string) => Invoice | undefined;
  getClient: (id: string) => Client | undefined;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapDbSettings(row: any): CompanySettings {
  return {
    companyName: row.company_name ?? DEFAULT_SETTINGS.companyName,
    companyTagline: row.company_tagline ?? DEFAULT_SETTINGS.companyTagline,
    companyEmail: row.company_email ?? "",
    companyPhone: row.company_phone ?? "",
    companyAddress: row.company_address ?? "",
    companyCity: row.company_city ?? DEFAULT_SETTINGS.companyCity,
    companyCountry: row.company_country ?? DEFAULT_SETTINGS.companyCountry,
    companyLogo: row.company_logo_url ?? null,
    companyInitials: row.company_initials ?? "IZ",
    nif: row.nif ?? "",
    rccm: row.rccm ?? "",
    taxRegime: row.tax_regime ?? DEFAULT_SETTINGS.taxRegime,
    defaultTaxRate: Number(row.default_tax_rate ?? 18),
    currency: row.currency ?? "XOF",
    invoicePrefix: row.invoice_prefix ?? "FAC-2026-",
    defaultTerms: row.default_terms ?? DEFAULT_SETTINGS.defaultTerms,
    bankRib: row.bank_rib ?? "",
    mobileMoneyNumber: row.mobile_money_number ?? "",
    adminPin: row.admin_pin ?? "1234",
  };
}

function mapDbProduct(row: any): Product {
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    price: Number(row.price ?? 0),
    unit: row.unit ?? "forfait",
    taxRate: Number(row.tax_rate ?? 18),
    useDefaultTax: row.use_default_tax ?? true,
  };
}

function mapDbInvoice(row: any): Invoice {
  const rawItems = Array.isArray(row.invoice_items) ? row.invoice_items : [];
  const sortedItems = [...rawItems].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0)
  );
  const items: InvoiceItem[] = sortedItems.map((it) => ({
    id: it.id,
    description: it.description,
    quantity: Number(it.quantity ?? 1),
    unitPrice: Number(it.unit_price ?? 0),
    taxRate: Number(it.tax_rate ?? 18),
    taxAmount: Number(it.tax_amount ?? 0),
    total: Number(it.total ?? 0),
  }));

  return {
    id: row.id,
    invoiceNumber: row.invoice_number,
    clientName: row.client_name,
    clientEmail: row.client_email ?? "",
    issueDate: row.issue_date,
    dueDate: row.due_date,
    project: row.project ?? "",
    items,
    subtotal: Number(row.subtotal ?? 0),
    taxTotal: Number(row.tax_total ?? 0),
    total: Number(row.total ?? 0),
    status: (row.status as InvoiceStatus) || "draft",
    currency: row.currency ?? "XOF",
    terms: row.terms ?? "",
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export function AppProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);

  const [user, setUser] = useState<User | null>(null);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [rawClients, setRawClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<CompanySettings>(DEFAULT_SETTINGS);
  const [userRole, setUserRole] = useState<UserRole>("admin");

  const isAdmin = userRole === "admin";

  // Restore local role lock state
  useEffect(() => {
    try {
      const savedRole = localStorage.getItem("izifacture_role");
      if (
        savedRole === "admin" ||
        savedRole === "client" ||
        savedRole === "third_party"
      ) {
        setUserRole(savedRole);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("izifacture_role", userRole);
    } catch {
      // ignore
    }
  }, [userRole]);

  const loadUserData = useCallback(
    async (currentUser: User) => {
      setIsLoadingData(true);
      try {
        // 1. Ensure profile exists
        await supabase.from("profiles").upsert(
          {
            id: currentUser.id,
            email: currentUser.email ?? "",
            full_name:
              (currentUser.user_metadata?.full_name as string) ?? "",
          },
          { onConflict: "id" }
        );

        // 2. Fetch or initialize company_settings
        const { data: settingsRow } = await supabase
          .from("company_settings")
          .select("*")
          .eq("user_id", currentUser.id)
          .maybeSingle();

        if (settingsRow) {
          setSettings(mapDbSettings(settingsRow));
        } else {
          const companyName =
            (currentUser.user_metadata?.company_name as string) ||
            "Mon Entreprise SARL";
          const initials =
            companyName
              .replace(/[^a-zA-Z0-9]/g, "")
              .slice(0, 2)
              .toUpperCase() || "IZ";

          const { data: createdSettings } = await supabase
            .from("company_settings")
            .insert({
              user_id: currentUser.id,
              company_name: companyName,
              company_email: currentUser.email ?? "",
              company_initials: initials,
            })
            .select()
            .single();

          if (createdSettings) {
            setSettings(mapDbSettings(createdSettings));
          }
        }

        // 3. Fetch clients, products, invoices in parallel
        const [clientsRes, productsRes, invoicesRes] = await Promise.all([
          supabase
            .from("clients")
            .select("*")
            .eq("user_id", currentUser.id)
            .order("created_at", { ascending: false }),
          supabase
            .from("products")
            .select("*")
            .eq("user_id", currentUser.id)
            .order("created_at", { ascending: false }),
          supabase
            .from("invoices")
            .select("*, invoice_items(*)")
            .eq("user_id", currentUser.id)
            .order("created_at", { ascending: false }),
        ]);

        if (clientsRes.data) {
          setRawClients(
            clientsRes.data.map((c) => ({
              id: c.id,
              name: c.name,
              email: c.email ?? "",
              phone: c.phone ?? "",
              address: c.address ?? "",
              city: c.city ?? "",
              country: c.country ?? "Côte d'Ivoire",
              totalInvoiced: 0,
              invoicesCount: 0,
            }))
          );
        }

        if (productsRes.data) {
          setProducts(productsRes.data.map(mapDbProduct));
        }

        if (invoicesRes.data) {
          setInvoices(invoicesRes.data.map(mapDbInvoice));
        }
      } catch (err) {
        console.error("Erreur chargement Supabase:", err);
      } finally {
        setIsLoadingData(false);
      }
    },
    [supabase]
  );

  // Listen to Auth state
  useEffect(() => {
    let active = true;

    const init = async () => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!active) return;
      setUser(authUser);
      if (authUser) {
        await loadUserData(authUser);
      } else {
        setIsLoadingData(false);
      }
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        loadUserData(nextUser);
      } else {
        setInvoices([]);
        setRawClients([]);
        setProducts([]);
        setSettings(DEFAULT_SETTINGS);
        setIsLoadingData(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase, loadUserData]);

  // Compute live client metrics from invoices
  const clients: Client[] = useMemo(() => {
    return rawClients.map((c) => {
      const clientInvoices = invoices.filter(
        (inv) => inv.clientName.toLowerCase() === c.name.toLowerCase()
      );
      return {
        ...c,
        invoicesCount: clientInvoices.length,
        totalInvoiced: clientInvoices.reduce((acc, inv) => acc + inv.total, 0),
      };
    });
  }, [rawClients, invoices]);

  const refreshData = async () => {
    if (user) {
      await loadUserData(user);
    }
  };

  // ==================== INVOICES CRUD ====================
  const addInvoice = async (
    invoiceData: Omit<Invoice, "id">
  ): Promise<Invoice | null> => {
    if (!user) return null;

    const matchedClient = rawClients.find(
      (c) => c.name.toLowerCase() === invoiceData.clientName.toLowerCase()
    );

    const { data: insertedInv, error: invError } = await supabase
      .from("invoices")
      .insert({
        user_id: user.id,
        client_id: matchedClient?.id ?? null,
        invoice_number: invoiceData.invoiceNumber,
        client_name: invoiceData.clientName,
        client_email: invoiceData.clientEmail,
        issue_date: invoiceData.issueDate,
        due_date: invoiceData.dueDate,
        project: invoiceData.project,
        subtotal: invoiceData.subtotal,
        tax_total: invoiceData.taxTotal,
        total: invoiceData.total,
        status: invoiceData.status,
        currency: invoiceData.currency,
        terms: invoiceData.terms ?? "",
      })
      .select()
      .single();

    if (invError || !insertedInv) {
      console.error("Erreur création facture:", invError);
      return null;
    }

    const itemsPayload = invoiceData.items.map((item, idx) => ({
      invoice_id: insertedInv.id,
      user_id: user.id,
      position: idx,
      description: item.description,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      tax_rate: item.taxRate,
      tax_amount: item.taxAmount,
      total: item.total,
    }));

    const { data: insertedItems, error: itemsError } = await supabase
      .from("invoice_items")
      .insert(itemsPayload)
      .select();

    if (itemsError) {
      console.error("Erreur création lignes facture:", itemsError);
    }

    const fullInvoice = mapDbInvoice({
      ...insertedInv,
      invoice_items: insertedItems ?? [],
    });

    setInvoices((prev) => [fullInvoice, ...prev]);
    return fullInvoice;
  };

  const updateInvoice = async (
    id: string,
    updates: Partial<Invoice>
  ): Promise<ActionResult> => {
    if (!user) return { success: false, error: "Utilisateur non connecté." };

    const dbUpdates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (updates.invoiceNumber !== undefined)
      dbUpdates.invoice_number = updates.invoiceNumber;
    if (updates.clientName !== undefined) {
      dbUpdates.client_name = updates.clientName;
      const matched = rawClients.find(
        (c) => c.name.toLowerCase() === updates.clientName!.toLowerCase()
      );
      dbUpdates.client_id = matched?.id ?? null;
    }
    if (updates.clientEmail !== undefined)
      dbUpdates.client_email = updates.clientEmail;
    if (updates.issueDate !== undefined) dbUpdates.issue_date = updates.issueDate;
    if (updates.dueDate !== undefined) dbUpdates.due_date = updates.dueDate;
    if (updates.project !== undefined) dbUpdates.project = updates.project;
    if (updates.subtotal !== undefined) dbUpdates.subtotal = updates.subtotal;
    if (updates.taxTotal !== undefined) dbUpdates.tax_total = updates.taxTotal;
    if (updates.total !== undefined) dbUpdates.total = updates.total;
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    if (updates.currency !== undefined) dbUpdates.currency = updates.currency;
    if (updates.terms !== undefined) dbUpdates.terms = updates.terms;

    const { error } = await supabase
      .from("invoices")
      .update(dbUpdates)
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      return { success: false, error: error.message };
    }

    let finalItems = updates.items;
    if (updates.items) {
      await supabase
        .from("invoice_items")
        .delete()
        .eq("invoice_id", id)
        .eq("user_id", user.id);

      const itemsPayload = updates.items.map((item, idx) => ({
        invoice_id: id,
        user_id: user.id,
        position: idx,
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unitPrice,
        tax_rate: item.taxRate,
        tax_amount: item.taxAmount,
        total: item.total,
      }));

      const { data: newItems } = await supabase
        .from("invoice_items")
        .insert(itemsPayload)
        .select();

      if (newItems) {
        finalItems = newItems.map((it) => ({
          id: it.id,
          description: it.description,
          quantity: Number(it.quantity),
          unitPrice: Number(it.unit_price),
          taxRate: Number(it.tax_rate),
          taxAmount: Number(it.tax_amount),
          total: Number(it.total),
        }));
      }
    }

    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id
          ? { ...inv, ...updates, ...(finalItems ? { items: finalItems } : {}) }
          : inv
      )
    );
    return { success: true };
  };

  const deleteInvoice = async (id: string): Promise<ActionResult> => {
    if (!user) return { success: false, error: "Utilisateur non connecté." };

    const { error } = await supabase
      .from("invoices")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      return { success: false, error: error.message };
    }

    setInvoices((prev) => prev.filter((inv) => inv.id !== id));
    return { success: true };
  };

  // ==================== CLIENTS CRUD ====================
  const addClient = async (
    clientData: Omit<Client, "id" | "totalInvoiced" | "invoicesCount">
  ): Promise<Client | null> => {
    if (!user) return null;

    const { data, error } = await supabase
      .from("clients")
      .insert({
        user_id: user.id,
        name: clientData.name,
        email: clientData.email,
        phone: clientData.phone,
        address: clientData.address,
        city: clientData.city,
        country: clientData.country,
      })
      .select()
      .single();

    if (error || !data) {
      console.error("Erreur création client:", error);
      return null;
    }

    const newClient: Client = {
      id: data.id,
      name: data.name,
      email: data.email ?? "",
      phone: data.phone ?? "",
      address: data.address ?? "",
      city: data.city ?? "",
      country: data.country ?? "",
      totalInvoiced: 0,
      invoicesCount: 0,
    };

    setRawClients((prev) => [newClient, ...prev]);
    return newClient;
  };

  const updateClient = async (
    id: string,
    updates: Partial<Client>
  ): Promise<ActionResult> => {
    if (!user) return { success: false, error: "Utilisateur non connecté." };

    const { error } = await supabase
      .from("clients")
      .update({
        name: updates.name,
        email: updates.email,
        phone: updates.phone,
        address: updates.address,
        city: updates.city,
        country: updates.country,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      return { success: false, error: error.message };
    }

    setRawClients((prev) =>
      prev.map((cli) => (cli.id === id ? { ...cli, ...updates } : cli))
    );
    return { success: true };
  };

  const deleteClient = async (id: string): Promise<ActionResult> => {
    if (!user) return { success: false, error: "Utilisateur non connecté." };

    const { error } = await supabase
      .from("clients")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      return { success: false, error: error.message };
    }

    setRawClients((prev) => prev.filter((cli) => cli.id !== id));
    return { success: true };
  };

  // ==================== PRODUCTS CRUD (ADMIN-ONLY) ====================
  const addProduct = async (
    productData: Omit<Product, "id">
  ): Promise<ActionResult & { product?: Product }> => {
    if (userRole !== "admin") {
      return {
        success: false,
        error:
          "Action refusée : seul l'administrateur du site peut ajouter des services.",
      };
    }
    if (!user) return { success: false, error: "Utilisateur non connecté." };

    const { data, error } = await supabase
      .from("products")
      .insert({
        user_id: user.id,
        name: productData.name,
        description: productData.description,
        price: productData.price,
        unit: productData.unit,
        tax_rate: productData.taxRate,
        use_default_tax: productData.useDefaultTax ?? true,
      })
      .select()
      .single();

    if (error || !data) {
      return { success: false, error: error?.message ?? "Erreur création service." };
    }

    const newProduct = mapDbProduct(data);
    setProducts((prev) => [newProduct, ...prev]);
    return { success: true, product: newProduct };
  };

  const updateProduct = async (
    id: string,
    updates: Partial<Product>
  ): Promise<ActionResult> => {
    if (userRole !== "admin") {
      return {
        success: false,
        error:
          "Action refusée : seul l'administrateur du site peut modifier les services.",
      };
    }
    if (!user) return { success: false, error: "Utilisateur non connecté." };

    const dbUpdates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.description !== undefined)
      dbUpdates.description = updates.description;
    if (updates.price !== undefined) dbUpdates.price = updates.price;
    if (updates.unit !== undefined) dbUpdates.unit = updates.unit;
    if (updates.taxRate !== undefined) dbUpdates.tax_rate = updates.taxRate;
    if (updates.useDefaultTax !== undefined)
      dbUpdates.use_default_tax = updates.useDefaultTax;

    const { error } = await supabase
      .from("products")
      .update(dbUpdates)
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      return { success: false, error: error.message };
    }

    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
    return { success: true };
  };

  const deleteProduct = async (id: string): Promise<ActionResult> => {
    if (userRole !== "admin") {
      return {
        success: false,
        error:
          "Action refusée : seul l'administrateur du site peut supprimer des services.",
      };
    }
    if (!user) return { success: false, error: "Utilisateur non connecté." };

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      return { success: false, error: error.message };
    }

    setProducts((prev) => prev.filter((p) => p.id !== id));
    return { success: true };
  };

  // ==================== SETTINGS (ADMIN-ONLY) ====================
  const updateSettings = async (
    updates: Partial<CompanySettings>
  ): Promise<ActionResult> => {
    if (userRole !== "admin") {
      return {
        success: false,
        error:
          "Action refusée : seul l'administrateur du site est autorisé à modifier les paramètres.",
      };
    }
    if (!user) return { success: false, error: "Utilisateur non connecté." };

    const merged = { ...settings, ...updates };
    const taxChanged =
      updates.defaultTaxRate !== undefined &&
      Number(updates.defaultTaxRate) !== Number(settings.defaultTaxRate);

    const { error } = await supabase.from("company_settings").upsert(
      {
        user_id: user.id,
        company_name: merged.companyName,
        company_tagline: merged.companyTagline,
        company_email: merged.companyEmail,
        company_phone: merged.companyPhone,
        company_address: merged.companyAddress,
        company_city: merged.companyCity,
        company_country: merged.companyCountry,
        company_logo_url: merged.companyLogo,
        company_initials: merged.companyInitials,
        nif: merged.nif,
        rccm: merged.rccm,
        tax_regime: merged.taxRegime,
        default_tax_rate: merged.defaultTaxRate,
        currency: merged.currency,
        invoice_prefix: merged.invoicePrefix,
        default_terms: merged.defaultTerms,
        bank_rib: merged.bankRib,
        mobile_money_number: merged.mobileMoneyNumber,
        admin_pin: merged.adminPin,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

    if (error) {
      return { success: false, error: error.message };
    }

    setSettings(merged);

    if (taxChanged) {
      const nextTax = Number(updates.defaultTaxRate);
      await supabase
        .from("products")
        .update({ tax_rate: nextTax, updated_at: new Date().toISOString() })
        .eq("user_id", user.id)
        .eq("use_default_tax", true);

      setProducts((prevProducts) =>
        prevProducts.map((p) =>
          p.useDefaultTax !== false ? { ...p, taxRate: nextTax } : p
        )
      );
    }

    return { success: true };
  };

  const resetSettings = async (): Promise<ActionResult> => {
    return updateSettings(DEFAULT_SETTINGS);
  };

  const uploadCompanyLogo = async (
    file: File
  ): Promise<ActionResult & { url?: string }> => {
    if (userRole !== "admin") {
      return {
        success: false,
        error: "Action refusée : seul l'administrateur peut modifier le logo.",
      };
    }
    if (!user) return { success: false, error: "Utilisateur non connecté." };

    const ext = file.name.split(".").pop()?.toLowerCase() || "png";
    const filePath = `${user.id}/logo-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("company-logos")
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      return { success: false, error: uploadError.message };
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("company-logos").getPublicUrl(filePath);

    const res = await updateSettings({ companyLogo: publicUrl });
    if (!res.success) return res;

    return { success: true, url: publicUrl };
  };

  // ==================== DEMO SEED & ROLE LOCK ====================
  const seedDemoData = async (): Promise<ActionResult> => {
    if (!user) return { success: false, error: "Utilisateur non connecté." };

    // Insert demo clients
    const { data: insertedClients } = await supabase
      .from("clients")
      .insert(
        MOCK_CLIENTS.map((c) => ({
          user_id: user.id,
          name: c.name,
          email: c.email,
          phone: c.phone,
          address: c.address,
          city: c.city,
          country: c.country,
        }))
      )
      .select();

    // Insert demo products
    await supabase.from("products").insert(
      MOCK_PRODUCTS.map((p) => ({
        user_id: user.id,
        name: p.name,
        description: p.description,
        price: p.price,
        unit: p.unit,
        tax_rate: settings.defaultTaxRate,
        use_default_tax: true,
      }))
    );

    // Insert demo invoices + items
    for (const inv of MOCK_INVOICES) {
      const matchedClient = insertedClients?.find(
        (c) => c.name.toLowerCase() === inv.clientName.toLowerCase()
      );
      const { data: createdInv } = await supabase
        .from("invoices")
        .insert({
          user_id: user.id,
          client_id: matchedClient?.id ?? null,
          invoice_number: inv.invoiceNumber,
          client_name: inv.clientName,
          client_email: inv.clientEmail,
          issue_date: inv.issueDate,
          due_date: inv.dueDate,
          project: inv.project,
          subtotal: inv.subtotal,
          tax_total: inv.taxTotal,
          total: inv.total,
          status: inv.status,
          currency: inv.currency,
          terms: settings.defaultTerms,
        })
        .select()
        .single();

      if (createdInv && inv.items.length > 0) {
        await supabase.from("invoice_items").insert(
          inv.items.map((it, idx) => ({
            invoice_id: createdInv.id,
            user_id: user.id,
            position: idx,
            description: it.description,
            quantity: it.quantity,
            unit_price: it.unitPrice,
            tax_rate: it.taxRate,
            tax_amount: it.taxAmount,
            total: it.total,
          }))
        );
      }
    }

    await loadUserData(user);
    return { success: true };
  };

  const lockAsRole = (role: "client" | "third_party") => {
    setUserRole(role);
  };

  const unlockAdmin = (pin: string): ActionResult => {
    if (pin.trim() === settings.adminPin) {
      setUserRole("admin");
      return { success: true };
    }
    return {
      success: false,
      error: "Code PIN administrateur incorrect. Modification refusée.",
    };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    window.location.href = "/login";
  };

  const getInvoice = (id: string) => invoices.find((inv) => inv.id === id);
  const getClient = (id: string) => clients.find((cli) => cli.id === id);

  return (
    <AppContext.Provider
      value={{
        user,
        isLoadingData,
        invoices,
        clients,
        products,
        settings,
        userRole,
        isAdmin,
        addInvoice,
        updateInvoice,
        deleteInvoice,
        addClient,
        updateClient,
        deleteClient,
        addProduct,
        updateProduct,
        deleteProduct,
        updateSettings,
        resetSettings,
        uploadCompanyLogo,
        seedDemoData,
        lockAsRole,
        unlockAdmin,
        signOut,
        refreshData,
        getInvoice,
        getClient,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
