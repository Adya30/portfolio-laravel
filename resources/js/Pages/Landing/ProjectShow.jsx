import React from 'react';
import { Link } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import PageBackground from '../../Components/PageBackground';
import ContentBlocks from '../../Components/ContentBlocks';
import { useApp } from '../../contexts/AppContext';

export default function ProjectShow({ project, projectTools = [], prev = null, next = null }) {
    const { lang, t, L } = useApp();

    const fullDesk = project.full_desk || project.desk;
    const fullDeskIdn = project.full_desk_idn || project.desk_idn || null;

    const hasBlocksEn = (project.blocks_en || []).length > 0;
    const hasBlocksIdn = (project.blocks_idn || []).length > 0;
    const hasBlocks = hasBlocksEn || hasBlocksIdn;
    const activeBlocks =
        lang === 'id' && hasBlocksIdn ? project.blocks_idn : hasBlocksEn ? project.blocks_en : project.blocks_idn;

    return (
        <PublicLayout activeNav="proyek" title={`${project.nama} | Project Portfolio`}>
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
                                        {project.category && (
                                            <div className="mb-1.5">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20">
                                                    {project.category.nama}
                                                </span>
                                            </div>
                                        )}
                                        <h1 className="font-poppins text-xl sm:text-2xl lg:text-[2rem] font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
                                            {project.nama}
                                        </h1>
                                    </header>

                                    {project.gambar_url && (
                                        <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-100/70 dark:bg-[#1e293b] p-1.5 sm:p-2 overflow-hidden">
                                            <img
                                                src={project.gambar_url}
                                                alt={`Preview Proyek ${project.nama} - Portofolio Adya Handika Putra AP`}
                                                title={project.nama}
                                                className="w-full h-auto object-cover rounded-xl"
                                                loading="lazy"
                                                decoding="async"
                                            />
                                        </div>
                                    )}

                                    {hasBlocks ? (
                                        <ContentBlocks blocks={activeBlocks} parentTitle={project.nama} />
                                    ) : (
                                        <div>
                                            <h2 className="font-poppins text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white mb-1.5">
                                                {t('aboutThisProject')}
                                            </h2>
                                            <p className="w-full text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                                                {L(fullDesk, fullDeskIdn)}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {(prev || next) && (
                                    <div className="hidden lg:flex pt-4 mt-4 sm:pt-5 sm:mt-5 border-t border-slate-200/90 dark:border-white/10 items-center justify-between gap-3">
                                        {prev ? (
                                            <Link
                                                href={prev.url}
                                                className="group inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full border border-slate-300 dark:border-white/20 bg-white dark:bg-white/5 hover:border-orange-500 hover:text-orange-500 text-slate-800 dark:text-slate-200 font-semibold text-xs sm:text-sm active:scale-95 transition-all"
                                            >
                                                <i
                                                    className="ri-arrow-left-line text-base shrink-0 group-hover:-translate-x-0.5 transition-transform"
                                                    aria-hidden="true"
                                                />
                                                <span>{t('previousProject')}</span>
                                            </Link>
                                        ) : (
                                            <span />
                                        )}

                                        {next && (
                                            <Link
                                                href={next.url}
                                                className="group inline-flex items-center justify-end gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full border border-slate-300 dark:border-white/20 bg-white dark:bg-white/5 hover:border-orange-500 hover:text-orange-500 text-slate-800 dark:text-slate-200 font-semibold text-xs sm:text-sm active:scale-95 transition-all ml-auto"
                                            >
                                                <span>{t('nextProject')}</span>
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
                                            {t('toolsSkillsUsed')}
                                        </h2>
                                        {projectTools.length > 0 ? (
                                            <div className="flex flex-wrap gap-1.5 sm:gap-2">
                                                {projectTools.map((tool, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-semibold bg-white dark:bg-white/5 border border-slate-200/90 dark:border-white/10 text-slate-700 dark:text-slate-300"
                                                    >
                                                        {tool.nama}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                {t('noToolsYet')}
                                            </p>
                                        )}
                                    </div>

                                    {(project.link || project.link_live) && (
                                        <div className="pt-4 border-t border-slate-200/90 dark:border-white/10 space-y-2.5">
                                            {project.link_live && (
                                                <a
                                                    href={project.link_live}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center justify-center gap-2 w-full px-3.5 py-2 rounded-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm active:scale-95 transition-all"
                                                >
                                                    <i className="ri-external-link-line text-base" aria-hidden="true" />
                                                    <span>{t('visitWebsite')}</span>
                                                </a>
                                            )}
                                            {project.link && (
                                                <a
                                                    href={project.link}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center justify-center gap-2 w-full px-3.5 py-2 rounded-full border border-slate-300 dark:border-white/20 bg-white dark:bg-white/5 hover:border-orange-500 hover:text-orange-500 text-slate-800 dark:text-slate-200 font-bold text-xs sm:text-sm active:scale-95 transition-all"
                                                >
                                                    <i className="ri-github-fill text-base" aria-hidden="true" />
                                                    <span>{t('sourceCode')}</span>
                                                </a>
                                            )}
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
