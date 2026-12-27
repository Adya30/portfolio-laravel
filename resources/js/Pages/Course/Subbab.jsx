import React, { useEffect, useState } from 'react';
import { Link } from '@inertiajs/react';
import CourseLayout, { CourseToggles } from '../../Layouts/CourseLayout';
import PageBackground from '../../Components/PageBackground';
import ContentBlocks from '../../Components/ContentBlocks';
import { useApp } from '../../contexts/AppContext';

export default function CourseSubbab({
    course,
    subbabTitle = 'Subbab',
    subbabBlocks = [],
    tocItems = [],
    subbabs = [],
    currentSubbabIndex = 0,
    currentSubbabPos = 0,
    prevSubbab = null,
    nextSubbab = null,
}) {
    const { t } = useApp();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [tocOpen, setTocOpen] = useState(false);
    const [activeHeading, setActiveHeading] = useState(tocItems[0]?.id || '');

    const hasToc = tocItems.length > 0;

    useEffect(() => {
        if (!tocItems.length) return;

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        setActiveHeading(entry.target.id);
                    }
                }
            },
            { rootMargin: '-90px 0px -70% 0px', threshold: 0.1 }
        );

        tocItems.forEach((item) => {
            const el = document.getElementById(item.id);
            if (el) observer.observe(el);
        });

        return () => observer.disconnect();
    }, [tocItems]);

    const scrollToHeading = (e, id) => {
        e.preventDefault();
        setTocOpen(false);
        const target = document.getElementById(id);
        if (target) {
            const rect = target.getBoundingClientRect();
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            window.scrollTo({ top: Math.max(0, rect.top + scrollTop - 90), behavior: 'smooth' });
            history.replaceState(null, '', `#${id}`);
            setActiveHeading(id);
        }
    };

    const topbar = (
        <div className="fixed top-4 left-4 right-4 z-100 flex items-center justify-between pointer-events-none">
            <div className="pointer-events-auto">
                <button
                    type="button"
                    onClick={() => setSidebarOpen((prev) => !prev)}
                    aria-label={t('toggleSidebar')}
                    title={t('toggleSidebar')}
                    className="focus-ring lg:hidden w-10 h-10 flex items-center justify-center rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/90 dark:bg-[#0a0a0f]/90 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-300 cursor-pointer shadow-sm"
                >
                    <i className="ri-menu-line text-lg" />
                </button>
            </div>
            <div className="pointer-events-auto ml-auto flex items-center gap-2 p-1 rounded-xl border bg-white/90 dark:bg-[#0a0a0f]/90 border-slate-200 dark:border-white/10">
                <CourseToggles />
            </div>
        </div>
    );

    return (
        <CourseLayout topbar={topbar} title={`${subbabTitle} | ${course.nama}`}>
            <PageBackground />

            <div className="relative z-20 flex min-h-screen pt-4">
                {/* Mobile Backdrop */}
                {sidebarOpen && (
                    <div
                        onClick={() => setSidebarOpen(false)}
                        className="fixed inset-0 z-105 bg-black/50 backdrop-blur-sm lg:hidden"
                    />
                )}

                {/* Left Fixed Sidebar (Collapsible Icon Strip on Desktop, Drawer on Mobile) */}
                <aside
                    className={`fixed top-4 left-4 z-110 flex flex-col w-80 max-w-[85vw] border border-line dark:border-white/10 h-[calc(100vh-2rem)] bg-white dark:bg-[#0a0a0f] rounded-2xl shadow-lg shadow-slate-200/50 dark:shadow-black/50 overflow-hidden transition-all duration-300 ease-in-out ${
                        sidebarOpen
                            ? 'translate-x-0 lg:w-80'
                            : '-translate-x-[calc(100%+1rem)] lg:translate-x-0 lg:w-16'
                    }`}
                >
                    {/* Collapsed Desktop Icon Strip */}
                    <div
                        className={`${
                            sidebarOpen ? 'hidden' : 'flex'
                        } flex-col items-center gap-2 py-4 h-full overflow-y-auto custom-scrollbar`}
                    >
                        <Link
                            href={course.url}
                            title={t('backToOverview')}
                            aria-label={t('backToOverview')}
                            className="focus-ring w-9 h-9 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                        >
                            <i className="ri-arrow-left-line text-lg" />
                        </Link>
                        <button
                            type="button"
                            onClick={() => setSidebarOpen((prev) => !prev)}
                            aria-label={t('toggleSidebar')}
                            title={t('toggleSidebar')}
                            className="focus-ring w-9 h-9 flex items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                        >
                            <i className="ri-menu-unfold-line text-lg" />
                        </button>
                        <div className="w-6 border-t border-slate-200 dark:border-white/10 my-1" />
                        {subbabs.map((sub, i) => {
                            const isActive = sub.index === currentSubbabIndex;
                            return (
                                <Link
                                    key={sub.index}
                                    href={sub.url}
                                    title={sub.judul || `Subbab ${i + 1}`}
                                    className={`focus-ring w-9 h-9 flex items-center justify-center rounded-lg text-xs font-semibold transition-all duration-200 ${
                                        isActive
                                            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-700'
                                            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 border border-transparent'
                                    }`}
                                >
                                    {i + 1}
                                </Link>
                            );
                        })}
                    </div>

                    {/* Expanded Sidebar Content */}
                    <div className={`${sidebarOpen ? '' : 'lg:hidden'} flex flex-col flex-1 min-h-0`}>
                        <div className="p-5 border-b border-line dark:border-white/10 flex items-start justify-between gap-3">
                            <div>
                                <Link
                                    href={course.url}
                                    className="text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center mb-3 group"
                                >
                                    <i className="ri-arrow-left-line mr-1.5 group-hover:-translate-x-1 transition-transform" />
                                    <span>{t('backToOverview')}</span>
                                </Link>
                                <h2 className="font-poppins font-semibold text-lg text-slate-900 dark:text-white flex items-center gap-2">
                                    <span>{course.nama}</span>
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSidebarOpen((prev) => !prev)}
                                aria-label={t('toggleSidebar')}
                                title={t('toggleSidebar')}
                                className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer shrink-0"
                            >
                                <i className="ri-close-line text-lg lg:hidden" />
                                <i className="ri-menu-line text-lg hidden lg:block" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1">
                            {subbabs.map((sub, i) => {
                                const isActive = sub.index === currentSubbabIndex;
                                return (
                                    <Link
                                        key={sub.index}
                                        href={sub.url}
                                        onClick={() => {
                                            if (window.innerWidth < 1024) setSidebarOpen(false);
                                        }}
                                        className={`focus-ring flex items-start gap-3 p-2.5 rounded-xl text-sm transition-all duration-200 ${
                                            isActive
                                                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-semibold border border-blue-200 dark:border-blue-800'
                                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'
                                        }`}
                                    >
                                        <span
                                            className={`flex items-center justify-center w-6 h-6 rounded-md text-xs shrink-0 border ${
                                                isActive
                                                    ? 'bg-blue-100 dark:bg-blue-900/30 border-blue-200 dark:border-blue-700 text-blue-700 dark:text-blue-400 font-semibold'
                                                    : 'bg-white dark:bg-[#0a0a0f] border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400'
                                            }`}
                                        >
                                            {i + 1}
                                        </span>
                                        <span className="line-clamp-2 leading-relaxed">
                                            {sub.judul || `Subbab ${i + 1}`}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </aside>

                {/* Right Fixed TOC Panel (Desktop XL+) */}
                {hasToc && (
                    <aside className="hidden xl:flex flex-col fixed top-20 right-4 w-72 h-[calc(100vh-6rem)] border border-line dark:border-white/10 bg-white dark:bg-[#0a0a0f] rounded-2xl shadow-lg shadow-slate-200/50 dark:shadow-black/50 overflow-hidden z-30">
                        <div className="p-4 border-b border-line dark:border-white/10">
                            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                                <i className="ri-list-unordered text-sm text-blue-600 dark:text-blue-400" />
                                <span>{t('onThisPage')}</span>
                            </h2>
                        </div>
                        <nav className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1">
                            {tocItems.map((toc) => {
                                const isLevel3 = (toc.level ?? 2) >= 3;
                                const isAct = activeHeading === toc.id;

                                if (isLevel3) {
                                    return (
                                        <a
                                            key={toc.id}
                                            href={`#${toc.id}`}
                                            onClick={(e) => scrollToHeading(e, toc.id)}
                                            className={`focus-ring block ml-3 pl-3 py-1 text-xs leading-normal transition-colors cursor-pointer ${
                                                isAct
                                                    ? 'text-blue-600 dark:text-blue-400 font-semibold'
                                                    : 'text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400'
                                            }`}
                                        >
                                            {toc.judul}
                                        </a>
                                    );
                                }

                                return (
                                    <a
                                        key={toc.id}
                                        href={`#${toc.id}`}
                                        onClick={(e) => scrollToHeading(e, toc.id)}
                                        className={`focus-ring block px-3 py-1.5 rounded-lg text-sm font-medium leading-snug transition-colors cursor-pointer ${
                                            isAct
                                                ? 'text-blue-600 dark:text-blue-400 font-bold bg-blue-50/70 dark:bg-blue-900/20'
                                                : 'text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-white/5'
                                        }`}
                                    >
                                        {toc.judul}
                                    </a>
                                );
                            })}
                        </nav>
                    </aside>
                )}

                {/* Mobile/Tablet Floating TOC Toggle (< XL) */}
                {hasToc && (
                    <div className="xl:hidden fixed top-4 right-4 z-100 pointer-events-none">
                        <button
                            type="button"
                            onClick={() => setTocOpen((prev) => !prev)}
                            className="focus-ring pointer-events-auto w-10 h-10 flex items-center justify-center rounded-xl border border-slate-200/80 dark:border-white/10 bg-white/90 dark:bg-[#0a0a0f]/90 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-300 cursor-pointer shadow-sm ml-auto"
                            aria-label={t('onThisPage')}
                        >
                            <i className="ri-list-unordered text-lg" />
                        </button>
                        {tocOpen && (
                            <div className="pointer-events-auto mt-2 mr-0 rounded-xl border border-line dark:border-white/10 bg-white dark:bg-[#0a0a0f] shadow-lg overflow-hidden max-h-60 w-64">
                                <nav className="p-3 space-y-1 overflow-y-auto custom-scrollbar max-h-60">
                                    {tocItems.map((toc) => {
                                        const isLevel3 = (toc.level ?? 2) >= 3;
                                        return (
                                            <a
                                                key={toc.id}
                                                href={`#${toc.id}`}
                                                onClick={(e) => scrollToHeading(e, toc.id)}
                                                className={
                                                    isLevel3
                                                        ? 'focus-ring block ml-3 pl-3 py-1 text-xs leading-normal transition-colors text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400'
                                                        : 'focus-ring block px-3 py-1.5 rounded-lg text-sm font-medium leading-snug transition-colors text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-50 dark:hover:bg-white/5'
                                                }
                                            >
                                                {toc.judul}
                                            </a>
                                        );
                                    })}
                                </nav>
                            </div>
                        )}
                    </div>
                )}

                {/* Main Content */}
                <main
                    className={`flex-1 w-full transition-all duration-300 ease-in-out ${
                        hasToc ? 'xl:pr-[19rem]' : ''
                    } ${sidebarOpen ? 'lg:pl-[22rem]' : 'lg:pl-[5.25rem]'}`}
                >
                    <section
                        className={`mx-auto pb-12 transition-all duration-300 ease-in-out px-4 sm:px-6 lg:px-8 ${
                            sidebarOpen ? 'max-w-3xl' : 'max-w-5xl xl:max-w-6xl 2xl:max-w-7xl'
                        }`}
                    >
                        <header className="pt-16 sm:pt-14 lg:pt-2">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 dark:bg-blue-900/20 rounded-full text-xs font-medium text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                                <i className="ri-book-open-line" aria-hidden="true" />
                                <span>
                                    Subbab {currentSubbabPos + 1} / {subbabs.length}
                                </span>
                            </span>
                            <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight mt-2">
                                {subbabTitle}
                            </h1>
                        </header>

                        <article className="min-h-75 mt-2 sm:mt-3 space-y-3">
                            <ContentBlocks blocks={subbabBlocks} parentTitle={subbabTitle} showCopy={true} />
                        </article>

                        <div className="mt-6 sm:mt-7 pt-4 sm:pt-5 border-t border-line dark:border-white/10 flex flex-col sm:flex-row justify-between gap-3 sm:gap-4">
                            {prevSubbab ? (
                                <Link
                                    href={prevSubbab.url}
                                    className="focus-ring group flex-1 min-w-0 p-3 sm:p-5 border border-line dark:border-slate-800 rounded-xl hover:border-blue-400 dark:hover:border-blue-600 bg-white dark:bg-[#0a0a0f] hover:shadow-lg transition-all text-left"
                                >
                                    <div className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                                        <i className="ri-arrow-left-line group-hover:-translate-x-1 transition-transform" />
                                        <span>{t('previousChapter')}</span>
                                    </div>
                                    <div className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center gap-2">
                                        <span className="line-clamp-1">
                                            {prevSubbab.judul || `Subbab ${currentSubbabPos}`}
                                        </span>
                                    </div>
                                </Link>
                            ) : (
                                <Link
                                    href={course.url}
                                    className="focus-ring group flex-1 min-w-0 p-3 sm:p-5 border border-line dark:border-slate-800 rounded-xl hover:border-blue-400 dark:hover:border-blue-600 bg-white dark:bg-[#0a0a0f] hover:shadow-lg transition-all text-left"
                                >
                                    <div className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                                        <i className="ri-arrow-left-line group-hover:-translate-x-1 transition-transform" />
                                        <span>{t('backToOverview')}</span>
                                    </div>
                                    <div className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center gap-2">
                                        <span className="line-clamp-1">{course.nama}</span>
                                    </div>
                                </Link>
                            )}

                            {nextSubbab ? (
                                <Link
                                    href={nextSubbab.url}
                                    className="focus-ring group flex-1 min-w-0 p-3 sm:p-5 border border-line dark:border-slate-800 rounded-xl hover:border-blue-400 dark:hover:border-blue-600 bg-white dark:bg-[#0a0a0f] hover:shadow-lg transition-all text-right"
                                >
                                    <div className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1.5 flex items-center justify-end gap-1">
                                        <span>{t('nextChapter')}</span>
                                        <i className="ri-arrow-right-line group-hover:translate-x-1 transition-transform" />
                                    </div>
                                    <div className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center justify-end gap-2">
                                        <span className="line-clamp-1">
                                            {nextSubbab.judul || `Subbab ${currentSubbabPos + 2}`}
                                        </span>
                                    </div>
                                </Link>
                            ) : (
                                <div className="flex-1" />
                            )}
                        </div>
                    </section>
                </main>
            </div>
        </CourseLayout>
    );
}
