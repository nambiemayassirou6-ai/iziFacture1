"use client";

import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  MoreVertical,
  FileEdit,
  Trash2,
  AlertTriangle,
  Eye,
  X,
} from "lucide-react";
import { Invoice } from "@/types";
import { useApp } from "@/lib/context/app-context";
import { Button } from "@/components/ui/button";
import { formatFCFA } from "@/lib/utils/formatters";

interface InvoiceActionMenuProps {
  invoice: Invoice;
  includeView?: boolean;
}

export function InvoiceActionMenu({
  invoice,
  includeView = false,
}: InvoiceActionMenuProps) {
  const router = useRouter();
  const { deleteInvoice } = useApp();

  const [isOpen, setIsOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [menuPos, setMenuPos] = useState<{
    top: number;
    left: number;
    openUpwards: boolean;
  }>({ top: 0, left: 0, openUpwards: false });

  const buttonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const desktopMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const updateMenuPosition = () => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const menuWidth = 176; // w-44
    const estimatedHeight = includeView ? 140 : 100;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpwards = spaceBelow < estimatedHeight + 16;

    const left = Math.max(
      12,
      Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 12)
    );
    const top = openUpwards ? rect.top - 8 : rect.bottom + 8;

    setMenuPos({ top, left, openUpwards });
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isOpen) {
      updateMenuPosition();
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  // Close on outside click, Escape, or scroll/resize
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const clickedInsideMobile = mobileMenuRef.current?.contains(target);
      const clickedInsideDesktop = desktopMenuRef.current?.contains(target);
      const clickedButton = buttonRef.current?.contains(target);

      if (!clickedInsideMobile && !clickedInsideDesktop && !clickedButton) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    const handleScrollOrResize = () => {
      setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [isOpen]);

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
    router.push(`/invoices/${invoice.id}/edit`);
  };

  const handleView = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
    router.push(`/invoices/${invoice.id}`);
  };

  const handleOpenDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    await deleteInvoice(invoice.id);
    setShowDeleteModal(false);
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Options pour la facture ${invoice.invoiceNumber}`}
        className={`p-1.5 rounded-lg transition-colors border active:scale-[0.98] ${
          isOpen
            ? "bg-blue-600 text-white border-blue-400/40 shadow-glow-blue"
            : "bg-[#1A202C] text-slate-400 hover:text-white hover:bg-white/10 border-white/5"
        }`}
        title="Options"
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      {/* Portal Dropdown (Desktop) & Responsive Bottom Sheet (Mobile) */}
      {mounted &&
        isOpen &&
        createPortal(
          <div className="fixed inset-0 z-50 sm:pointer-events-none">
            {/* Mobile backdrop */}
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm sm:hidden"
              onClick={() => setIsOpen(false)}
            />

            {/* Mobile Bottom Sheet */}
            <div
              ref={mobileMenuRef}
              onClick={(e) => e.stopPropagation()}
              className="sm:hidden fixed bottom-0 left-0 right-0 bg-[#12161E] border-t border-white/10 rounded-t-2xl p-4 pb-6 shadow-2xl space-y-2 z-50 animate-in slide-in-from-bottom duration-200"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-2">
                <div>
                  <p className="text-xs font-mono font-bold text-blue-400">
                    {invoice.invoiceNumber}
                  </p>
                  <p className="text-xs text-slate-300 font-medium truncate">
                    {invoice.clientName} · {formatFCFA(invoice.total)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg bg-[#181D26] text-slate-400 hover:text-white"
                  aria-label="Fermer le menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {includeView && (
                <button
                  type="button"
                  onClick={handleView}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-[#181D26] text-slate-200 hover:bg-[#202734] text-sm font-medium transition-colors"
                >
                  <Eye className="w-4 h-4 text-blue-400" />
                  <span>Voir le détail</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleEdit}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-[#181D26] text-slate-200 hover:bg-[#202734] text-sm font-medium transition-colors"
              >
                <FileEdit className="w-4 h-4 text-blue-400" />
                <span>Modifier</span>
              </button>

              <button
                type="button"
                onClick={handleOpenDelete}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 text-sm font-medium transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Supprimer</span>
              </button>
            </div>

            {/* Desktop Floating Dropdown */}
            <div
              ref={desktopMenuRef}
              onClick={(e) => e.stopPropagation()}
              style={{
                top: `${menuPos.top}px`,
                left: `${menuPos.left}px`,
                transform: menuPos.openUpwards ? "translateY(-100%)" : "none",
              }}
              role="menu"
              className="hidden sm:block fixed w-44 rounded-xl bg-[#181D26] border border-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.6)] p-1.5 z-50 pointer-events-auto"
            >
              {includeView && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleView}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-white/5 hover:text-white transition-colors"
                >
                  <Eye className="w-3.5 h-3.5 text-blue-400" />
                  <span>Voir le détail</span>
                </button>
              )}

              <button
                type="button"
                role="menuitem"
                onClick={handleEdit}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 hover:bg-blue-600/20 hover:text-blue-300 transition-colors"
              >
                <FileEdit className="w-3.5 h-3.5 text-blue-400" />
                <span>Modifier</span>
              </button>

              <div className="my-1 border-t border-white/5" />

              <button
                type="button"
                role="menuitem"
                onClick={handleOpenDelete}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/15 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Supprimer</span>
              </button>
            </div>
          </div>,
          document.body
        )}

      {/* Delete Confirmation Modal */}
      {mounted &&
        showDeleteModal &&
        createPortal(
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowDeleteModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="rounded-2xl bg-[#12161E] border border-white/10 p-6 max-w-md w-full shadow-2xl space-y-4"
            >
              <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">
                  Supprimer la facture {invoice.invoiceNumber} ?
                </h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Client : <strong className="text-slate-200">{invoice.clientName}</strong> · Montant :{" "}
                  <strong className="text-white font-mono">{formatFCFA(invoice.total)}</strong>.
                  <br />
                  Cette action est irréversible et supprimera définitivement cette facture.
                </p>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setShowDeleteModal(false)}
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
          </div>,
          document.body
        )}
    </>
  );
}
