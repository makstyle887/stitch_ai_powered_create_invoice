
import { UseFormWatch } from "react-hook-form";
import { InvoiceFormValues } from "@/lib/schemas";

interface TotalsPanelProps {
    watch: UseFormWatch<InvoiceFormValues>;
}

export function TotalsPanel({ watch }: TotalsPanelProps) {
    const items = watch("items");
    const taxRate = watch("taxRate") || 0;

    const subtotal = items?.reduce((acc, item) => acc + (item.total || 0), 0) || 0;
    const taxAmount = subtotal * (taxRate / 100);
    const total = subtotal + taxAmount;

    return (
        <div className="w-full md:w-80 space-y-3">
            <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500 dark:text-slate-400">Sub total</span>
                <div className="flex items-center">
                    <span className="text-slate-400 text-sm mr-2">$</span>
                    <span className="font-medium text-slate-900 dark:text-white">{subtotal.toFixed(2)}</span>
                </div>
            </div>
            <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500 dark:text-slate-400 flex items-center">
                    Tax
                    <span className="ml-2 px-2 py-0.5 rounded text-xs bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-slate-600">{taxRate}%</span>
                </span>
                <div className="flex items-center">
                    <span className="text-slate-400 text-sm mr-2">$</span>
                    <span className="font-medium text-slate-900 dark:text-white">{taxAmount.toFixed(2)}</span>
                </div>
            </div>
            <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white">Total</span>
                <div className="flex items-center">
                    <span className="text-slate-500 text-sm mr-2">$</span>
                    <span className="text-2xl font-bold text-slate-900 dark:text-white">{total.toFixed(2)}</span>
                </div>
            </div>
        </div>
    );
}
