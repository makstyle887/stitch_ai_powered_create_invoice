"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { useInvoiceDraft } from "@/components/invoice/InvoiceDraftContext";

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;

type PreviewLineItem = {
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
};

type PreviewData = {
    invoiceNumber: string;
    issueDate?: Date | null;
    dueDate?: Date | null;
    billFromName: string;
    billToName: string;
    billFromAddress: string;
    billToAddress: string;
    billFromEmail: string;
    billToEmail: string;
    currency: string;
    paymentMethod: string;
    taxRate: number;
    themeColor: string;
    logoUrl: string;
    items: PreviewLineItem[];
};

const FALLBACK_DATA: PreviewData = {
    invoiceNumber: "INV-0001",
    issueDate: new Date(),
    dueDate: new Date(),
    billFromName: "Your Company",
    billToName: "Client Name",
    billFromAddress: "",
    billToAddress: "",
    billFromEmail: "hello@company.com",
    billToEmail: "client@email.com",
    currency: "USD",
    paymentMethod: "Card",
    taxRate: 0,
    themeColor: "#7c3aed",
    logoUrl: "",
    items: [
        { description: "Service", quantity: 1, unitPrice: 250, total: 250 },
        { description: "Design", quantity: 2, unitPrice: 120, total: 240 },
        { description: "Support", quantity: 1, unitPrice: 80, total: 80 },
    ],
};

const parseDate = (value: unknown) => {
    if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
    if (typeof value === "string" || typeof value === "number") {
        const parsed = new Date(value);
        if (!Number.isNaN(parsed.getTime())) return parsed;
    }
    return null;
};

const formatDate = (value?: Date | null) => {
    if (!value) return "-";
    return format(value, "dd MMMM, yyyy");
};

const toSafeNumber = (value: unknown) => {
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string") {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
};

export function TemplatePreview() {
    const { invoiceDraft } = useInvoiceDraft();
    const deferredDraft = useDeferredValue(invoiceDraft);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [scale, setScale] = useState(1);

    const preview = useMemo<PreviewData>(() => {
        if (!deferredDraft) return FALLBACK_DATA;

        const items = Array.isArray(deferredDraft.items) ? deferredDraft.items : [];
        const normalizedItems = items.map((item) => {
            const quantity = toSafeNumber(item.quantity);
            const unitPrice = toSafeNumber(item.unitPrice);
            const total = Number.isFinite(item.total) ? item.total : quantity * unitPrice;
            return {
                description: item.description || "Item",
                quantity,
                unitPrice,
                total,
            };
        });

        return {
            invoiceNumber: deferredDraft.invoiceNumber?.trim() || "000001",
            issueDate: parseDate(deferredDraft.issueDate),
            dueDate: parseDate(deferredDraft.dueDate),
            billFromName: deferredDraft.billFrom?.name || FALLBACK_DATA.billFromName,
            billToName: deferredDraft.billTo?.name || FALLBACK_DATA.billToName,
            billFromAddress: deferredDraft.billFrom?.address || "",
            billToAddress: deferredDraft.billTo?.address || "",
            billFromEmail: deferredDraft.billFrom?.email || FALLBACK_DATA.billFromEmail,
            billToEmail: deferredDraft.billTo?.email || FALLBACK_DATA.billToEmail,
            currency: deferredDraft.currency || FALLBACK_DATA.currency,
            paymentMethod: deferredDraft.paymentMethod || FALLBACK_DATA.paymentMethod,
            taxRate: toSafeNumber(deferredDraft.taxRate),
            themeColor: deferredDraft.themeColor || FALLBACK_DATA.themeColor,
            logoUrl: deferredDraft.logoUrl || "",
            items: normalizedItems.length > 0 ? normalizedItems : FALLBACK_DATA.items,
        };
    }, [deferredDraft]);

    const totals = useMemo(() => {
        const subtotal = preview.items.reduce((sum, item) => sum + item.total, 0);
        const taxAmount = subtotal * (preview.taxRate / 100);
        return {
            subtotal,
            taxAmount,
            total: subtotal + taxAmount,
        };
    }, [preview.items, preview.taxRate]);

    const currencySymbol =
        preview.currency === "USD"
            ? "$"
            : preview.currency
                ? `${preview.currency} `
                : "$";

    const formatAmount = (amount: number) => {
        const rounded = Math.round(amount * 100) / 100;
        if (Number.isInteger(rounded)) {
            return `${currencySymbol}${rounded}`;
        }
        return `${currencySymbol}${rounded.toFixed(2)}`;
    };

    useEffect(() => {
        const element = containerRef.current;
        if (!element) return;

        const updateScale = () => {
            const { width, height } = element.getBoundingClientRect();
            if (!width || !height) return;
            const nextScale = Math.min(width / PAGE_WIDTH, height / PAGE_HEIGHT);
            setScale(nextScale || 1);
        };

        updateScale();

        const observer = new ResizeObserver(updateScale);
        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    const billToLines = [preview.billToName, preview.billToAddress, preview.billToEmail].filter(Boolean);
    const billFromLines = [preview.billFromName, preview.billFromAddress, preview.billFromEmail].filter(Boolean);

    return (
        <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-white rounded-lg">
            <div
                className="relative text-[#1f1f1f]"
                style={{
                    width: PAGE_WIDTH,
                    height: PAGE_HEIGHT,
                    transform: `scale(${scale})`,
                    transformOrigin: "top left",
                    fontFamily: "Helvetica, Arial, sans-serif",
                    fontSize: 11,
                    paddingTop: 48,
                    paddingLeft: 56,
                    paddingRight: 56,
                    paddingBottom: 120,
                    boxSizing: "border-box",
                    backgroundColor: "#ffffff",
                    overflow: "hidden",
                }}
            >
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: 28,
                    }}
                >
                    <div style={{ width: 90, height: 36, display: "flex", alignItems: "center" }}>
                        {preview.logoUrl ? (
                            <img
                                src={preview.logoUrl}
                                alt="Logo"
                                style={{ width: 90, height: 36, objectFit: "contain" }}
                            />
                        ) : (
                            <div
                                style={{
                                    textTransform: "uppercase",
                                    letterSpacing: "1px",
                                    fontSize: 11,
                                    lineHeight: 1.3,
                                }}
                            >
                                YOUR
                                <br />
                                LOGO
                            </div>
                        )}
                    </div>
                    <div
                        style={{
                            textTransform: "uppercase",
                            letterSpacing: "1px",
                            fontSize: 11,
                        }}
                    >
                        NO. {preview.invoiceNumber}
                    </div>
                </div>

                <div
                    style={{
                        fontSize: 46,
                        fontWeight: 700,
                        letterSpacing: "2px",
                        marginBottom: 18,
                    }}
                >
                    INVOICE
                </div>

                <div style={{ display: "flex", alignItems: "baseline", marginBottom: 26 }}>
                    <span style={{ fontWeight: 700, fontSize: 11, marginRight: 8 }}>Date:</span>
                    <span style={{ fontSize: 11 }}>{formatDate(preview.issueDate)}</span>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 28 }}>
                    <div style={{ flex: 1, marginRight: 40 }}>
                        <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 11 }}>Billed to:</div>
                        {billToLines.map((line, index) => (
                            <div key={`bill-to-${index}`} style={{ marginBottom: 2 }}>
                                {line}
                            </div>
                        ))}
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, marginBottom: 6, fontSize: 11 }}>From:</div>
                        {billFromLines.map((line, index) => (
                            <div key={`bill-from-${index}`} style={{ marginBottom: 2 }}>
                                {line}
                            </div>
                        ))}
                    </div>
                </div>

                <div style={{ marginTop: 4, marginBottom: 22, borderTop: "1px solid #e2e2e2" }}>
                    <div
                        style={{
                            display: "flex",
                            backgroundColor: "#e9e9e9",
                            padding: "10px 12px",
                            fontSize: 10,
                            letterSpacing: "0.6px",
                        }}
                    >
                        <div style={{ flex: 4 }}>Item</div>
                        <div style={{ flex: 1, textAlign: "center" }}>Quantity</div>
                        <div style={{ flex: 1, textAlign: "right" }}>Price</div>
                        <div style={{ flex: 1, textAlign: "right" }}>Amount</div>
                    </div>
                    {preview.items.map((item, index) => (
                        <div
                            key={`${item.description}-${index}`}
                            style={{
                                display: "flex",
                                padding: "12px 12px",
                                borderBottom: "1px solid #e5e5e5",
                                fontSize: 11,
                            }}
                        >
                            <div style={{ flex: 4 }}>{item.description}</div>
                            <div style={{ flex: 1, textAlign: "center" }}>{item.quantity}</div>
                            <div style={{ flex: 1, textAlign: "right" }}>{formatAmount(item.unitPrice)}</div>
                            <div style={{ flex: 1, textAlign: "right" }}>{formatAmount(item.total)}</div>
                        </div>
                    ))}
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "flex-end",
                            alignItems: "center",
                            paddingTop: 12,
                            paddingLeft: 12,
                            paddingRight: 12,
                            borderTop: "1px solid #d9d9d9",
                            marginTop: 4,
                        }}
                    >
                        <div style={{ fontWeight: 700, fontSize: 12, marginRight: 12 }}>Total</div>
                        <div style={{ fontWeight: 700, fontSize: 12, width: 80, textAlign: "right" }}>
                            {formatAmount(totals.total)}
                        </div>
                    </div>
                </div>

                <div style={{ marginTop: 26 }}>
                    <div style={{ display: "flex", marginBottom: 6 }}>
                        <span style={{ fontWeight: 700, fontSize: 11, marginRight: 8 }}>
                            Payment method:
                        </span>
                        <span style={{ fontSize: 11 }}>{preview.paymentMethod || "Cash"}</span>
                    </div>
                    <div style={{ display: "flex", marginBottom: 6 }}>
                        <span style={{ fontWeight: 700, fontSize: 11, marginRight: 8 }}>Note:</span>
                        <span style={{ fontSize: 11 }}>Thank you for choosing us!</span>
                    </div>
                </div>

                <svg
                    width={PAGE_WIDTH}
                    height={200}
                    viewBox="0 0 595 200"
                    style={{ position: "absolute", bottom: -30, left: 0 }}
                >
                    <path
                        d="M0 150 C 120 110 260 180 400 150 C 500 130 540 105 595 95 L595 200 L0 200 Z"
                        fill="#d9d9d9"
                    />
                </svg>
                <svg
                    width={PAGE_WIDTH}
                    height={200}
                    viewBox="0 0 595 200"
                    style={{ position: "absolute", bottom: -10, left: 0 }}
                >
                    <path
                        d="M180 200 C 320 120 470 220 595 150 L595 200 L180 200 Z"
                        fill="#3d3d3d"
                    />
                </svg>
            </div>
        </div>
    );
}
