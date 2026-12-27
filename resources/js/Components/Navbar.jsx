import React, { useEffect, useRef } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { useApp } from '../contexts/AppContext';

export default function Navbar({ activeNav = 'beranda' }) {
    const { dark, toggleTheme, lang, setLang, t, activeNav: ctxActive, setActiveNav } = useApp();
    const { urls } = usePage().props;
    const mobileNavRef = useRef(null);

    const active = ctxActive || activeNav || 'beranda';

    const menuItems = [
        { id: 'beranda', tKey: 'navHome', label: 'Home', href: '#beranda', icon: 'ri-home-5-line' },
        { id: 'tentang', tKey: 'navAbout', label: 'About', href: '#tentang', icon: 'ri-user-3-line' },
        { id: 'proyek', tKey: 'navProjects', label: 'Projects', href: '#proyek', icon: 'ri-folder-open-line' },
        { id: 'experiences', tKey: 'navExperiences', label: 'Experiences', href: '#experiences', icon: 'ri-briefcase-line' },
        { id: 'certificates', tKey: 'navCertificates', label: 'Certificates', href: '#certificates', icon: 'ri-award-line' },
        { id: 'kontak', tKey: 'navContact', label: 'Contact', href: '#kontak', icon: 'ri-chat-3-line' },
        { id: 'course', tKey: 'navCourse', label: 'Course', href: urls?.courseIndex || '/course', icon: 'ri-book-open-line', external: true },
    ];

    useEffect(() => {
        setActiveNav(activeNav);
    }, [activeNav, setActiveNav]);

    useEffect(() => {
        const container = mobileNavRef.current;
        if (!container) return;
        const activeEl = container.querySelector(`[data-nav-id="${active}"]`);
        if (activeEl) {
            activeEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
    }, [active]);

    const scrollToSection = (e, href, id) => {
        e.preventDefault();
        const targetEl = document.querySelector(href);
        if (targetEl) {
            setActiveNav(id);
            targetEl.scrollIntoView({ behavior: 'smooth' });
        } else {
            router.visit(`${urls?.landing || '/'}${href}`);
        }
    };

    return (
        <>
            {/* Desktop Navbar */}
            <div className="fixed top-4 md:top-5 left-0 right-0 z-50 hidden md:block">
                <nav className="mx-auto w-[calc(100%-2.5rem)] max-w-6xl transition-all duration-300 rounded-2xl sm:rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md shadow-[0_10px_30px_-8px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_30px_-8px_rgba(0,0,0,0.65)] py-2.5 px-6 lg:px-8">
                    <div className="flex items-center justify-between gap-4">
                        <a
                            href="#beranda"
                            onClick={(e) => scrollToSection(e, '#beranda', 'beranda')}
                            className="flex items-center font-poppins font-bold text-lg lg:text-xl tracking-tight select-none shrink-0 group transition-transform active:scale-95"
                        >
                            <span className="text-orange-500">Adya</span>
                            <span className="text-slate-900 dark:text-white">’s Portfolio</span>
                        </a>

                        <div className="flex items-center gap-1 lg:gap-2 xl:gap-3 overflow-x-auto scrollbar-none">
                            {menuItems.map((item) =>
                                item.external ? (
                                    <Link
                                        key={item.id}
                                        href={item.href}
                                        className={`inline-block transition-all duration-300 select-none shrink-0 text-sm font-bold rounded-full ${
                                            active === item.id
                                                ? 'bg-orange-500 text-white px-4 lg:px-5 py-1.5 lg:py-2 shadow-sm'
                                                : 'text-slate-900 dark:text-slate-100 hover:text-orange-500 dark:hover:text-orange-400 hover:bg-orange-500/10 dark:hover:bg-white/10 hover:-translate-y-0.5 px-2.5 lg:px-3.5 py-1.5 lg:py-2'
                                        }`}
                                    >
                                        {t(item.tKey)}
                                    </Link>
                                ) : (
                                    <a
                                        key={item.id}
                                        href={item.href}
                                        onClick={(e) => scrollToSection(e, item.href, item.id)}
                                        className={`inline-block transition-all duration-300 select-none shrink-0 text-sm font-bold rounded-full cursor-pointer ${
                                            active === item.id
                                                ? 'bg-orange-500 text-white px-4 lg:px-5 py-1.5 lg:py-2 shadow-sm'
                                                : 'text-slate-900 dark:text-slate-100 hover:text-orange-500 dark:hover:text-orange-400 hover:bg-orange-500/10 dark:hover:bg-white/10 hover:-translate-y-0.5 px-2.5 lg:px-3.5 py-1.5 lg:py-2'
                                        }`}
                                    >
                                        {t(item.tKey)}
                                    </a>
                                )
                            )}
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                            <div className="inline-flex items-center p-0.5 rounded-full border border-slate-300 dark:border-white/20 bg-slate-100/90 dark:bg-white/10 select-none">
                                <button
                                    onClick={() => setLang('en')}
                                    type="button"
                                    className={`px-2.5 py-1 text-xs rounded-full transition-all duration-200 cursor-pointer ${
                                        lang === 'en'
                                            ? 'bg-orange-500 text-white font-bold'
                                            : 'text-slate-600 dark:text-slate-300 hover:text-orange-500 dark:hover:text-orange-400 font-semibold'
                                    }`}
                                >
                                    EN
                                </button>
                                <button
                                    onClick={() => setLang('id')}
                                    type="button"
                                    className={`px-2.5 py-1 text-xs rounded-full transition-all duration-200 cursor-pointer ${
                                        lang === 'id'
                                            ? 'bg-orange-500 text-white font-bold'
                                            : 'text-slate-600 dark:text-slate-300 hover:text-orange-500 dark:hover:text-orange-400 font-semibold'
                                    }`}
                                >
                                    ID
                                </button>
                            </div>

                            <button
                                onClick={toggleTheme}
                                type="button"
                                className="w-8 h-8 lg:w-9 lg:h-9 rounded-xl bg-slate-100/90 dark:bg-white/10 hover:bg-slate-200/90 dark:hover:bg-white/20 border border-slate-300 dark:border-white/20 flex items-center justify-center text-slate-800 dark:text-slate-100 transition-all cursor-pointer active:scale-95 shrink-0"
                                aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
                            >
                                <i
                                    className={`text-sm lg:text-base leading-none ${
                                        dark ? 'ri-sun-line text-amber-400' : 'ri-moon-line text-slate-800'
                                    }`}
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                    </div>
                </nav>
            </div>

            {/* Mobile Navbar */}
            <nav className="fixed top-[calc(0.75rem+env(safe-area-inset-top,0px))] left-3 right-3 z-50 md:hidden max-w-full">
                <div className="relative rounded-2xl sm:rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md shadow-[0_10px_25px_-5px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_25px_-5px_rgba(0,0,0,0.7)] px-3 py-2 flex items-center justify-between gap-2">
                    <div
                        ref={mobileNavRef}
                        data-mobile-nav-scroll
                        className="flex-1 min-w-0 overflow-x-auto scrollbar-none py-0.5 scroll-smooth pr-1"
                    >
                        <div className="w-full min-w-max flex items-center justify-between gap-1 sm:gap-1.5">
                            {menuItems.map((item) => {
                                const isActive = active === item.id;
                                const commonClass = `flex items-center justify-center shrink-0 transition-all duration-300 active:scale-95 select-none ${
                                    isActive
                                        ? 'bg-orange-500 text-white rounded-full px-3 py-1.5 gap-1.5 shadow-sm'
                                        : 'w-8 h-8 rounded-full text-slate-700 dark:text-slate-300 hover:text-orange-500 dark:hover:text-orange-400 hover:bg-slate-100 dark:hover:bg-white/10'
                                }`;

                                if (item.external) {
                                    return (
                                        <Link
                                            key={item.id}
                                            href={item.href}
                                            data-nav-id={item.id}
                                            title={t(item.tKey)}
                                            aria-label={t(item.tKey)}
                                            className={commonClass}
                                        >
                                            <i className={`${item.icon} text-base leading-none shrink-0`} aria-hidden="true" />
                                            {isActive && (
                                                <span className="text-xs font-bold whitespace-nowrap overflow-hidden">
                                                    {t(item.tKey)}
                                                </span>
                                            )}
                                        </Link>
                                    );
                                }

                                return (
                                    <a
                                        key={item.id}
                                        href={item.href}
                                        data-nav-id={item.id}
                                        onClick={(e) => scrollToSection(e, item.href, item.id)}
                                        title={t(item.tKey)}
                                        aria-label={t(item.tKey)}
                                        className={`${commonClass} cursor-pointer`}
                                    >
                                        <i className={`${item.icon} text-base leading-none shrink-0`} aria-hidden="true" />
                                        {isActive && (
                                            <span className="text-xs font-bold whitespace-nowrap overflow-hidden">
                                                {t(item.tKey)}
                                            </span>
                                        )}
                                    </a>
                                );
                            })}
                        </div>
                    </div>

                    <div className="w-px h-5 bg-slate-200 dark:bg-white/10 shrink-0" />

                    <div className="flex items-center gap-1.5 shrink-0">
                        <div className="inline-flex items-center p-0.5 rounded-full border border-slate-300 dark:border-white/20 bg-slate-100/90 dark:bg-white/10 select-none">
                            <button
                                onClick={() => setLang('en')}
                                type="button"
                                className={`px-2 py-0.5 text-[10px] rounded-full transition-all duration-200 cursor-pointer ${
                                    lang === 'en'
                                        ? 'bg-orange-500 text-white font-bold'
                                        : 'text-slate-600 dark:text-slate-300 hover:text-orange-500 dark:hover:text-orange-400 font-semibold'
                                }`}
                            >
                                EN
                            </button>
                            <button
                                onClick={() => setLang('id')}
                                type="button"
                                className={`px-2 py-0.5 text-[10px] rounded-full transition-all duration-200 cursor-pointer ${
                                    lang === 'id'
                                        ? 'bg-orange-500 text-white font-bold'
                                        : 'text-slate-600 dark:text-slate-300 hover:text-orange-500 dark:hover:text-orange-400 font-semibold'
                                }`}
                            >
                                ID
                            </button>
                        </div>

                        <button
                            onClick={toggleTheme}
                            type="button"
                            className="w-7 h-7 rounded-lg bg-slate-100/90 dark:bg-white/10 hover:bg-slate-200/90 dark:hover:bg-white/20 border border-slate-300 dark:border-white/20 flex items-center justify-center text-slate-800 dark:text-slate-100 transition-all cursor-pointer shrink-0"
                            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
                        >
                            <i
                                className={`text-xs leading-none ${
                                    dark ? 'ri-sun-line text-amber-400' : 'ri-moon-line text-slate-800'
                                }`}
                                aria-hidden="true"
                            />
                        </button>
                    </div>
                </div>
            </nav>
        </>
    );
}
