import React from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { useApp } from '../contexts/AppContext';

export default function Footer() {
    const { t, L } = useApp();
    const { profile, urls } = usePage().props;

    const footerName = profile?.name || 'Adya Handika Putra AP';
    const footerTagline =
        profile?.tagline ||
        'Design UI for website, Building modular, Web applications with a focus on architecture and precise digital experiences.';
    const footerTaglineIdn = profile?.tagline_idn || null;

    const quickLinks = [
        { href: '#beranda', label: 'Home', tKey: 'navHome' },
        { href: '#tentang', label: 'About', tKey: 'navAbout' },
        { href: '#skills', label: 'Skills', tKey: 'navSkills' },
        { href: '#proyek', label: 'Projects', tKey: 'navProjects' },
        { href: urls?.courseIndex || '/course', label: 'Course', tKey: 'navCourse', external: true },
        { href: '#certificates', label: 'Certificates', tKey: 'navCertificates' },
        { href: '#kontak', label: 'Contact', tKey: 'navContact' },
    ];

    const socials = [
        { url: profile?.github || 'https://github.com/Adya30/', icon: 'ri-github-fill', label: 'GitHub' },
        { url: profile?.instagram || 'https://www.instagram.com/adya_han/', icon: 'ri-instagram-fill', label: 'Instagram' },
        { url: profile?.youtube || 'https://www.youtube.com/@AdyaHandika', icon: 'ri-youtube-fill', label: 'YouTube' },
        { url: profile?.linkedin || 'https://www.linkedin.com/in/adya-handika/', icon: 'ri-linkedin-box-fill', label: 'LinkedIn' },
    ];

    const scrollToSection = (e, href) => {
        e.preventDefault();
        const el = document.querySelector(href);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
        } else {
            router.visit(`${urls?.landing || '/'}${href}`);
        }
    };

    const footerLinkClasses =
        'text-sm text-slate-600 dark:text-slate-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors duration-200 inline-flex items-center gap-1.5';
    const footerHeadingClasses =
        'font-poppins font-bold text-sm uppercase tracking-wider mb-6 text-slate-900 dark:text-white';

    return (
        <footer className="relative z-10 pt-2 sm:pt-3 pb-8 sm:pb-12" id="footer">
            <div className="w-[calc(100%-2.5rem)] max-w-6xl mx-auto">
                <div className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#0f172a]/95 p-6 sm:p-10 lg:p-12 shadow-none">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10 lg:gap-16">
                        <div className="space-y-4">
                            <span className="font-poppins font-bold text-xl sm:text-2xl text-slate-900 dark:text-white block tracking-tight">
                                {footerName}
                            </span>
                            <p className="text-sm leading-relaxed max-w-sm text-slate-600 dark:text-slate-400">
                                {L(footerTagline, footerTaglineIdn)}
                            </p>
                        </div>

                        <div>
                            <h3 className={footerHeadingClasses}>{t('quickLinks')}</h3>
                            <ul className="space-y-3">
                                {quickLinks.map((link) => (
                                    <li key={link.tKey}>
                                        {link.external ? (
                                            <Link href={link.href} className={footerLinkClasses}>
                                                <i className="ri-arrow-right-s-line text-xs" aria-hidden="true" />
                                                <span>{t(link.tKey)}</span>
                                            </Link>
                                        ) : (
                                            <a
                                                href={link.href}
                                                onClick={(e) => scrollToSection(e, link.href)}
                                                className={`${footerLinkClasses} cursor-pointer`}
                                            >
                                                <i className="ri-arrow-right-s-line text-xs" aria-hidden="true" />
                                                <span>{t(link.tKey)}</span>
                                            </a>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h3 className={footerHeadingClasses}>{t('connect')}</h3>
                            <div className="space-y-3.5">
                                {socials.map((social) => (
                                    <a
                                        key={social.label}
                                        href={social.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors duration-200 group"
                                    >
                                        <span className="w-8 h-8 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 flex items-center justify-center text-slate-700 dark:text-slate-300 group-hover:text-orange-500 dark:group-hover:text-orange-400 group-hover:border-orange-500/40 transition-all shrink-0">
                                            <i className={`${social.icon} text-base`} aria-hidden="true" />
                                        </span>
                                        <span>{social.label}</span>
                                    </a>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="w-[calc(100%-2.5rem)] max-w-6xl mx-auto mt-3 sm:mt-4">
                <div className="rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#0f172a]/95 px-6 py-4 sm:px-8 sm:py-4.5 shadow-none flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium">
                        © {new Date().getFullYear()} {footerName}. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}
