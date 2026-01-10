
"use client";

import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { InvoiceFormValues } from "@/lib/schemas";

interface AIPromptBarProps {
    onInvoiceGenerated: (data: Partial<InvoiceFormValues>) => void;
}

export function AIPromptBar({ onInvoiceGenerated }: AIPromptBarProps) {
    const [prompt, setPrompt] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!prompt.trim()) return;

        setLoading(true);
        setError(null);

        try {
            const response = await fetch("/api/ai/generate", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ prompt }),
            });

            if (!response.ok) {
                throw new Error("Failed to generate details");
            }

            const data = await response.json();

            // Transform data if necessary to match InvoiceFormValues
            const parsedData: any = { ...data };
            if (data.issueDate) parsedData.issueDate = new Date(data.issueDate);
            if (data.dueDate) parsedData.dueDate = new Date(data.dueDate);

            // Generate random ID for items if needed or handle in form
            if (parsedData.items) {
                parsedData.items = parsedData.items.map((item: any) => ({
                    ...item,
                    total: item.quantity * item.unitPrice // Ensure total is calculated
                }));
            }

            onInvoiceGenerated(parsedData);
            setPrompt(""); // Clear prompt on success? Or keep it? Let's clear it.
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleGenerate();
        }
    };

    return (
        <div className="flex flex-col gap-2">
            <div className="bg-gradient-to-r from-violet-500 via-primary to-fuchsia-500 p-0.5 rounded-xl shadow-lg relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-violet-500 via-primary to-fuchsia-500 opacity-20 blur-xl group-hover:opacity-40 transition-opacity" />
                <div className="bg-white dark:bg-slate-800 rounded-[10px] p-2 flex items-center relative z-10">
                    <Sparkles className="text-primary ml-3 mr-2 animate-pulse" size={20} />
                    <input
                        type="text"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={loading}
                        className="flex-1 border-none focus:ring-0 text-sm sm:text-base bg-transparent text-slate-800 dark:text-slate-200 placeholder-slate-400 h-10 outline-none"
                        placeholder={loading ? "Generating invoice..." : "e.g., Create an invoice for Acme Corp for 10 hours of Web Dev at $50/hr"}
                    />
                    <button
                        onClick={handleGenerate}
                        disabled={loading || !prompt.trim()}
                        className="flex items-center px-4 py-2 bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors ml-2 shadow-md"
                    >
                        {loading ? <Loader2 size={16} className="animate-spin mr-2" /> : <Sparkles size={16} className="mr-2" />}
                        {loading ? "Generating..." : "Generate"}
                    </button>
                </div>
            </div>
            {error && (
                <p className="text-sm text-red-500 px-2">{error}</p>
            )}
        </div>
    );
}
