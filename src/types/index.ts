export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue';

export type UserRole = 'admin' | 'client' | 'third_party';

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number; // e.g. 18 for 18%
  taxAmount: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientEmail: string;
  issueDate: string; // DD/MM/YYYY
  dueDate: string;   // DD/MM/YYYY
  project: string;
  items: InvoiceItem[];
  subtotal: number;
  taxTotal: number;
  total: number;
  status: InvoiceStatus;
  currency: string;
  terms?: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  totalInvoiced: number;
  invoicesCount: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: string;
  taxRate: number;
  useDefaultTax?: boolean;
}

export interface DashboardStats {
  totalInvoices: number;
  totalInvoicedAmount: number;
  totalPaidAmount: number;
  totalPendingAmount: number;
  paidPercentage: number;
}

export interface CompanySettings {
  companyName: string;
  companyTagline: string;
  companyEmail: string;
  companyPhone: string;
  companyAddress: string;
  companyCity: string;
  companyCountry: string;
  companyLogo: string | null;
  companyInitials: string;
  nif: string;
  rccm: string;
  taxRegime: string;
  defaultTaxRate: number;
  currency: string;
  invoicePrefix: string;
  defaultTerms: string;
  bankRib: string;
  mobileMoneyNumber: string;
  adminPin: string;
}
