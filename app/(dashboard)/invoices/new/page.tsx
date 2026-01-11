'use client';

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { invoiceSchema, InvoiceFormValues } from "@/lib/schemas";
import { AIPromptBar } from "@/components/invoice/AIPromptBar";
import { InvoiceMeta } from "@/components/invoice/InvoiceMeta";
import { BillFromCard } from "@/components/invoice/BillFromCard";
import { BillToCard } from "@/components/invoice/BillToCard";
import { LineItemsTable } from "@/components/invoice/LineItemsTable";
import { PaymentMethodSelect } from "@/components/invoice/PaymentMethodSelect";
import { TotalsPanel } from "@/components/invoice/TotalsPanel";
import { SettingsPanel } from "@/components/invoice/SettingsPanel";
import { useInvoiceDraft } from "@/components/invoice/InvoiceDraftContext";
import { Header } from "@/components/layout/Header";
import { useSidebar } from "@/components/layout/SidebarContext";
import clsx from "clsx";

export default function CreateInvoicePage() {
    const { register, control, watch, setValue, handleSubmit, getValues } = useForm<InvoiceFormValues>({
        resolver: zodResolver(invoiceSchema) as any,
        defaultValues: {
            invoiceNumber: "INV/2024/001",
            issueDate: new Date(),
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // +30 days
            billFrom: {
                name: "Acme Inc.",
                email: "acme@example.com",
                address: "123 Main St"
            },
            billTo: {
                name: "Client Corp",
                email: "client@example.com",
                address: "456 Market St"
            },
            items: [
                { description: "Book", quantity: 12, unitPrice: 50, total: 600 },
                { description: "Cover Illustration", quantity: 1, unitPrice: 100, total: 100 }
            ],
            taxRate: 10,
            currency: "USD",
            language: "en",
            themeColor: "#7c3aed",
            paymentMethod: "paypal",
            logoUrl: ""
        }
    });

    const { setInvoiceDraft } = useInvoiceDraft();
    const { isCollapsed } = useSidebar();

    useEffect(() => {
        setInvoiceDraft(getValues());

        const subscription = watch((value) => {
            setInvoiceDraft(value as InvoiceFormValues);
        });

        return () => {
            subscription.unsubscribe();
            setInvoiceDraft(null);
        };
    }, [watch, setInvoiceDraft, getValues]);

    const onSubmit = (data: InvoiceFormValues) => {
        console.log("Form Data:", data);
        // TODO: Save to Supabase
    };

    const handleInvoiceGenerated = (data: Partial<InvoiceFormValues>) => {
        console.log("AI Generated Data:", data);

        // Helper to safely set values
        const setIfPresent = (key: any, value: any) => {
            if (value !== undefined && value !== null) {
                setValue(key, value, { shouldValidate: true, shouldDirty: true });
            }
        };

        setIfPresent("invoiceNumber", data.invoiceNumber);
        setIfPresent("issueDate", data.issueDate);
        setIfPresent("dueDate", data.dueDate);
        setIfPresent("paymentMethod", data.paymentMethod);
        setIfPresent("currency", data.currency);
        setIfPresent("language", data.language);

        if (data.billTo) {
            setIfPresent("billTo.name", data.billTo.name);
            setIfPresent("billTo.address", data.billTo.address);
            setIfPresent("billTo.email", data.billTo.email);
        }

        if (data.items && Array.isArray(data.items)) {
            setValue("items", data.items, { shouldValidate: true, shouldDirty: true });
        }
    };

    return (
        <div className="flex flex-col h-full">
            <Header />
            <div className="flex-1 overflow-y-auto p-[var(--dashboard-page-padding)]">
                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col xl:flex-row gap-8 max-w-7xl mx-auto">
                    {/* Main Form Area */}
                    <div className="flex-1 space-y-6">
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Invoices</h1>

                        <AIPromptBar onInvoiceGenerated={handleInvoiceGenerated} />

                        {/* Invoice Meta & Logo */}
                        <InvoiceMeta register={register} setValue={setValue} />

                        {/* Bill To/From */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <BillFromCard />
                            <BillToCard />
                        </div>

                        {/* Line Items */}
                        <LineItemsTable
                            register={register}
                            control={control}
                            watch={watch}
                            setValue={setValue}
                        />

                        {/* Bottom Panel (Payment & Totals) */}
                        <div className="flex flex-col md:flex-row gap-8 items-start">
                            <PaymentMethodSelect register={register} />
                            <TotalsPanel watch={watch} />
                        </div>
                    </div>

                    {/* Right Settings Panel */}
                    <div
                        className={clsx(
                            "w-full flex-shrink-0 transition-[width] duration-300 ease-in-out xl:sticky xl:top-[var(--dashboard-page-padding)] xl:self-start",
                            isCollapsed ? "xl:w-96" : "xl:w-80"
                        )}
                    >
                        <div className="space-y-6 xl:max-h-[calc(100vh-var(--dashboard-header-height)-var(--dashboard-page-padding)-var(--dashboard-page-padding))] xl:overflow-y-auto xl:pr-2">
                            <SettingsPanel register={register} watch={watch} setValue={setValue} />
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
