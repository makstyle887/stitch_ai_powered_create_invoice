"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { InvoiceFormValues } from "@/lib/schemas";

type InvoiceDraftContextValue = {
    invoiceDraft: InvoiceFormValues | null;
    setInvoiceDraft: React.Dispatch<React.SetStateAction<InvoiceFormValues | null>>;
};

const InvoiceDraftContext = createContext<InvoiceDraftContextValue | null>(null);

export function InvoiceDraftProvider({ children }: { children: React.ReactNode }) {
    const [invoiceDraft, setInvoiceDraft] = useState<InvoiceFormValues | null>(null);
    const value = useMemo(() => ({ invoiceDraft, setInvoiceDraft }), [invoiceDraft]);

    return (
        <InvoiceDraftContext.Provider value={value}>
            {children}
        </InvoiceDraftContext.Provider>
    );
}

export function useInvoiceDraft() {
    const context = useContext(InvoiceDraftContext);
    if (!context) {
        throw new Error("useInvoiceDraft must be used within InvoiceDraftProvider");
    }
    return context;
}
