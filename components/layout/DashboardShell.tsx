"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { InvoiceDraftProvider } from "@/components/invoice/InvoiceDraftContext";
import { SidebarProvider } from "@/components/layout/SidebarContext";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export function DashboardShell({ children }: { children: React.ReactNode }) {
    return (
        <SidebarProvider>
            <InvoiceDraftProvider>
                <div className="flex h-screen bg-background-light dark:bg-background-dark text-gray-900 dark:text-gray-100 overflow-hidden">
                    <Sidebar />

                    <div className="flex-1 flex flex-col h-full overflow-hidden relative">
                        <main className="flex-1 overflow-hidden relative">
                            {children}
                            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 dark:bg-primary/10 rounded-full blur-3xl -z-10 translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
                        </main>
                    </div>
                    <ThemeToggle />
                </div>
            </InvoiceDraftProvider>
        </SidebarProvider>
    );
}
