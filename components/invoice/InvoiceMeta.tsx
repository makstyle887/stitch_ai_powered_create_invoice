
import { UseFormRegister } from "react-hook-form";
import { InvoiceFormValues } from "@/lib/schemas";
import { Calendar, Image as ImageIcon } from "lucide-react";

interface InvoiceMetaProps {
    register: UseFormRegister<InvoiceFormValues>;
}

export function InvoiceMeta({ register }: InvoiceMetaProps) {
    return (
        <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 space-y-6">
                <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Invoice Number</label>
                    <input
                        {...register("invoiceNumber")}
                        className="w-full rounded-lg border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:border-primary focus:ring-primary h-10 px-3 border"
                        placeholder="INV/..."
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Issue Date</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Calendar className="text-slate-400" size={16} />
                            </div>
                            <input
                                type="date"
                                {...register("issueDate", { valueAsDate: true })}
                                className="w-full pl-10 rounded-lg border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:border-primary focus:ring-primary h-10 border"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Due Date</label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Calendar className="text-slate-400" size={16} />
                            </div>
                            <input
                                type="date"
                                {...register("dueDate", { valueAsDate: true })}
                                className="w-full pl-10 rounded-lg border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:border-primary focus:ring-primary h-10 border"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Logo Upload Placeholder */}
            <div className="w-full lg:w-48 flex-shrink-0">
                <div className="h-full min-h-[160px] border-2 border-dashed border-primary/40 dark:border-primary/40 bg-purple-50 dark:bg-primary/5 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-purple-100 dark:hover:bg-primary/10 transition-colors group">
                    <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center text-white mb-2 shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform">
                        <ImageIcon size={24} />
                    </div>
                    <span className="text-sm font-medium text-primary">Add Logo</span>
                </div>
            </div>
        </div>
    );
}
