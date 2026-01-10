
import { UseFormRegister } from "react-hook-form";
import { InvoiceFormValues } from "@/lib/schemas";
import { CreditCard, ChevronDown } from "lucide-react";

interface PaymentMethodSelectProps {
    register: UseFormRegister<InvoiceFormValues>;
}

export function PaymentMethodSelect({ register }: PaymentMethodSelectProps) {
    return (
        <div className="flex-1 w-full relative">
            <h3 className="font-medium text-slate-900 dark:text-white mb-3">Payment Method</h3>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <CreditCard className="text-blue-500" size={20} />
                </div>
                <select
                    {...register("paymentMethod")}
                    className="w-full appearance-none bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 rounded-lg py-2.5 pl-10 pr-10 text-slate-700 dark:text-slate-200 focus:ring-primary focus:border-primary"
                >
                    <option value="paypal">Paypal</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="stripe">Stripe</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <ChevronDown className="text-slate-400" size={20} />
                </div>
            </div>
        </div>
    );
}
