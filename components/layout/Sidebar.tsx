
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
    ChevronLeft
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
        <aside className="w-64 bg-black dark:bg-black text-slate-400 flex flex-col h-full flex-shrink-0 transition-colors duration-300 z-20">
            <div className="h-16 flex items-center px-6 border-b border-white/10">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white mr-3">
                    <PanelLeftClose size={20} />
                </div>
                <span className="text-white font-bold text-lg tracking-wide">Invonemase</span>
                <ChevronLeft className="ml-auto text-slate-500 cursor-pointer hover:text-white" size={20} />
            </div>

            <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-6">
                {navItems.map((group) => (
                    <div key={group.label}>
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-2">
                            {group.label}
                        </div>
                        <div className="space-y-1">
                            {group.items.map((item) => (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    className={clsx(
                                        "flex items-center px-3 py-2 rounded-lg transition-colors",
                                        item.active
                                            ? "bg-primary text-white shadow-lg shadow-primary/30"
                                            : "hover:bg-white/5 hover:text-white"
                                    )}
                                >
                                    <item.icon className="mr-3" size={20} />
                                    {item.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                ))}
            </nav>
        </aside>
    );
}
