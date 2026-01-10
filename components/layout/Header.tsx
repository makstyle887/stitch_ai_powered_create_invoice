
import { Eye, Save, Download, ArrowLeft } from "lucide-react";
import Link from 'next/link';

export function Header() {
    return (
        <header className="h-16 flex items-center justify-between px-8 bg-surface-light dark:bg-surface-dark border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
            <div className="flex items-center text-sm text-slate-500 dark:text-slate-400">
                <Link href="/invoices" className="mr-4 hover:text-primary transition-colors">
                    <ArrowLeft size={20} />
                </Link>
                <span className="text-primary font-medium">Invoice</span>
                <span className="mx-2">/</span>
                <span className="text-slate-800 dark:text-slate-200">Create Invoice</span>
            </div>

            <div className="flex items-center space-x-3">
                <button className="flex items-center px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors">
                    <Eye size={16} className="mr-2" />
                    Preview
                </button>
                <button className="px-4 py-2 text-sm font-medium text-primary bg-purple-50 dark:bg-primary/10 border border-transparent rounded-lg hover:bg-purple-100 dark:hover:bg-primary/20 transition-colors">
                    Save as Draft
                </button>
                <button className="flex items-center px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg shadow-lg shadow-primary/30 hover:bg-primary-hover transition-colors">
                    <Download size={16} className="mr-2" />
                    Download Invoice
                </button>
            </div>
        </header>
    );
}
