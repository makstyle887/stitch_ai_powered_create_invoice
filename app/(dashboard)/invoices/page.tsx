import Link from "next/link";
import { format } from "date-fns";
import {
    ArrowLeft,
    Calendar,
    ChevronDown,
    FileDown,
    Filter,
    MoreVertical,
    Plus,
    Search,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";

const statusStyles: Record<
    string,
    { label: string; wrapper: string; dot: string }
> = {
    paid: {
        label: "Paid",
        wrapper: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
        dot: "bg-green-500",
    },
    sent: {
        label: "Pending",
        wrapper: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
        dot: "bg-orange-500",
    },
    draft: {
        label: "Draft",
        wrapper: "bg-gray-100 text-gray-700 dark:bg-gray-700/40 dark:text-gray-300",
        dot: "bg-gray-400",
    },
    overdue: {
        label: "Overdue",
        wrapper: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
        dot: "bg-red-500",
    },
    void: {
        label: "Void",
        wrapper: "bg-gray-100 text-gray-600 dark:bg-gray-700/40 dark:text-gray-300",
        dot: "bg-gray-400",
    },
};

const avatarStyles = [
    "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
    "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400",
    "bg-teal-100 text-teal-600 dark:bg-teal-900/30 dark:text-teal-400",
    "bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400",
    "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400",
];

const getInitials = (name?: string | null) => {
    if (!name) return "??";
    const words = name.trim().split(/\s+/).slice(0, 2);
    return words.map((word) => word[0]?.toUpperCase()).join("") || "??";
};

const formatCurrency = (amount: number | string | null, currency?: string | null) => {
    const safeAmount =
        typeof amount === "string" ? Number(amount) : amount ?? 0;
    const safeCurrency = currency || "USD";
    try {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: safeCurrency,
        }).format(safeAmount);
    } catch {
        return `${safeCurrency} ${safeAmount.toFixed(2)}`;
    }
};

export default async function InvoicesPage() {
    const supabase = await createClient();
    const { data: invoices } = await supabase
        .from("invoices")
        .select("id, invoice_number, issue_date, due_date, total, currency, status, client:clients(name,email)")
        .order("created_at", { ascending: false });

    const rows = invoices ?? [];
    const totalRows = rows.length;

    return (
        <div className="flex flex-col h-full">
            <header className="h-16 bg-background-light dark:bg-background-dark border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-8 flex-shrink-0">
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <Link
                        href="/"
                        className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-primary transition-colors"
                    >
                        <ArrowLeft size={18} />
                    </Link>
                    <span className="text-gray-400 dark:text-gray-500">Invoice</span>
                    <span className="text-gray-300 dark:text-gray-600">/</span>
                    <span className="font-medium text-gray-900 dark:text-white">Invoice List</span>
                </div>
                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-surface-dark border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 transition-all shadow-sm">
                        <FileDown size={16} />
                        Export
                    </button>
                    <Link
                        href="/invoices/new"
                        className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white rounded-lg text-sm font-medium shadow-md shadow-primary/30 transition-all"
                    >
                        <Plus size={16} />
                        Create Invoice
                    </Link>
                </div>
            </header>

            <div className="flex-1 overflow-y-auto p-8">
                <div className="max-w-7xl mx-auto space-y-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">All Invoices</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Manage and track all your generated invoices.
                        </p>
                    </div>

                    <div className="bg-surface-light dark:bg-surface-dark p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 flex flex-wrap gap-4 items-center justify-between">
                        <div className="relative flex-1 min-w-[240px] max-w-md">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                                <Search size={18} />
                            </span>
                            <input
                                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary dark:text-white transition-all outline-none"
                                placeholder="Search by Invoice ID, Client..."
                                type="text"
                            />
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                                <Calendar size={16} className="text-gray-400" />
                                Filter by Date
                                <ChevronDown size={16} className="text-gray-400" />
                            </button>
                            <button className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
                                <Filter size={16} className="text-gray-400" />
                                Status: All
                                <ChevronDown size={16} className="text-gray-400" />
                            </button>
                        </div>
                    </div>

                    <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                                        <th className="py-4 px-6 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    className="rounded border-gray-300 text-primary focus:ring-primary dark:bg-gray-800 dark:border-gray-600"
                                                    type="checkbox"
                                                />
                                                Invoice ID
                                            </div>
                                        </th>
                                        <th className="py-4 px-6 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Client Name
                                        </th>
                                        <th className="py-4 px-6 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Issue Date
                                        </th>
                                        <th className="py-4 px-6 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Due Date
                                        </th>
                                        <th className="py-4 px-6 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">
                                            Amount
                                        </th>
                                        <th className="py-4 px-6 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-center">
                                            Status
                                        </th>
                                        <th className="py-4 px-6 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {rows.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="py-10 px-6 text-center text-sm text-gray-500 dark:text-gray-400"
                                            >
                                                No invoices found. Create your first one!
                                            </td>
                                        </tr>
                                    )}
                                    {rows.map((invoice, index) => {
                                        const clientName = invoice.client?.name || "Unknown client";
                                        const clientEmail = invoice.client?.email || "—";
                                        const statusConfig =
                                            statusStyles[invoice.status ?? "draft"] || statusStyles.draft;
                                        const initials = getInitials(clientName);
                                        const avatarClass = avatarStyles[index % avatarStyles.length];

                                        return (
                                            <tr
                                                key={invoice.id}
                                                className="group hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                                            >
                                                <td className="py-4 px-6">
                                                    <div className="flex items-center gap-3">
                                                        <input
                                                            className="rounded border-gray-300 text-primary focus:ring-primary dark:bg-gray-800 dark:border-gray-600"
                                                            type="checkbox"
                                                        />
                                                        <span className="font-semibold text-primary dark:text-primary-dark hover:underline cursor-pointer">
                                                            {invoice.invoice_number}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <div className="flex items-center gap-3">
                                                        <div
                                                            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${avatarClass}`}
                                                        >
                                                            {initials}
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-gray-900 dark:text-white">
                                                                {clientName}
                                                            </div>
                                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                                                {clientEmail}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-300">
                                                    {invoice.issue_date
                                                        ? format(new Date(invoice.issue_date), "MMM dd, yyyy")
                                                        : "—"}
                                                </td>
                                                <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-300">
                                                    {invoice.due_date
                                                        ? format(new Date(invoice.due_date), "MMM dd, yyyy")
                                                        : "—"}
                                                </td>
                                                <td className="py-4 px-6 text-sm font-medium text-gray-900 dark:text-white text-right">
                                                    {formatCurrency(invoice.total ?? 0, invoice.currency)}
                                                </td>
                                                <td className="py-4 px-6 text-center">
                                                    <span
                                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig.wrapper}`}
                                                    >
                                                        <span
                                                            className={`w-1.5 h-1.5 rounded-full mr-1.5 ${statusConfig.dot}`}
                                                        ></span>
                                                        {statusConfig.label}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-6 text-right">
                                                    <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-all">
                                                        <MoreVertical size={18} />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                Showing{" "}
                                <span className="font-medium text-gray-900 dark:text-white">
                                    {totalRows === 0 ? 0 : 1}
                                </span>{" "}
                                to{" "}
                                <span className="font-medium text-gray-900 dark:text-white">
                                    {totalRows}
                                </span>{" "}
                                of{" "}
                                <span className="font-medium text-gray-900 dark:text-white">
                                    {totalRows}
                                </span>{" "}
                                results
                            </div>
                            <div className="flex items-center gap-2">
                                <button className="px-3 py-1 text-sm border border-gray-200 dark:border-gray-700 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed">
                                    Previous
                                </button>
                                <button className="px-3 py-1 text-sm border border-primary bg-primary text-white rounded-md hover:bg-primary-hover">
                                    1
                                </button>
                                <button className="px-3 py-1 text-sm border border-gray-200 dark:border-gray-700 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700">
                                    2
                                </button>
                                <button className="px-3 py-1 text-sm border border-gray-200 dark:border-gray-700 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700">
                                    3
                                </button>
                                <button className="px-3 py-1 text-sm border border-gray-200 dark:border-gray-700 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700">
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
