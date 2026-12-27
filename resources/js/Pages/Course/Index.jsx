import React, { useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import CourseLayout, { CourseToggles } from '../../Layouts/CourseLayout';
import PageBackground from '../../Components/PageBackground';
import { useApp } from '../../contexts/AppContext';

export default function CourseIndex({ courses = [] }) {
    const { t } = useApp();
    const [query, setQuery] = useState('');

    const totalSubbab = useMemo(
        () => courses.reduce((sum, c) => sum + (c.subbab_count || 0), 0),
        [courses]
    );

    const filteredCourses = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return courses;
        return courses.filter((c) => {
            const haystack = `${c.nama || ''} ${c.desk || ''}`.toLowerCase();
            return haystack.includes(q);
        });
    }, [courses, query]);

    const topbar = (
        <div className="fixed top-4 left-4 right-4 z-100 flex items-center justify-between pointer-events-none">
            <div className="pointer-events-auto">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl border backdrop-blur-xl shadow-lg bg-white/80 dark:bg-[#0b1329]/80 border-slate-200/60 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
                >
                    <i className="ri-arrow-left-line text-base text-blue-600 dark:text-blue-400" />
                    <span>{t('home')}</span>
                </Link>
            </div>
            <div className="pointer-events-auto ml-auto flex items-center gap-2 p-1 rounded-2xl border backdrop-blur-xl shadow-lg bg-white/80 dark:bg-[#0b1329]/80 border-slate-200/60 dark:border-white/10">
                <CourseToggles />
            </div>
        </div>
    );

    return (
        <CourseLayout topbar={topbar} title="Course Programming | Materi Pembelajaran Web Development">
            <PageBackground />

            <section className="relative z-20 pt-20 sm:pt-24 pb-12 overflow-hidden">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <header className="text-center mb-10 sm:mb-12" data-aos="fade-up" data-aos-duration="600">
                        <h1 className="font-poppins text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-tight mb-3 leading-tight">
                            {t('courseTitle')}
                        </h1>

                        <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                            {t('courseSubtitle')}
                        </p>

                        {courses.length > 0 && (
                            <p className="mt-4 text-xs font-medium text-slate-600 dark:text-slate-400">
                                {courses.length} {t('material')}
                                <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
                                {totalSubbab} {t('subchapters')}
                            </p>
                        )}
                    </header>

                    {courses.length === 0 ? (
                        <div
                            className="max-w-xl mx-auto bg-white dark:bg-[#111827] border border-line dark:border-white/10 rounded-2xl p-10 text-center"
                            data-aos="fade-up"
                        >
                            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center text-3xl">
                                <i className="ri-book-open-line" />
                            </div>
                            <h3 className="font-poppins text-lg font-semibold text-slate-900 dark:text-white mb-2">
                                {t('noCoursesYet')}
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                Nantikan tutorial dan panduan programming terbaru.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-8">
                            <div className="max-w-xl mx-auto" data-aos="fade-up" data-aos-duration="600">
                                <div className="relative">
                                    <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 text-lg pointer-events-none" />
                                    <input
                                        type="text"
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        placeholder="Cari materi..."
                                        maxLength={100}
                                        autoComplete="off"
                                        spellCheck={false}
                                        className="w-full pl-11 pr-10 py-3 rounded-xl border border-line dark:border-white/10 bg-white dark:bg-[#0f172a] text-sm text-slate-800 dark:text-slate-200 placeholder:text-slate-500 dark:placeholder:text-slate-400 outline-none focus:border-blue-400 dark:focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                                    />
                                    {query.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setQuery('')}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                        >
                                            <i className="ri-close-line text-base" />
                                        </button>
                                    )}
                                </div>
                                {query.length > 0 && filteredCourses.length === 0 && (
                                    <p className="mt-3 text-center text-sm text-slate-600 dark:text-slate-400">
                                        Tidak ditemukan materi yang cocok dengan "{query}".
                                    </p>
                                )}
                            </div>

                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                                {filteredCourses.map((course, i) => (
                                    <Link
                                        key={course.id}
                                        href={course.url}
                                        className="course-card focus-ring group block bg-white dark:bg-[#0f172a] border border-line dark:border-white/10 rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/50 dark:hover:shadow-black/30"
                                        data-aos="fade-up"
                                        data-aos-duration="600"
                                        data-aos-delay={(i % 3) * 70}
                                    >
                                        <div className="relative aspect-16/10 overflow-hidden bg-slate-100 dark:bg-slate-800">
                                            {course.gambar_url ? (
                                                <img
                                                    src={course.gambar_url}
                                                    alt={`Materi Kursus ${course.nama} - Pemrograman Web`}
                                                    title={course.nama}
                                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                    loading="lazy"
                                                    decoding="async"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900">
                                                    <i className="ri-book-2-line text-5xl text-slate-300 dark:text-slate-600" />
                                                </div>
                                            )}

                                            <div className="absolute top-3 right-3">
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 text-white text-xs font-medium backdrop-blur-sm">
                                                    <i className="ri-file-list-line text-xs" />
                                                    <span>{course.subbab_count} Subbab</span>
                                                </span>
                                            </div>
                                        </div>

                                        <div className="p-5">
                                            <h2 className="font-poppins text-lg font-semibold text-slate-900 dark:text-white mb-2 leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                {course.nama}
                                            </h2>

                                            {course.desk && (
                                                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                                                    {course.desk}
                                                </p>
                                            )}

                                            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/10 flex items-center justify-between">
                                                <span className="text-sm font-medium text-blue-600 dark:text-blue-400 group-hover:underline">
                                                    {t('viewDetails')}
                                                </span>
                                                <i className="ri-arrow-right-line text-blue-600 dark:text-blue-400 text-base transition-transform duration-300 group-hover:translate-x-1" />
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </section>
        </CourseLayout>
    );
}
