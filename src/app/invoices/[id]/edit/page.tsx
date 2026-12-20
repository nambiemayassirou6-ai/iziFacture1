"use client";

import React, { useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/lib/context/app-context";
import { InvoiceEditor } from "@/components/invoices/invoice-editor";
import { Button } from "@/components/ui/button";

export default function EditInvoicePage() {
  const params = useParams();
  const invoiceId = params?.id as string;
  const { invoices } = useApp();

  const invoice = useMemo(
    () => invoices.find((inv) => inv.id === invoiceId),
    [invoices, invoiceId]
  );

  if (!invoice) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="text-slate-400">Facture introuvable ou supprimée.</p>
        <Link href="/invoices">
          <Button variant="secondary">Retour aux factures</Button>
        </Link>
      </div>
    );
  }

  return <InvoiceEditor initialInvoice={invoice} />;
}
