import React from 'react';
import { Link } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import PageBackground from '../../Components/PageBackground';
import ContentBlocks from '../../Components/ContentBlocks';
import { useApp } from '../../contexts/AppContext';

export default function ExperienceShow({ experience, experienceSkills = [], prev = null, next = null }) {
    const { lang, t, L } = useApp();

    const hasBlocksEn = (experience.blocks_en || []).length > 0;
    const hasBlocksIdn = (experience.blocks_idn || []).length > 0;
    const hasBlocks = hasBlocksEn || hasBlocksIdn;
    const activeBlocks =
        lang === 'id' && hasBlocksIdn ? experience.blocks_idn : hasBlocksEn ? experience.blocks_en : experience.blocks_idn;

    const respList = L(experience.responsibilities || [], experience.responsibilities_idn || []) || [];

    return (
        <PublicLayout activeNav="experiences" title={`${experience.role} at ${experience.company} | Experience`}>
            <PageBackground />

            <section className="relative z-20 pt-[calc(5.5rem+env(safe-area-inset-top,0px))] pb-5 sm:pt-20 sm:pb-3 md:pt-24">
                <div className="w-[calc(100%-2.5rem)] max-w-6xl mx-auto space-y-3 sm:space-y-4">
                    <div
                        className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#0f172a]/95 overflow-hidden shadow-none"
                        data-aos="fade-up"
                        data-aos-duration="700"
                    >
                        <div className="grid lg:grid-cols-[1fr_320px] items-stretch divide-y lg:divide-y-0 lg:divide-x divide-slate-200/90 dark:divide-white/10">
                            <div className="p-4 sm:p-6 lg:p-7 min-w-0 flex flex-col justify-between">
                                <div className="space-y-4 sm:space-y-5">
                                    <header>
                                        <div className="flex items-start gap-3 sm:gap-3.5">
                                            {experience.gambar_url ? (
                                                <img
                                                    src={experience.gambar_url}
                                                    alt={`${experience.company} - ${experience.role}`}
                                                    title={experience.company}
                                                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl object-contain p-1 border border-slate-200/80 dark:border-white/10 bg-slate-100/70 dark:bg-[#1e293b] shrink-0"
                                                    loading="lazy"
                                                    decoding="async"
                                                />
                                            ) : (
                                                <span className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl shrink-0 flex items-center justify-center font-poppins font-bold text-base sm:text-lg text-orange-500 border border-slate-200/80 dark:border-white/10 bg-orange-500/10">
                                                    {(experience.company || 'E').trim().charAt(0).toUpperCase()}
                                                </span>
                                            )}
                                            <div className="min-w-0 flex-1">
                                                <h1 className="font-poppins text-base sm:text-lg lg:text-[1.5rem] font-bold leading-tight tracking-tight text-slate-900 dark:text-white mb-0.5">
                                                    {L(experience.role, experience.role_idn)}
                                                </h1>
                                                <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
                                                    {experience.company}
                                                </p>
                                            </div>
                                        </div>
                                    </header>

                                    {hasBlocks ? (
                                        <ContentBlocks blocks={activeBlocks} parentTitle={experience.role} />
                                    ) : (
                                        <>
                                            <div>
                                                <h2 className="font-poppins text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white mb-1.5">
                                                    {t('overview')}
                                                </h2>
                                                <p className="prose-measure text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                                                    {L(experience.desk, experience.desk_idn)}
                                                </p>
                                            </div>

                                            {experience.practicum_desc && (
                                                <div className="pt-3.5 sm:pt-4 border-t border-slate-200/90 dark:border-white/10">
                                                    <h2 className="font-poppins text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white mb-1.5">
                                                        {t('practicumResponsibilities')}
                                                    </h2>
                                                    <p className="prose-measure text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                                                        {L(experience.practicum_desc, experience.practicum_desc_idn)}
                                                    </p>
                                                </div>
                                            )}

                                            {respList.length > 0 && (
                                                <div className="pt-3.5 sm:pt-4 border-t border-slate-200/90 dark:border-white/10">
                                                    <h2 className="font-poppins text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white mb-2">
                                                        {t('keyResponsibilities')}
                                                    </h2>
                                                    <ul className="prose-measure space-y-1.5">
                                                        {respList.map((r, ri) => (
                                                            <li
                                                                key={ri}
                                                                className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300"
                                                            >
                                                                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-2 shrink-0" />
                                                                <span>{r}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>

                                {(prev || next) && (
                                    <div className="pt-4 mt-4 sm:pt-5 sm:mt-5 border-t border-slate-200/90 dark:border-white/10 flex items-center justify-between gap-3">
                                        {prev ? (
                                            <Link
                                                href={prev.url}
                                                className="group inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full border border-slate-300 dark:border-white/20 bg-white dark:bg-white/5 hover:border-orange-500 hover:text-orange-500 text-slate-800 dark:text-slate-200 font-semibold text-xs sm:text-sm active:scale-95 transition-all"
                                            >
                                                <i
                                                    className="ri-arrow-left-line text-base shrink-0 group-hover:-translate-x-0.5 transition-transform"
                                                    aria-hidden="true"
                                                />
                                                <span>{t('previousExperience')}</span>
                                            </Link>
                                        ) : (
                                            <span />
                                        )}

                                        {next && (
                                            <Link
                                                href={next.url}
                                                className="group inline-flex items-center justify-end gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full border border-slate-300 dark:border-white/20 bg-white dark:bg-white/5 hover:border-orange-500 hover:text-orange-500 text-slate-800 dark:text-slate-200 font-semibold text-xs sm:text-sm active:scale-95 transition-all ml-auto"
                                            >
                                                <span>{t('nextExperience')}</span>
                                                <i
                                                    className="ri-arrow-right-line text-base shrink-0 group-hover:translate-x-0.5 transition-transform"
                                                    aria-hidden="true"
                                                />
                                            </Link>
                                        )}
                                    </div>
                                )}
                            </div>

                            <aside className="bg-slate-50/70 dark:bg-white/[0.02] p-4 sm:p-6 lg:p-7 flex flex-col justify-between">
                                <div className="lg:sticky lg:top-20 space-y-4 sm:space-y-5">
                                    <div>
                                        <h2 className="font-poppins text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white mb-2.5">
                                            {t('experienceDetails')}
                                        </h2>
                                        <ul className="space-y-2 text-xs sm:text-sm">
                                            {experience.duration && (
                                                <li className="flex items-center justify-between gap-3">
                                                    <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                                        <img
                                                            src="/images/icons/calendar.png"
                                                            alt=""
                                                            className="w-3.5 h-3.5 object-contain shrink-0 dark:invert"
                                                            aria-hidden="true"
                                                        />
                                                        <span>{t('duration')}</span>
                                                    </span>
                                                    <span className="font-semibold text-slate-700 dark:text-slate-200 text-right">
                                                        {experience.duration}
                                                    </span>
                                                </li>
                                            )}
                                            {experience.location && (
                                                <li className="flex items-center justify-between gap-3">
                                                    <span className="text-slate-500 dark:text-slate-400">
                                                        {t('location')}
                                                    </span>
                                                    <span className="font-semibold text-slate-700 dark:text-slate-200 text-right">
                                                        {experience.location}
                                                    </span>
                                                </li>
                                            )}
                                        </ul>
                                    </div>

                                    {experienceSkills.length > 0 && (
                                        <div className="pt-4 border-t border-slate-200/90 dark:border-white/10">
                                            <h2 className="font-poppins text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white mb-2.5">
                                                {t('skillsApplied')}
                                            </h2>
                                            <div className="flex flex-wrap gap-1.5 sm:gap-2">
                                                {experienceSkills.map((skill, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-semibold bg-white dark:bg-white/5 border border-slate-200/90 dark:border-white/10 text-slate-700 dark:text-slate-300"
                                                    >
                                                        {skill.nama}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </aside>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
