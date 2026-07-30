"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Sun, Moon } from 'lucide-react';
import { getTranslation, Language } from '@/lib/i18n';

type Theme = 'dark' | 'light';

interface ThemeToggleProps {
    className?: string;
    lang?: Language;
}

export function ThemeToggle({ className = 'header-icon-btn', lang = 'pt' }: ThemeToggleProps) {
    const [theme, setTheme] = useState<Theme>('dark');
    const t = getTranslation(lang);

    const applyTheme = useCallback((newTheme: Theme) => {
        setTheme(newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
    }, []);

    useEffect(() => {
        const savedTheme = localStorage.getItem('theme') as Theme | null;
        if (savedTheme) {
            applyTheme(savedTheme);
        }

        const handleThemeChange = (e: Event) => {
            const customEvent = e as CustomEvent<Theme>;
            if (customEvent.detail) {
                applyTheme(customEvent.detail);
            }
        };

        window.addEventListener('theme-change', handleThemeChange);
        return () => window.removeEventListener('theme-change', handleThemeChange);
    }, [applyTheme]);

    const toggleTheme = () => {
        const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
        localStorage.setItem('theme', nextTheme);
        window.dispatchEvent(new CustomEvent<Theme>('theme-change', { detail: nextTheme }));
    };

    const isDark = theme === 'dark';
    const label = isDark ? t.lightMode : t.darkMode;

    return (
        <button
            type="button"
            className={className}
            onClick={toggleTheme}
            title={label}
            aria-label={label}
        >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
    );
}
