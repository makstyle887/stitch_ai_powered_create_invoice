
"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { UseFormRegister, UseFormSetValue } from "react-hook-form";
import { InvoiceFormValues } from "@/lib/schemas";
import { supabase } from "@/lib/supabase/client";
import { Calendar, Image as ImageIcon } from "lucide-react";

const MAX_LOGO_SIZE = 5 * 1024 * 1024;
const ALLOWED_LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

interface InvoiceMetaProps {
    register: UseFormRegister<InvoiceFormValues>;
    setValue: UseFormSetValue<InvoiceFormValues>;
}

export function InvoiceMeta({ register, setValue }: InvoiceMetaProps) {
    const [orgId, setOrgId] = useState<string | null>(null);
    const [logoUrl, setLogoUrl] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        let isMounted = true;

        const fetchOrganization = async () => {
            const { data, error } = await supabase
                .from("organizations")
                .select("id, logo_url, created_at")
                .order("created_at", { ascending: true })
                .limit(1);

            if (!isMounted) return;

            if (error) {
                setUploadError("Unable to load organization.");
                return;
            }

            if (data && data.length > 0) {
                setOrgId(data[0].id);
                setLogoUrl(data[0].logo_url);
                setValue("logoUrl", data[0].logo_url || "", { shouldDirty: false });
            }
        };

        fetchOrganization();

        return () => {
            isMounted = false;
        };
    }, [setValue]);

    const handleFilePick = () => {
        fileInputRef.current?.click();
    };

    const handleLogoChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) return;

        setUploadError(null);

        if (!orgId) {
            setUploadError("Organization not found.");
            return;
        }

        if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
            setUploadError("Unsupported file type.");
            return;
        }

        if (file.size > MAX_LOGO_SIZE) {
            setUploadError("Logo file is too large.");
            return;
        }

        const extension = file.name.split(".").pop()?.toLowerCase() || "png";
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
        const filePath = `${orgId}/${Date.now()}-${safeName || `logo.${extension}`}`;

        setIsUploading(true);

        try {
            const { error: uploadError } = await supabase
                .storage
                .from("logos")
                .upload(filePath, file, {
                    upsert: true,
                    contentType: file.type,
                });

            if (uploadError) {
                throw uploadError;
            }

            const { data: publicData } = supabase
                .storage
                .from("logos")
                .getPublicUrl(filePath);

            const publicUrl = publicData.publicUrl;

            const { error: updateError } = await supabase
                .from("organizations")
                .update({ logo_url: publicUrl })
                .eq("id", orgId);

            if (updateError) {
                throw updateError;
            }

            setLogoUrl(publicUrl);
            setValue("logoUrl", publicUrl, { shouldDirty: true, shouldValidate: true });
        } catch (error) {
            setUploadError("Logo upload failed.");
            console.error("Logo upload failed:", error);
        } finally {
            setIsUploading(false);
        }
    };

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

            {/* Logo Upload */}
            <div className="w-full lg:w-48 flex-shrink-0">
                <button
                    type="button"
                    onClick={handleFilePick}
                    disabled={isUploading}
                    className="h-full min-h-[160px] w-full border-2 border-dashed border-primary/40 dark:border-primary/40 bg-purple-50 dark:bg-primary/5 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-purple-100 dark:hover:bg-primary/10 transition-colors group relative overflow-hidden"
                >
                    {logoUrl ? (
                        <img
                            src={logoUrl}
                            alt="Organization logo"
                            className="h-full w-full object-contain p-4"
                        />
                    ) : (
                        <>
                            <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center text-white mb-2 shadow-lg shadow-primary/30 group-hover:scale-110 transition-transform">
                                <ImageIcon size={24} />
                            </div>
                            <span className="text-sm font-medium text-primary">
                                {isUploading ? "Uploading..." : "Add Logo"}
                            </span>
                        </>
                    )}
                </button>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept={ALLOWED_LOGO_TYPES.join(",")}
                    className="hidden"
                    onChange={handleLogoChange}
                />
                {uploadError && (
                    <p className="mt-2 text-xs text-red-500">{uploadError}</p>
                )}
            </div>
        </div>
    );
}
