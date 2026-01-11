"use client";

import Link from "next/link";
import {
    LayoutDashboard,
    FileText,
    Users,
    Package,
    Files,
    HelpCircle,
    Settings,
    PanelLeftClose,
    ChevronLeft,
} from "lucide-react";
import clsx from "clsx";
import { useSidebar } from "@/components/layout/SidebarContext";

const navItems = [
    {
        label: "Main", items: [
            { name: "Overview", icon: LayoutDashboard, href: "/" },
            { name: "Invoices", icon: FileText, href: "/invoices", active: true }, // Active for demo
            { name: "Clients", icon: Users, href: "/clients" },
            { name: "Products", icon: Package, href: "/products" },
        ]
    },
    {
        label: "Others", items: [
            { name: "Templates", icon: Files, href: "/templates" },
            { name: "Help & Support", icon: HelpCircle, href: "/help" },
            { name: "Settings", icon: Settings, href: "/settings" },
        ]
    }
];

export function Sidebar() {
    const { isCollapsed, toggle } = useSidebar();

    return (
        <aside
            className={clsx(
                "bg-black dark:bg-black text-gray-400 flex flex-col h-full flex-shrink-0 border-r border-gray-800 z-20 overflow-hidden transition-[width] duration-300 ease-in-out",
                isCollapsed ? "w-20" : "w-64"
            )}
        >
            <div className={clsx("h-16 flex items-center border-b border-gray-800/50", isCollapsed ? "px-4" : "px-6")}>
                <div className={clsx("flex items-center gap-3 flex-1", isCollapsed && "justify-center")}>
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
                        <PanelLeftClose size={18} />
                    </div>
                    <span
                        className={clsx(
                            "text-white font-bold text-lg tracking-tight whitespace-nowrap transition-all duration-300",
                            isCollapsed ? "opacity-0 max-w-0 overflow-hidden" : "opacity-100 max-w-[140px]"
                        )}
                    >
                        Invonemase
                    </span>
                </div>
                <button
                    className="ml-auto text-gray-500 hover:text-white transition-colors"
                    type="button"
                    onClick={toggle}
                    aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                    <ChevronLeft
                        size={18}
                        className={clsx("transition-transform duration-300", isCollapsed && "rotate-180")}
                    />
                </button>
            </div>

            <nav className={clsx("flex-1 overflow-y-auto py-6 space-y-1", isCollapsed ? "px-2" : "px-3")}>
                {navItems.map((group) => (
                    <div key={group.label}>
                        <div
                            className={clsx(
                                "text-xs font-semibold text-gray-500 uppercase tracking-wider transition-all duration-300",
                                isCollapsed ? "opacity-0 max-h-0 overflow-hidden px-2 mb-0" : "opacity-100 px-3 mb-2"
                            )}
                        >
                            {group.label}
                        </div>
                        <div className="space-y-1">
                            {group.items.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    title={item.name}
                                    className={clsx(
                                        "flex items-center rounded-lg text-sm font-medium transition-all group",
                                        isCollapsed ? "justify-center px-2 py-2.5" : "gap-3 px-3 py-2.5",
                                        item.active
                                            ? "bg-gradient-to-r from-primary to-indigo-600 text-white shadow-lg shadow-purple-900/20"
                                            : "text-gray-400 hover:text-white hover:bg-gray-900"
                                    )}
                                >
                                    <item.icon
                                        className={clsx(
                                            "text-xl transition-colors",
                                            item.active ? "text-white" : "group-hover:text-primary"
                                        )}
                                        size={20}
                                    />
                                    <span
                                        className={clsx(
                                            "whitespace-nowrap transition-all duration-300",
                                            isCollapsed ? "opacity-0 max-w-0 overflow-hidden" : "opacity-100 max-w-[140px]"
                                        )}
                                    >
                                        {item.name}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </div>
                ))}
            </nav>

            <div className={clsx("border-t border-gray-800", isCollapsed ? "p-3" : "p-4")}>
                <div className={clsx("flex items-center gap-3", isCollapsed && "justify-center")}>
                    <div className="w-9 h-9 rounded-full border border-gray-700 bg-gray-800 flex items-center justify-center text-xs font-semibold text-white">
                        AU
                    </div>
                    <div
                        className={clsx(
                            "flex-1 min-w-0 transition-all duration-300",
                            isCollapsed ? "opacity-0 max-w-0 overflow-hidden" : "opacity-100"
                        )}
                    >
                        <p className="text-sm font-medium text-white truncate">Admin User</p>
                        <p className="text-xs text-gray-500 truncate">admin@invonemase.com</p>
                    </div>
                </div>
            </div>
        </aside>
    );
}
