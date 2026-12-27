import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import CourseLayout, { CourseToggles } from '../../Layouts/CourseLayout';
import PageBackground from '../../Components/PageBackground';
import { useApp } from '../../contexts/AppContext';

export default function CourseShow({ course, subbabs = [] }) {
    const { t, L } = useApp();
    const { urls } = usePage().props;

    const topbar = (
        <div className="fixed top-4 left-4 right-4 z-100 flex items-center justify-between pointer-events-none">
            <div className="pointer-events-auto">
                <Link
                    href={urls?.courseIndex || '/course'}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl border backdrop-blur-xl shadow-lg bg-white/80 dark:bg-[#0b1329]/80 border-slate-200/60 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300/30 dark:hover:border-blue-500/30 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
                >
                    <i className="ri-arrow-left-line text-base text-blue-600 dark:text-blue-400" />
                    <span>{t('backToOverview')}</span>
                </Link>
            </div>
            <div className="pointer-events-auto ml-auto flex items-center gap-2 p-1 rounded-2xl border backdrop-blur-xl shadow-lg bg-white/80 dark:bg-[#0b1329]/80 border-slate-200/60 dark:border-white/10">
                <CourseToggles />
            </div>
        </div>
    );

    return (
        <CourseLayout topbar={topbar} title={`${course.nama} | Course Material`}>
            <PageBackground />

            <section className="relative z-20 pt-24 sm:pt-28 pb-16 overflow-hidden">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <header className="mb-10" data-aos="fade-up" data-aos-duration="600">
                        <h1 className="font-poppins text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
                            {course.nama}
                        </h1>

                        {course.desk && (
                            <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
                                {L(course.desk, course.desk_idn)}
                            </p>
                        )}

                        <div className="mt-5 flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400 justify-between">
                            {subbabs.length > 0 && (
                                <Link
                                    href={subbabs[0].url}
                                    className="focus-ring inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-xs font-semibold hover:bg-blue-600 hover:-translate-y-0.5 transition-all shadow-sm"
                                >
                                    <i className="ri-play-circle-line text-base" />
                                    <span>{t('startLearning')}</span>
                                </Link>
                            )}

                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800 text-xs font-medium">
                                <i className="ri-file-list-line" />
                                {subbabs.length} <span>{t('subchapters')}</span>
                            </span>
                        </div>
                    </header>

                    {subbabs.length > 0 ? (
                        <div data-aos="fade-up" data-aos-duration="600">
                            <h2 className="font-poppins text-lg font-bold text-slate-900 dark:text-white mb-5 flex items-center gap-2">
                                <i className="ri-list-unordered text-blue-600 dark:text-blue-400" />
                                <span>{t('tableOfContents')}</span>
                            </h2>

                            <div className="space-y-3">
                                {subbabs.map((sub, i) => (
                                    <Link
                                        key={sub.index}
                                        href={sub.url}
                                        className="focus-ring group flex items-center gap-4 p-4 sm:p-5 bg-white dark:bg-[#0f172a] border border-line dark:border-white/10 rounded-2xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/50 dark:hover:shadow-black/30 hover:border-blue-300 dark:hover:border-blue-700"
                                        data-aos="fade-up"
                                        data-aos-duration="600"
                                        data-aos-delay={i * 50}
                                    >
                                        <div className="shrink-0 w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-sm transition-colors group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30">
                                            {i + 1}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-poppins font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors leading-snug">
                                                {sub.judul || `Subbab ${i + 1}`}
                                            </h3>
                                        </div>

                                        <div className="shrink-0 text-slate-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-all duration-300 group-hover:translate-x-1">
                                            <i className="ri-arrow-right-line text-lg" />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div
                            className="text-center py-16 bg-white dark:bg-[#111827] border border-line dark:border-white/10 rounded-2xl"
                            data-aos="fade-up"
                        >
                            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center text-3xl">
                                <i className="ri-book-open-line" />
                            </div>
                            <h3 className="font-poppins text-lg font-semibold text-slate-900 dark:text-white mb-2">
                                Belum ada subbab
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                Materi ini belum memiliki subbab pembelajaran.
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </CourseLayout>
    );
}
