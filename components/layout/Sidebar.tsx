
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
    return (
        <aside className="w-64 bg-black dark:bg-black text-gray-400 flex flex-col h-full flex-shrink-0 border-r border-gray-800 z-20">
            <div className="h-16 flex items-center px-6 border-b border-gray-800/50">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white">
                        <PanelLeftClose size={18} />
                    </div>
                    <span className="text-white font-bold text-lg tracking-tight">Invonemase</span>
                </div>
                <button className="ml-auto text-gray-500 hover:text-white transition-colors" type="button">
                    <ChevronLeft size={18} />
                </button>
            </div>

            <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
                {navItems.map((group) => (
                    <div key={group.label}>
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 mb-2">
                            {group.label}
                        </div>
                        <div className="space-y-1">
                            {group.items.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={clsx(
                                        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group",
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
                                    {item.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="p-4 border-t border-gray-800">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full border border-gray-700 bg-gray-800 flex items-center justify-center text-xs font-semibold text-white">
                        AU
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">Admin User</p>
                        <p className="text-xs text-gray-500 truncate">admin@invonemase.com</p>
                    </div>
                </div>
            </div>
        </aside>
    );
}
