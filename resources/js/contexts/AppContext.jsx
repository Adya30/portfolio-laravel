import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { translations } from '../lib/i18n';

const AppContext = createContext(null);

export function AppProvider({ children, initialActiveNav = 'beranda' }) {
    const [dark, setDark] = useState(() => {
        try {
            return localStorage.getItem('theme') === 'dark';
        } catch {
            return false;
        }
    });

    const [lang, setLangState] = useState(() => {
        try {
            return localStorage.getItem('lang') || 'en';
        } catch {
            return 'en';
        }
    });

    const [activeNav, setActiveNav] = useState(initialActiveNav);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', dark);
        const themeColor = document.querySelector('meta[name="theme-color"]');
        if (themeColor) {
            themeColor.setAttribute('content', dark ? '#050508' : '#e2e8f0');
        }
        try {
            localStorage.setItem('theme', dark ? 'dark' : 'light');
        } catch {}
    }, [dark]);

    useEffect(() => {
        document.documentElement.setAttribute('lang', lang);
        document.documentElement.setAttribute('data-lang', lang);
        try {
            localStorage.setItem('lang', lang);
        } catch {}
    }, [lang]);

    const toggleTheme = useCallback(() => {
        setDark((prev) => !prev);
    }, []);

    const setLang = useCallback((nextLang) => {
        setLangState(nextLang === 'id' ? 'id' : 'en');
    }, []);

    const t = useCallback(
        (key) => {
            return translations[lang]?.[key] ?? translations.en?.[key] ?? key;
        },
        [lang]
    );

    const L = useCallback(
        (en, idn) => {
            if (lang === 'id' && idn !== null && idn !== undefined && String(idn).trim() !== '') {
                return idn;
            }
            return en;
        },
        [lang]
    );

    return (
        <AppContext.Provider value={{ dark, toggleTheme, lang, setLang, t, L, activeNav, setActiveNav }}>
            {children}
        </AppContext.Provider>
    );
}

export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx) {
        throw new Error('useApp must be used inside AppProvider');
    }
    return ctx;
}
