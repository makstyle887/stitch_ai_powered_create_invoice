
import { UseFormRegister, Control, useFieldArray, UseFormWatch, UseFormSetValue } from "react-hook-form";
import { InvoiceFormValues } from "@/lib/schemas";
import { PlusCircle, Trash2 } from "lucide-react";
import { useEffect } from "react";

interface LineItemsTableProps {
    register: UseFormRegister<InvoiceFormValues>;
    control: Control<InvoiceFormValues>;
    watch: UseFormWatch<InvoiceFormValues>;
    setValue: UseFormSetValue<InvoiceFormValues>;
}

export function LineItemsTable({ register, control, watch, setValue }: LineItemsTableProps) {
    const { fields, append, remove } = useFieldArray({
        control,
        name: "items",
    });

    // Watch items to calculate line totals
    const items = watch("items");

    // Effect to calculate line total (qty * price) when they change
    useEffect(() => {
        items.forEach((item, index) => {
            const qty = item.quantity || 0;
            const price = item.unitPrice || 0;
            const total = qty * price;
            if (item.total !== total) {
                setValue(`items.${index}.total`, total);
            }
        });
    }, [items, setValue]);

    return (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="bg-black dark:bg-black text-white px-6 py-4 grid grid-cols-12 gap-4 text-sm font-medium">
                <div className="col-span-5">Description</div>
                <div className="col-span-2 text-center">Quantity</div>
                <div className="col-span-2 text-center">Rate</div>
                <div className="col-span-2 text-right">Total Price</div>
                <div className="col-span-1"></div>
            </div>
            <div className="p-6 space-y-4">
                {fields.map((field, index) => (
                    <div key={field.id} className="grid grid-cols-12 gap-4 items-start">
                        <div className="col-span-5">
                            <input
                                {...register(`items.${index}.description`)}
                                className="w-full rounded-lg border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:border-primary focus:ring-primary h-10 px-3 border text-sm"
                                placeholder="Item description"
                            />
                        </div>
                        <div className="col-span-2">
                            <input
                                type="number"
                                {...register(`items.${index}.quantity`, { valueAsNumber: true })}
                                className="w-full text-center rounded-lg border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:border-primary focus:ring-primary h-10 px-3 border text-sm"
                                placeholder="0"
                            />
                        </div>
                        <div className="col-span-2">
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-slate-400 text-sm">$</span>
                                <input
                                    type="number"
                                    step="0.01"
                                    {...register(`items.${index}.unitPrice`, { valueAsNumber: true })}
                                    className="w-full pl-6 pr-2 rounded-lg border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:border-primary focus:ring-primary h-10 border text-sm"
                                    placeholder="0.00"
                                />
                            </div>
                        </div>
                        <div className="col-span-2 flex justify-end items-center space-x-2 h-10">
                            <span className="text-slate-400 text-sm">$</span>
                            <span className="font-medium text-slate-900 dark:text-white">
                                {(watch(`items.${index}.total`) || 0).toFixed(2)}
                            </span>
                        </div>
                        <div className="col-span-1 flex justify-center h-10 items-center">
                            <button
                                type="button"
                                onClick={() => remove(index)}
                                className="text-slate-400 hover:text-red-500 transition-colors"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}

                <div className="pt-2">
                    <button
                        type="button"
                        onClick={() => append({ description: "", quantity: 1, unitPrice: 0, total: 0 })}
                        className="flex items-center text-sm font-medium text-slate-500 hover:text-primary transition-colors"
                    >
                        <PlusCircle size={18} className="mr-1" />
                        Add a line item
                    </button>
                </div>
            </div>
        </div>
    );
}
