"use client";

import { createContext, useContext, useMemo, useState } from "react";

type SidebarContextValue = {
    isCollapsed: boolean;
    setCollapsed: (value: boolean) => void;
    toggle: () => void;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
    const [isCollapsed, setCollapsed] = useState(false);

    const value = useMemo(
        () => ({
            isCollapsed,
            setCollapsed,
            toggle: () => setCollapsed((prev) => !prev),
        }),
        [isCollapsed]
    );

    return (
        <SidebarContext.Provider value={value}>
            {children}
        </SidebarContext.Provider>
    );
}

export function useSidebar() {
    const context = useContext(SidebarContext);
    if (!context) {
        throw new Error("useSidebar must be used within SidebarProvider");
    }
    return context;
}
