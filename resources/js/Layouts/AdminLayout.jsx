import React, { useEffect, useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useApp } from '../contexts/AppContext';
import AiChat from '../Components/Admin/AiChat';

export default function AdminLayout({ children, title = 'Admin Panel', pageTitle = 'Dashboard', activeMenu = 'dashboard' }) {
    const { dark, toggleTheme } = useApp();
    const { auth, flash, urls } = usePage().props;
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        try {
            return localStorage.getItem('admin_sidebar_collapsed') === 'true';
        } catch {
            return false;
        }
    });
    const [toast, setToast] = useState(null);

    useEffect(() => {
        document.documentElement.classList.add('admin-page');
        return () => document.documentElement.classList.remove('admin-page');
    }, []);

    useEffect(() => {
        if (flash?.success) {
            setToast({ type: 'success', text: flash.success });
        } else if (flash?.error) {
            setToast({ type: 'error', text: flash.error });
        } else {
            setToast(null);
        }
    }, [flash]);

    const toggleDesktopSidebar = () => {
        const next = !sidebarCollapsed;
        setSidebarCollapsed(next);
        try {
            localStorage.setItem('admin_sidebar_collapsed', next ? 'true' : 'false');
            document.cookie = `admin_sidebar_collapsed=${next ? 'true' : 'false'}; path=/; max-age=31536000; SameSite=Lax`;
            document.documentElement.classList.toggle('sidebar-collapsed', next);
        } catch {}
    };

    const allNav = [
        { id: 'dashboard', href: '/admin', label: 'Dashboard', icon: 'ri-dashboard-fill' },
        { id: 'courses', href: '/admin/courses', label: 'Materi', icon: 'ri-book-open-line' },
        { id: 'certificates', href: '/admin/certificates', label: 'Certificate', icon: 'ri-article-line' },
        { id: 'projects', href: '/admin/projects', label: 'Kelola Project', icon: 'ri-folder-open-line' },
        { id: 'categories', href: '/admin/categories', label: 'Kategori', icon: 'ri-price-tag-3-line' },
        { id: 'tools', href: '/admin/tools', label: 'Tools', icon: 'ri-tools-line' },
        { id: 'experiences', href: '/admin/experiences', label: 'Pengalaman', icon: 'ri-briefcase-line' },
        { id: 'users', href: '/admin/users', label: 'Kelola User', icon: 'ri-user-settings-line' },
        { id: 'profile', href: '/admin/profile', label: 'Profil', icon: 'ri-user-line' },
    ];

    const navItems = auth?.user?.is_materi_only ? allNav.filter((n) => n.id === 'courses') : allNav;

    const handleLogout = (e) => {
        e.preventDefault();
        router.post(urls?.logout || '/logout');
    };

    return (
        <div className="admin-body h-screen max-h-screen overflow-hidden bg-[#eceff3] dark:bg-[#070b14] text-slate-800 dark:text-slate-100 flex flex-col antialiased transition-colors duration-300 select-none px-[10px] pb-[10px] sm:px-[14px] sm:pb-[14px] pt-0">
            <Head title={`${title} - Adya Portfolio`} />

            {sidebarOpen && (
                <div
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden"
                />
            )}

            <div className="flex-1 h-full max-h-full min-h-0 flex flex-col lg:flex-row gap-2.5 sm:gap-3 lg:gap-3 overflow-hidden">
                {/* Sidebar */}
                <aside
                    className={`admin-sidebar fixed top-0 bottom-2.5 sm:bottom-3.5 left-2.5 z-50 max-w-[calc(100vw-1.5rem)] bg-[#0f172a] text-slate-300 rounded-t-none rounded-b-[24px] sm:rounded-b-[28px] shadow-2xl flex flex-col border border-t-0 border-white/5 lg:static lg:inset-auto lg:z-10 lg:shrink-0 lg:h-full lg:max-h-full lg:overflow-hidden transition-transform duration-200 ${
                        sidebarOpen ? 'translate-x-0' : '-translate-x-[110%] lg:translate-x-0'
                    } ${sidebarCollapsed ? 'w-72 lg:w-[74px] p-5 lg:p-3' : 'w-72 lg:w-64 xl:w-72 p-5 sm:p-6'}`}
                >
                    {!sidebarCollapsed && (
                        <div className="sidebar-brand shrink-0 pb-3.5 mb-3.5 border-b border-white/10">
                            <div className="flex items-center justify-between w-full">
                                <Link href="/admin" className="flex items-center gap-1 group">
                                    <span className="font-poppins font-extrabold text-xl text-orange-500">Adya</span>
                                    <span className="font-poppins font-bold text-xl text-white">’s Portfolio</span>
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setSidebarOpen(false)}
                                    className="lg:hidden w-8 h-8 rounded-lg bg-white/10 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
                                    aria-label="Tutup menu"
                                >
                                    <i className="ri-close-line text-lg" />
                                </button>
                            </div>
                        </div>
                    )}

                    <nav className="flex-1 min-h-0 overflow-y-auto no-scrollbar space-y-1.5">
                        {navItems.map((item) => {
                            const isActive = activeMenu === item.id;
                            return (
                                <Link
                                    key={item.id}
                                    href={item.href}
                                    title={item.label}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`sidebar-link flex items-center rounded-xl text-sm font-semibold transition-colors duration-200 ${
                                        isActive
                                            ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                                            : 'text-slate-300/90 hover:text-white hover:bg-white/5'
                                    } ${sidebarCollapsed ? 'lg:justify-center lg:p-3 gap-3.5 px-4 py-3' : 'gap-3.5 px-4 py-3'}`}
                                >
                                    <i className={`${item.icon} text-lg shrink-0`} />
                                    <span className={`sidebar-text truncate ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                                        {item.label}
                                    </span>
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="shrink-0 pt-3 mt-3 border-t border-white/10 flex flex-col gap-2">
                        <a
                            href={urls?.landing || '/'}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Lihat Website"
                            className={`sidebar-link w-full text-slate-200 hover:text-white hover:bg-white/5 border border-white/10 font-semibold text-sm rounded-xl flex items-center justify-center transition-colors ${
                                sidebarCollapsed ? 'lg:p-3 gap-2 py-2.5 px-3' : 'gap-2 py-2.5 px-3'
                            }`}
                        >
                            <i className="ri-external-link-line text-base shrink-0" />
                            <span className={`sidebar-text ${sidebarCollapsed ? 'lg:hidden' : ''}`}>Lihat Website</span>
                        </a>

                        <button
                            type="button"
                            onClick={handleLogout}
                            id="btn-admin-logout"
                            title="Logout"
                            className={`sidebar-link w-full bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-sm rounded-xl flex items-center justify-center shadow-sm shadow-red-600/30 transition-colors cursor-pointer ${
                                sidebarCollapsed ? 'lg:p-3 gap-2 py-2.5 px-3' : 'gap-2 py-2.5 px-3'
                            }`}
                        >
                            <i className="ri-logout-box-r-line text-base shrink-0" />
                            <span className={`sidebar-text ${sidebarCollapsed ? 'lg:hidden' : ''}`}>Logout</span>
                        </button>
                    </div>
                </aside>

                {/* Unified Main Card Container (flush top edge, rounded bottom) */}
                <main className="flex-1 bg-white dark:bg-[#0f172a] rounded-t-none rounded-b-[24px] sm:rounded-b-[28px] shadow-sm border border-t-0 border-slate-200/80 dark:border-white/10 flex flex-col min-w-0 h-full max-h-full overflow-hidden transition-colors duration-300">
                    <header className="px-5 sm:px-7 lg:px-8 py-5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
                        <div className="flex items-center gap-3 min-w-0">
                            <button
                                type="button"
                                onClick={() => setSidebarOpen(true)}
                                className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
                                aria-label="Buka menu"
                            >
                                <i className="ri-menu-2-line text-lg" />
                            </button>

                            <button
                                type="button"
                                onClick={toggleDesktopSidebar}
                                className="hidden lg:flex w-9 h-9 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer active:scale-95"
                                title={sidebarCollapsed ? 'Munculkan Panel Sidebar' : 'Sembunyikan Panel Sidebar'}
                                aria-label={sidebarCollapsed ? 'Munculkan Panel Sidebar' : 'Sembunyikan Panel Sidebar'}
                            >
                                <i
                                    className={`text-lg ${
                                        sidebarCollapsed ? 'ri-menu-unfold-line' : 'ri-menu-fold-line'
                                    }`}
                                />
                            </button>

                            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-poppins tracking-tight truncate">
                                {pageTitle}
                            </h1>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                            <button
                                type="button"
                                onClick={toggleTheme}
                                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer active:scale-95"
                                aria-label={dark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
                                title={dark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
                            >
                                <i
                                    className={`text-xl leading-none ${
                                        dark ? 'ri-sun-line text-amber-400' : 'ri-moon-line text-slate-800 dark:text-white'
                                    }`}
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                    </header>

                    <div className="p-5 sm:p-7 lg:p-8 flex-1 min-h-0 overflow-y-auto custom-scrollbar select-text">
                        {toast && (
                            <div
                                className={`mb-5 flex items-center justify-between gap-2.5 text-sm font-medium px-4 py-3 rounded-xl shadow-xs border ${
                                    toast.type === 'success'
                                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/40 text-emerald-700 dark:text-emerald-300'
                                        : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800/40 text-red-700 dark:text-red-300'
                                }`}
                            >
                                <div className="flex items-center gap-2.5">
                                    <i
                                        className={`${
                                            toast.type === 'success' ? 'ri-checkbox-circle-line' : 'ri-error-warning-line'
                                        } text-lg shrink-0`}
                                    />
                                    <span>{toast.text}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setToast(null)}
                                    className="cursor-pointer opacity-70 hover:opacity-100"
                                >
                                    <i className="ri-close-line" />
                                </button>
                            </div>
                        )}

                        {children}
                    </div>
                </main>
            </div>

            {!auth?.user?.is_materi_only && <AiChat />}
        </div>
    );
}
