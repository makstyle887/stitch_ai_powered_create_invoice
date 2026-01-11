
import { UseFormRegister, UseFormWatch, UseFormSetValue } from "react-hook-form";
import { InvoiceFormValues } from "@/lib/schemas";
import { Check, Plus, ChevronDown } from "lucide-react";
import clsx from "clsx";
import { TemplatePreview } from "@/components/invoice/TemplatePreview";

interface SettingsPanelProps {
    register: UseFormRegister<InvoiceFormValues>;
    watch: UseFormWatch<InvoiceFormValues>;
    setValue: UseFormSetValue<InvoiceFormValues>;
}

const colors = [
    "#f87171", // red-400
    "#fb923c", // orange-400
    "#34d399", // emerald-400
    "#3b82f6", // blue-500
    "#7c3aed", // violet-600 (primary)
];

export function SettingsPanel({ register, watch, setValue }: SettingsPanelProps) {
    const currentColor = watch("themeColor");

    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-100 dark:border-slate-700">
            <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Language</label>
                <div className="relative">
                    <select
                        {...register("language")}
                        className="w-full appearance-none bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg py-2 pl-3 pr-10 text-sm text-slate-700 dark:text-white focus:ring-primary focus:border-primary"
                    >
                        <option value="en">🇺🇸 English</option>
                        <option value="es">🇪🇸 Spanish</option>
                        <option value="fr">🇫🇷 French</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-2.5 text-slate-400 pointer-events-none" size={16} />
                </div>
            </div>

            <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Currency</label>
                <div className="relative">
                    <select
                        {...register("currency")}
                        className="w-full appearance-none bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg py-2 pl-3 pr-10 text-sm text-slate-700 dark:text-white focus:ring-primary focus:border-primary"
                    >
                        <option value="USD">🇺🇸 $ USD</option>
                        <option value="EUR">🇪🇺 € EUR</option>
                        <option value="GBP">🇬🇧 £ GBP</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-2.5 text-slate-400 pointer-events-none" size={16} />
                </div>
            </div>

            <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Color</label>
                <div className="flex flex-wrap gap-2">
                    {colors.map((color) => (
                        <button
                            key={color}
                            type="button"
                            onClick={() => setValue("themeColor", color)}
                            className={clsx(
                                "w-8 h-8 rounded-full hover:scale-110 transition-transform flex items-center justify-center",
                                currentColor === color ? "ring-2 ring-offset-2 ring-primary dark:ring-offset-slate-800" : ""
                            )}
                            style={{ backgroundColor: color }}
                        >
                            {currentColor === color && <Check className="text-white" size={14} />}
                        </button>
                    ))}
                    <button type="button" className="w-8 h-8 rounded-full border border-dashed border-slate-300 dark:border-slate-500 flex items-center justify-center hover:border-primary text-slate-400 hover:text-primary transition-colors">
                        <Plus size={16} />
                    </button>
                </div>
            </div>

            {/* Template selector */}
            <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">Template</label>
                <div className="relative group cursor-pointer">
                    <div className="aspect-[210/297] bg-orange-500 rounded-xl p-2 shadow-inner">
                        <TemplatePreview />
                    </div>
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-xl"></div>
                </div>
                <button type="button" className="w-full mt-4 py-2.5 bg-primary text-white text-sm font-medium rounded-lg hover:bg-primary-hover shadow-lg shadow-primary/30 transition-colors">
                    Change Template
                </button>
            </div>
        </div>
    );
}
