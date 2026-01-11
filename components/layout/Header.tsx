
"use client";

import { useMemo, useState } from "react";
import { pdf } from "@react-pdf/renderer";
import { Eye, Download, ArrowLeft } from "lucide-react";
import Link from "next/link";
import InvoiceDocument from "@/components/pdf/InvoiceDocument";
import { useInvoiceDraft } from "@/components/invoice/InvoiceDraftContext";

export function Header() {
    const { invoiceDraft } = useInvoiceDraft();
    const [isGenerating, setIsGenerating] = useState(false);

    const normalizedDraft = useMemo(() => {
        if (!invoiceDraft) return null;

        const issueDate = new Date(invoiceDraft.issueDate);
        const dueDate = new Date(invoiceDraft.dueDate);

        return {
            ...invoiceDraft,
            items: Array.isArray(invoiceDraft.items) ? invoiceDraft.items : [],
            issueDate: Number.isNaN(issueDate.getTime()) ? new Date() : issueDate,
            dueDate: Number.isNaN(dueDate.getTime()) ? new Date() : dueDate,
        };
    }, [invoiceDraft]);

    const fileName = useMemo(() => {
        if (!normalizedDraft) return "invoice.pdf";
        const raw = normalizedDraft.invoiceNumber?.trim() || "invoice";
        const safe = raw
            .replace(/[^a-zA-Z0-9-_]+/g, "-")
            .replace(/^-+|-+$/g, "")
            .toLowerCase();
        return `${safe || "invoice"}.pdf`;
    }, [normalizedDraft]);

    const generateBlob = async () => {
        if (!normalizedDraft) return null;
        setIsGenerating(true);
        try {
            return await pdf(<InvoiceDocument data={normalizedDraft} />).toBlob();
        } finally {
            setIsGenerating(false);
        }
    };

    const handlePreview = async () => {
        if (!normalizedDraft || isGenerating) return;

        const previewWindow = window.open("", "_blank", "noopener,noreferrer");
        try {
            const blob = await generateBlob();
            if (!blob) {
                if (previewWindow) previewWindow.close();
                return;
            }
            const url = URL.createObjectURL(blob);
            if (previewWindow) {
                previewWindow.location.href = url;
            } else {
                window.open(url, "_blank", "noopener,noreferrer");
            }
            setTimeout(() => URL.revokeObjectURL(url), 10000);
        } catch (error) {
            console.error("Failed to preview invoice PDF:", error);
            if (previewWindow) previewWindow.close();
        }
    };

    const handleDownload = async () => {
        if (!normalizedDraft || isGenerating) return;

        try {
            const blob = await generateBlob();
            if (!blob) return;

            const url = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = fileName;
            anchor.click();
            anchor.remove();
            setTimeout(() => URL.revokeObjectURL(url), 10000);
        } catch (error) {
            console.error("Failed to download invoice PDF:", error);
        }
    };

    const actionDisabled = !normalizedDraft || isGenerating;

    return (
        <header className="h-16 flex items-center justify-between px-8 bg-surface-light dark:bg-surface-dark border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
            <div className="flex items-center text-sm text-slate-500 dark:text-slate-400">
                <Link href="/invoices" className="mr-4 hover:text-primary transition-colors">
                    <ArrowLeft size={20} />
                </Link>
                <span className="text-primary font-medium">Invoice</span>
                <span className="mx-2">/</span>
                <span className="text-slate-800 dark:text-slate-200">Create Invoice</span>
            </div>

            <div className="flex items-center space-x-3">
                <button
                    type="button"
                    onClick={handlePreview}
                    disabled={actionDisabled}
                    className={`flex items-center px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg transition-colors ${
                        actionDisabled
                            ? "cursor-not-allowed opacity-50"
                            : "hover:bg-slate-50 dark:hover:bg-slate-600"
                    }`}
                >
                    <Eye size={16} className="mr-2" />
                    {isGenerating ? "Preparing..." : "Preview"}
                </button>
                <button className="px-4 py-2 text-sm font-medium text-primary bg-purple-50 dark:bg-primary/10 border border-transparent rounded-lg hover:bg-purple-100 dark:hover:bg-primary/20 transition-colors">
                    Save as Draft
                </button>
                <button
                    type="button"
                    onClick={handleDownload}
                    disabled={actionDisabled}
                    className={`flex items-center px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg shadow-lg shadow-primary/30 transition-colors ${
                        actionDisabled ? "cursor-not-allowed opacity-70" : "hover:bg-primary-hover"
                    }`}
                >
                    <Download size={16} className="mr-2" />
                    {isGenerating ? "Preparing..." : "Download Invoice"}
                </button>
            </div>
        </header>
    );
}
