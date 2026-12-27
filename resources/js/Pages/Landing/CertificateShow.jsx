import React from 'react';
import { Link } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import PageBackground from '../../Components/PageBackground';
import { useApp } from '../../contexts/AppContext';

export default function CertificateShow({ certificate, prev = null, next = null }) {
    const { t, L } = useApp();

    return (
        <PublicLayout activeNav="certificates" title={`${certificate.nama} | Certificate`}>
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
                                        <h1 className="font-poppins text-xl sm:text-2xl lg:text-[2rem] font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
                                            {L(certificate.nama, certificate.nama_idn)}
                                        </h1>
                                    </header>

                                    {certificate.gambar_url && (
                                        <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-100/70 dark:bg-[#1e293b] p-1.5 sm:p-2 overflow-hidden">
                                            <img
                                                src={certificate.gambar_url}
                                                alt={`Sertifikat ${certificate.nama} - ${certificate.penerbit || 'Adya Portfolio'}`}
                                                title={certificate.nama}
                                                className="w-full h-auto object-contain rounded-xl bg-white dark:bg-black/30"
                                                loading="lazy"
                                                decoding="async"
                                            />
                                        </div>
                                    )}

                                    {certificate.desk && (
                                        <div className="pt-3.5 sm:pt-4 border-t border-slate-200/90 dark:border-white/10">
                                            <h2 className="font-poppins text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white mb-1.5">
                                                {t('aboutThisCertificate')}
                                            </h2>
                                            <p className="prose-measure text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                                                {L(certificate.desk, certificate.desk_idn)}
                                            </p>
                                        </div>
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
                                                <span>{t('previousCertificate')}</span>
                                            </Link>
                                        ) : (
                                            <span />
                                        )}

                                        {next && (
                                            <Link
                                                href={next.url}
                                                className="group inline-flex items-center justify-end gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full border border-slate-300 dark:border-white/20 bg-white dark:bg-white/5 hover:border-orange-500 hover:text-orange-500 text-slate-800 dark:text-slate-200 font-semibold text-xs sm:text-sm active:scale-95 transition-all ml-auto"
                                            >
                                                <span>{t('nextCertificate')}</span>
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
                                            {t('certificateDetails')}
                                        </h2>
                                        <ul className="space-y-2 text-xs sm:text-sm">
                                            {certificate.penerbit && (
                                                <li className="flex items-center justify-between gap-3">
                                                    <span className="text-slate-500 dark:text-slate-400">
                                                        {t('issuer')}
                                                    </span>
                                                    <span className="font-semibold text-slate-700 dark:text-slate-200 text-right">
                                                        {certificate.penerbit}
                                                    </span>
                                                </li>
                                            )}
                                            {certificate.tanggal && (
                                                <li className="flex items-center justify-between gap-3">
                                                    <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                                        <img
                                                            src="/images/icons/calendar.png"
                                                            alt=""
                                                            className="w-3.5 h-3.5 object-contain inline-block shrink-0 dark:invert"
                                                            aria-hidden="true"
                                                        />
                                                        <span>{t('issued')}</span>
                                                    </span>
                                                    <span className="font-semibold text-slate-700 dark:text-slate-200 text-right">
                                                        {certificate.tanggal}
                                                    </span>
                                                </li>
                                            )}
                                        </ul>

                                        {certificate.link && (
                                            <a
                                                href={certificate.link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center justify-center gap-2 w-full px-3.5 py-1.5 rounded-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs sm:text-sm active:scale-95 transition-all mt-3.5 sm:mt-4"
                                            >
                                                <i className="ri-external-link-line text-base" aria-hidden="true" />
                                                <span>{t('visitPlatform')}</span>
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </aside>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
