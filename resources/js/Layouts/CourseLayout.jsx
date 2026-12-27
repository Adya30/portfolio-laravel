import React, { useEffect } from 'react';
import { Head } from '@inertiajs/react';
import { useApp } from '../contexts/AppContext';

export function CourseToggles() {
    const { dark, toggleTheme } = useApp();

    return (
        <div className="flex items-center gap-1.5">
            <button
                type="button"
                onClick={toggleTheme}
                className="w-8 h-8 rounded-xl bg-slate-100/80 dark:bg-white/5 hover:bg-slate-200/80 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-200 transition-all cursor-pointer"
                aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            >
                <i className={`text-sm ${dark ? 'ri-sun-line text-amber-400' : 'ri-moon-line'}`} />
            </button>
        </div>
    );
}

export default function CourseLayout({ children, topbar, title }) {
    useEffect(() => {
        document.documentElement.classList.remove('admin-page');
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] text-slate-800 dark:text-white transition-colors duration-300">
            {title && <Head title={title} />}
            {topbar}
            <main>{children}</main>
        </div>
    );
}
