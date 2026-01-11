
"use client";

import { useMemo, useState } from "react";
import { pdf } from "@react-pdf/renderer";
import { Eye, Download, ArrowLeft } from "lucide-react";
import Link from "next/link";
import InvoiceDocument from "@/components/pdf/InvoiceDocument";
import { useInvoiceDraft } from "@/components/invoice/InvoiceDraftContext";
import { supabase } from "@/lib/supabase/client";

export function Header() {
    const { invoiceDraft } = useInvoiceDraft();
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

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

    const computeTotals = () => {
        if (!normalizedDraft) return { subtotal: 0, taxAmount: 0, total: 0 };
        const subtotal = normalizedDraft.items.reduce(
            (acc, item) => acc + item.quantity * item.unitPrice,
            0
        );
        const taxAmount = subtotal * ((normalizedDraft.taxRate || 0) / 100);
        return {
            subtotal,
            taxAmount,
            total: subtotal + taxAmount,
        };
    };

    const getPrimaryOrg = async () => {
        const { data, error } = await supabase
            .from("organizations")
            .select("id, created_at")
            .order("created_at", { ascending: true })
            .limit(1);

        if (error || !data?.length) {
            throw new Error("Organization not found.");
        }

        return data[0].id;
    };

    const resolveClientId = async (orgId: string) => {
        if (!normalizedDraft) return null;
        if (normalizedDraft.clientId) return normalizedDraft.clientId;

        const clientName = normalizedDraft.billTo?.name?.trim();
        const clientEmail = normalizedDraft.billTo?.email?.trim();

        if (!clientName && !clientEmail) return null;

        if (clientEmail) {
            const { data } = await supabase
                .from("clients")
                .select("id")
                .eq("org_id", orgId)
                .eq("email", clientEmail)
                .limit(1);
            if (data && data.length > 0) {
                return data[0].id;
            }
        }

        if (clientName) {
            const { data } = await supabase
                .from("clients")
                .select("id")
                .eq("org_id", orgId)
                .eq("name", clientName)
                .limit(1);
            if (data && data.length > 0) {
                return data[0].id;
            }
        }

        const { data: createdClient, error } = await supabase
            .from("clients")
            .insert({
                org_id: orgId,
                name: clientName || "Client",
                email: clientEmail || null,
                address: normalizedDraft.billTo?.address
                    ? { line1: normalizedDraft.billTo.address }
                    : null,
            })
            .select("id")
            .single();

        if (error) {
            throw error;
        }

        return createdClient.id;
    };

    const persistInvoice = async (options?: { pdfBlob?: Blob | null; status?: "draft" | "sent" }) => {
        if (!normalizedDraft) return null;

        setIsSaving(true);

        try {
            const { data: userData, error: userError } = await supabase.auth.getUser();
            if (userError || !userData.user) {
                throw new Error("User not authenticated.");
            }

            const orgId = await getPrimaryOrg();
            const clientId = await resolveClientId(orgId);
            const { subtotal, taxAmount, total } = computeTotals();

            const invoicePayload = {
                org_id: orgId,
                client_id: clientId,
                invoice_number: normalizedDraft.invoiceNumber,
                status: options?.status ?? "draft",
                issue_date: normalizedDraft.issueDate,
                due_date: normalizedDraft.dueDate,
                currency: normalizedDraft.currency,
                language: normalizedDraft.language,
                subtotal,
                tax_amount: taxAmount,
                total,
                payment_method: normalizedDraft.paymentMethod || null,
                template_id: normalizedDraft.templateId || null,
                theme_color: normalizedDraft.themeColor || null,
                created_by: userData.user.id,
            };

            const { data: existingInvoice, error: existingError } = await supabase
                .from("invoices")
                .select("id, created_by")
                .eq("org_id", orgId)
                .eq("invoice_number", normalizedDraft.invoiceNumber)
                .limit(1);

            if (existingError) {
                throw existingError;
            }

            let invoiceId = existingInvoice?.[0]?.id;

            if (invoiceId && existingInvoice?.[0]?.created_by !== userData.user.id) {
                throw new Error("Invoice number already exists.");
            }

            if (invoiceId) {
                const { error: updateError } = await supabase
                    .from("invoices")
                    .update(invoicePayload)
                    .eq("id", invoiceId);

                if (updateError) {
                    throw updateError;
                }
            } else {
                const { data: createdInvoice, error: insertError } = await supabase
                    .from("invoices")
                    .insert(invoicePayload)
                    .select("id")
                    .single();

                if (insertError) {
                    throw insertError;
                }

                invoiceId = createdInvoice.id;
            }

            if (!invoiceId) {
                throw new Error("Unable to save invoice.");
            }

            const { error: deleteError } = await supabase
                .from("invoice_items")
                .delete()
                .eq("invoice_id", invoiceId);

            if (deleteError) {
                throw deleteError;
            }

            if (normalizedDraft.items.length > 0) {
                const itemsPayload = normalizedDraft.items.map((item, index) => ({
                    invoice_id: invoiceId,
                    description: item.description,
                    quantity: item.quantity,
                    unit_price: item.unitPrice,
                    tax_rate: normalizedDraft.taxRate || 0,
                    total: item.total ?? item.quantity * item.unitPrice,
                    sort_order: index,
                }));

                const { error: itemsError } = await supabase
                    .from("invoice_items")
                    .insert(itemsPayload);

                if (itemsError) {
                    throw itemsError;
                }
            }

            if (options?.pdfBlob) {
                const pdfPath = `${orgId}/${invoiceId}.pdf`;
                const { error: uploadError } = await supabase
                    .storage
                    .from("pdfs")
                    .upload(pdfPath, options.pdfBlob, {
                        upsert: true,
                        contentType: "application/pdf",
                    });

                if (uploadError) {
                    throw uploadError;
                }

                const { error: pdfUpdateError } = await supabase
                    .from("invoices")
                    .update({
                        pdf_url: pdfPath,
                        pdf_generated_at: new Date().toISOString(),
                    })
                    .eq("id", invoiceId);

                if (pdfUpdateError) {
                    throw pdfUpdateError;
                }
            }

            return invoiceId;
        } catch (error) {
            console.error("Failed to save invoice:", error);
            return null;
        } finally {
            setIsSaving(false);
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

    const handleSaveDraft = async () => {
        if (!normalizedDraft || isSaving) return;
        await persistInvoice({ status: "draft" });
    };

    const handleDownload = async () => {
        if (!normalizedDraft || isGenerating || isSaving) return;

        try {
            const blob = await generateBlob();
            if (!blob) return;

            const savedInvoiceId = await persistInvoice({ pdfBlob: blob, status: "sent" });
            if (!savedInvoiceId) return;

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

    const actionDisabled = !normalizedDraft || isGenerating || isSaving;

    return (
        <header className="h-[var(--dashboard-header-height)] flex items-center justify-between px-[var(--dashboard-page-padding)] bg-surface-light dark:bg-surface-dark border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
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
                <button
                    type="button"
                    onClick={handleSaveDraft}
                    disabled={actionDisabled}
                    className={`px-4 py-2 text-sm font-medium text-primary bg-purple-50 dark:bg-primary/10 border border-transparent rounded-lg transition-colors ${
                        actionDisabled
                            ? "cursor-not-allowed opacity-50"
                            : "hover:bg-purple-100 dark:hover:bg-primary/20"
                    }`}
                >
                    {isSaving ? "Saving..." : "Save as Draft"}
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
