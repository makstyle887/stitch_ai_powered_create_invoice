
export interface LineItem {
    quantity: number;
    unitPrice: number;
    total?: number;
}

export function calculateSubtotal(items: LineItem[]): number {
    return items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
}

export function calculateTaxAmount(subtotal: number, taxRate: number): number {
    return subtotal * (taxRate / 100);
}

export function calculateTotal(subtotal: number, taxAmount: number): number {
    return subtotal + taxAmount;
}

export function getInvoiceTotals(items: LineItem[], taxRate: number) {
    const subtotal = calculateSubtotal(items);
    const taxAmount = calculateTaxAmount(subtotal, taxRate);
    const total = calculateTotal(subtotal, taxAmount);

    return {
        subtotal,
        taxAmount,
        total
    };
}
