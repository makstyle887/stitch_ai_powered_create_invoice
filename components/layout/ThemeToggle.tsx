"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import clsx from "clsx";

type ThemeMode = "light" | "dark";
const THEME_COOKIE = "theme";

const getSystemTheme = () => {
    if (typeof window === "undefined") return "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const readThemeCookie = () => {
    if (typeof document === "undefined") return null;
    try {
        const match = document.cookie.match(
            new RegExp(`(?:^|; )${THEME_COOKIE}=([^;]*)`)
        );
        return match ? (decodeURIComponent(match[1]) as ThemeMode) : null;
    } catch {
        return null;
    }
};

const writeThemeCookie = (value: ThemeMode) => {
    if (typeof document === "undefined") return;
    try {
        const maxAge = 60 * 60 * 24 * 365;
        document.cookie = `${THEME_COOKIE}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; SameSite=Lax`;
    } catch {
        // Ignore cookie failures (e.g. privacy modes).
    }
};

const applyTheme = (value: ThemeMode) => {
    document.documentElement.classList.toggle("dark", value === "dark");
    document.documentElement.style.colorScheme = value;
};

export function ThemeToggle() {
    const [theme, setTheme] = useState<ThemeMode>(() => {
        if (typeof document === "undefined") return "light";
        return document.documentElement.classList.contains("dark") ? "dark" : "light";
    });

    useEffect(() => {
        const storedTheme = readThemeCookie();
        const initialTheme =
            storedTheme === "light" || storedTheme === "dark"
                ? storedTheme
                : getSystemTheme();
        setTheme(initialTheme);
        applyTheme(initialTheme);
    }, []);

    const toggleTheme = () => {
        setTheme((current) => {
            const nextTheme: ThemeMode = current === "dark" ? "light" : "dark";
            applyTheme(nextTheme);
            writeThemeCookie(nextTheme);
            return nextTheme;
        });
    };

    const isDark = theme === "dark";

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-primary hover:bg-primary-hover text-white shadow-lg flex items-center justify-center transition-transform duration-200 hover:scale-105"
        >
            <Sun
                size={18}
                className={clsx(
                    "absolute transition-all duration-200",
                    isDark ? "opacity-0 scale-75" : "opacity-100 scale-100"
                )}
            />
            <Moon
                size={18}
                className={clsx(
                    "absolute transition-all duration-200",
                    isDark ? "opacity-100 scale-100" : "opacity-0 scale-75"
                )}
            />
        </button>
    );
}
