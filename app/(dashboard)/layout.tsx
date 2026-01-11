import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { InvoiceDraftProvider } from "@/components/invoice/InvoiceDraftContext";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <InvoiceDraftProvider>
            <div className="flex h-screen bg-background-light dark:bg-background-dark text-slate-800 dark:text-slate-100 overflow-hidden">
                <Sidebar />

                <div className="flex-1 flex flex-col h-full overflow-hidden relative">
                    <Header />

                    <main className="flex-1 overflow-y-auto p-8 relative">
                        {children}
                        {/* Decorative blur effect */}
                        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 dark:bg-primary/10 rounded-full blur-3xl -z-10 translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
                    </main>
                </div>
            </div>
        </InvoiceDraftProvider>
    );
}
