import React, { useEffect, useMemo, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import PageBackground from '../../Components/PageBackground';
import GitHubCalendar from '../../Components/GitHubCalendar';
import useCarousel from '../../Hooks/useCarousel';
import { useApp } from '../../contexts/AppContext';

export default function Home({
    categories = [],
    tools = [],
    projects = [],
    experiences = [],
    certificates = [],
    githubData = null,
    githubUsername = 'Adya30',
}) {
    const { lang, t, L, setActiveNav } = useApp();
    const { profile } = usePage().props;

    useEffect(() => {
        const sectionIds = ['beranda', 'tentang', 'proyek', 'experiences', 'certificates', 'kontak'];
        const onScroll = () => {
            let current = 'beranda';
            for (const id of sectionIds) {
                const el = document.getElementById(id);
                if (el && el.getBoundingClientRect().top <= 160) {
                    current = id;
                }
            }
            setActiveNav(current);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [setActiveNav]);

    const profileName = profile?.name || 'Adya Handika Putra AP';
    const roleTitle = profile?.role_title || 'Web Developer | UI Design';
    const roleTitleIdn = profile?.role_title_idn || null;
    const tagline =
        profile?.tagline ||
        'Design UI for website, Building modular, Web applications with a focus on architecture and precise digital experiences.';
    const taglineIdn = profile?.tagline_idn || null;
    const about1 =
        profile?.about_1 ||
        "Hello! I'm Adya Handika Putra AP, a Full Stack Developer with a deep passion for technology, open source, and exploring new programming concepts to build digital solutions that are both functional and precisely crafted.";
    const about1Idn = profile?.about_1_idn || null;
    const about2 =
        profile?.about_2 ||
        "Currently pursuing a degree in Information Systems at the University of Jember, I'm constantly driven to learn, create, and contribute to the developer community through clean code, thoughtful architecture, and collaborative projects.";
    const about2Idn = profile?.about_2_idn || null;
    const email = profile?.email || 'handikaadya@gmail.com';
    const cvUrl =
        profile?.cv_url || 'https://drive.google.com/file/d/1yxphIQqnXRANWjzAER0K194RBqvTg3We/view?usp=sharing';
    const heroImage =
        profile?.hero_image ||
        'data:image/svg+xml;utf8,' +
            encodeURIComponent(
                '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320"><rect width="100%" height="100%" fill="#1e293b"/><text x="50%" y="54%" font-family="Arial, sans-serif" font-size="88" fill="#60a5fa" text-anchor="middle" font-weight="bold">AP</text></svg>'
            );

    const heroQuoteEn =
        profile?.hero_quote || 'Code is like humor. When you have to explain it, it’s bad. Build with passion, learn with coding.';
    const heroQuoteIdn =
        profile?.hero_quote_idn ||
        'Kode itu seperti humor. Ketika harus dijelaskan, artinya buruk. Bangun dengan semangat, belajar sambil ngoding.';

    const socials = [
        { url: profile?.github || 'https://github.com/Adya30/', icon: 'ri-github-fill', label: 'GitHub' },
        { url: profile?.instagram || 'https://www.instagram.com/adya_han/', icon: 'ri-instagram-fill', label: 'Instagram' },
        { url: profile?.youtube || 'https://www.youtube.com/@AdyaHandika', icon: 'ri-youtube-fill', label: 'YouTube' },
        { url: profile?.linkedin || 'https://www.linkedin.com/in/adya-handika/', icon: 'ri-linkedin-fill', label: 'LinkedIn' },
    ];

    const half = Math.ceil(tools.length / 2);
    const row1 = tools.slice(0, half);
    const row2 = tools.slice(half);

    const [selectedCategory, setSelectedCategory] = useState('all');
    const visibleProjects = useMemo(() => {
        if (selectedCategory === 'all') return projects;
        return projects.filter((p) => String(p.categoryId) === String(selectedCategory));
    }, [projects, selectedCategory]);

    const projectCarousel = useCarousel(visibleProjects.length);
    const certCarousel = useCarousel(certificates.length);

    const handleCategoryChange = (cat) => {
        setSelectedCategory(cat);
        projectCarousel.reset();
    };

    const renderAboutText = (text) => {
        if (!text || !profileName || !text.includes(profileName)) {
            return text;
        }
        const parts = text.split(profileName);
        return parts.map((part, idx) => (
            <React.Fragment key={idx}>
                {part}
                {idx < parts.length - 1 && (
                    <strong className="font-bold text-slate-900 dark:text-white">{profileName}</strong>
                )}
            </React.Fragment>
        ));
    };

    const scrollToProjects = (e) => {
        e.preventDefault();
        document.querySelector('#proyek')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <PublicLayout activeNav="beranda">
            <style>{`
                @keyframes marquee-left {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                @keyframes marquee-right {
                    0% { transform: translateX(-50%); }
                    100% { transform: translateX(0); }
                }
                .animate-marquee-left { animation: marquee-left 30s linear infinite; }
                .animate-marquee-right { animation: marquee-right 30s linear infinite; }
                @media (prefers-reduced-motion: reduce) {
                    .animate-marquee-left, .animate-marquee-right { animation: none; }
                }
            `}</style>

            <PageBackground />

            {/* HERO */}
            <section
                id="beranda"
                className="relative z-10 flex flex-col justify-start pt-20 sm:pt-22 lg:pt-24 pb-2 sm:pb-3 scroll-mt-24 sm:scroll-mt-28 overflow-x-clip"
            >
                <div className="w-[calc(100%-2.5rem)] max-w-6xl mx-auto">
                    <div
                        className="relative bg-white dark:bg-[#0f172a] rounded-[28px] sm:rounded-[36px] lg:rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-[0_15px_35px_-12px_rgba(0,0,0,0.06)] dark:shadow-[0_15px_35px_-12px_rgba(0,0,0,0.6)] px-6 pt-3.5 pb-8 sm:px-10 sm:pt-4 sm:pb-10 lg:px-12 lg:pt-4 lg:pb-0 xl:px-14 xl:pt-5 xl:pb-0 overflow-hidden w-full"
                        data-aos="fade-up"
                    >
                        <div className="flex lg:hidden flex-col items-center relative mb-6 w-full">
                            <div className="relative flex justify-center items-end">
                                <img
                                    src={heroImage}
                                    alt={`${profileName} - Full Stack Web Developer & UI Designer Portfolio`}
                                    title={profileName}
                                    width="750"
                                    fetchPriority="high"
                                    decoding="async"
                                    className="w-auto h-52 sm:h-64 max-w-[260px] sm:max-w-[300px] object-contain object-bottom drop-shadow-md"
                                />
                            </div>
                            <div className="inline-flex items-center gap-3 px-5 sm:px-6 py-2.5 sm:py-3 rounded-2xl sm:rounded-3xl border border-slate-300 dark:border-white/20 bg-white dark:bg-[#1e293b] shadow-md -mt-5 sm:-mt-6 z-20 relative max-w-full">
                                <img
                                    src="/images/icons/quote.png"
                                    alt=""
                                    className="w-4.5 sm:w-5.5 h-auto shrink-0 dark:invert object-contain select-none"
                                    aria-hidden="true"
                                />
                                <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug text-center">
                                    {L(heroQuoteEn, heroQuoteIdn)}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col lg:flex-row items-center lg:items-end justify-between gap-6 lg:gap-8 xl:gap-10 relative">
                            <div className="w-full lg:flex-1 lg:max-w-xl xl:max-w-2xl flex flex-col items-center text-center lg:items-start lg:text-left z-10 lg:pb-6 xl:pb-8">
                                <div className="hidden lg:inline-flex items-center gap-3 sm:gap-3.5 px-5 sm:px-6 py-2.5 sm:py-3 rounded-2xl sm:rounded-3xl border border-slate-300 dark:border-white/20 bg-white dark:bg-white/5 mb-4 sm:mb-5 lg:mb-6 max-w-full shadow-sm">
                                    <img
                                        src="/images/icons/quote.png"
                                        alt=""
                                        className="w-5 sm:w-5.5 h-auto shrink-0 dark:invert object-contain select-none"
                                        aria-hidden="true"
                                    />
                                    <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                                        {L(heroQuoteEn, heroQuoteIdn)}
                                    </p>
                                </div>

                                <h1 className="font-poppins font-extrabold text-3xl py-2 sm:text-4xl md:text-5xl lg:text-[40px] xl:leading-tight tracking-tight mb-2 sm:mb-2.5">
                                    <span className="hero-name-gradient inline-block bg-clip-text text-transparent">
                                        {profileName}
                                    </span>
                                </h1>

                                <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight mb-2.5 sm:mb-3">
                                    {L(roleTitle, roleTitleIdn)}
                                </h2>

                                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 font-normal leading-relaxed max-w-lg mb-6 sm:mb-7">
                                    {L(tagline, taglineIdn)}
                                </p>

                                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-3.5">
                                    <a
                                        href={cvUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-bold text-xs sm:text-sm dark:transition-all select-none cursor-pointer"
                                    >
                                        <span>{t('downloadCv')}</span>
                                        <img
                                            src="/images/icons/download.png"
                                            alt=""
                                            className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 object-contain select-none"
                                            aria-hidden="true"
                                        />
                                    </a>

                                    <a
                                        href="#proyek"
                                        onClick={scrollToProjects}
                                        className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-blue-500 hover:bg-blue-600 active:scale-95 text-white font-bold text-xs sm:text-sm dark:transition-all select-none cursor-pointer"
                                    >
                                        <span>{t('viewProjects')}</span>
                                        <img
                                            src="/images/icons/project.png"
                                            alt=""
                                            className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 object-contain select-none"
                                            aria-hidden="true"
                                        />
                                    </a>
                                </div>
                            </div>

                            <div className="hidden lg:flex items-end justify-end gap-3 sm:gap-4 lg:gap-6 self-end z-10 w-full lg:w-auto">
                                <div className="relative flex justify-center items-end self-end">
                                    <img
                                        src={heroImage}
                                        alt={`${profileName} - Full Stack Web Developer & UI Designer Portfolio`}
                                        title={profileName}
                                        width="750"
                                        fetchPriority="high"
                                        decoding="async"
                                        className="w-auto h-auto max-h-[360px] lg:max-h-[430px] xl:max-h-[460px] object-contain object-bottom drop-shadow-md origin-bottom block -mb-px"
                                    />
                                </div>

                                <div className="flex flex-col gap-5 xl:gap-6 shrink-0 self-center mb-8 xl:mb-10 z-20 ml-2 xl:ml-4">
                                    {socials.map((social) => (
                                        <a
                                            key={social.label}
                                            href={social.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={social.label}
                                            className="w-10 h-10 xl:w-11 xl:h-11 rounded-xl bg-white dark:bg-white/5 border border-slate-300 dark:border-white/20 flex items-center justify-center text-slate-800 dark:text-white hover:text-orange-500 dark:hover:text-orange-400 hover:border-orange-500/50 hover:scale-105 active:scale-95 transition-all text-lg xl:text-xl cursor-pointer"
                                        >
                                            <i className={social.icon} aria-hidden="true" />
                                        </a>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex lg:hidden items-center justify-center gap-4 sm:gap-5 pt-6 mt-6 sm:mt-8 border-t border-slate-100 dark:border-white/5 w-full z-20 relative">
                            {socials.map((social) => (
                                <a
                                    key={social.label}
                                    href={social.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={social.label}
                                    className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white dark:bg-white/5 border border-slate-300 dark:border-white/20 flex items-center justify-center text-slate-800 dark:text-white hover:text-orange-500 dark:hover:text-orange-400 hover:border-orange-500/50 active:scale-95 transition-all text-lg sm:text-xl cursor-pointer"
                                >
                                    <i className={social.icon} aria-hidden="true" />
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* TOOLS MARQUEE */}
            <section className="relative z-10 scroll-mt-24 sm:scroll-mt-28 overflow-hidden pt-0 pb-2 sm:pb-3" data-aos="fade-up">
                <div className="py-1">
                    <div className="relative mb-3.5 py-1 overflow-hidden">
                        <div className="animate-marquee-right flex gap-4 sm:gap-5 whitespace-nowrap">
                            {[...row1, ...row1].map((tool, idx) => (
                                <div
                                    key={`r1-${tool.id}-${idx}`}
                                    className="bg-white dark:bg-[#1e293b] border border-slate-200/90 dark:border-white/10 px-5 py-3 sm:px-6 sm:py-3.5 rounded-2xl flex items-center gap-3.5 sm:gap-4 shrink-0 min-w-[190px] sm:min-w-[220px] shadow-none hover:border-slate-300 dark:hover:border-white/20 transition-all select-none"
                                >
                                    <div className="surface-muted w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center shrink-0">
                                        <img
                                            src={tool.img}
                                            alt={`Keahlian ${tool.nama} - Tech Stack`}
                                            title={tool.nama}
                                            className="w-7 h-7 sm:w-8 sm:h-8 object-contain"
                                            loading="lazy"
                                            decoding="async"
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="font-bold text-sm sm:text-base lg:text-[17px] text-slate-900 dark:text-white truncate">
                                            {tool.nama}
                                        </h4>
                                        <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 truncate">
                                            {tool.ket}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative py-1 overflow-hidden">
                        <div className="animate-marquee-left flex gap-4 sm:gap-5 whitespace-nowrap">
                            {[...row2, ...row2].map((tool, idx) => (
                                <div
                                    key={`r2-${tool.id}-${idx}`}
                                    className="bg-white dark:bg-[#1e293b] border border-slate-200/90 dark:border-white/10 px-5 py-3 sm:px-6 sm:py-3.5 rounded-2xl flex items-center gap-3.5 sm:gap-4 shrink-0 min-w-[190px] sm:min-w-[220px] shadow-none hover:border-slate-300 dark:hover:border-white/20 transition-all select-none"
                                >
                                    <div className="surface-muted w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center shrink-0">
                                        <img
                                            src={tool.img}
                                            alt={`Keahlian ${tool.nama} - Tech Stack`}
                                            title={tool.nama}
                                            className="w-7 h-7 sm:w-8 sm:h-8 object-contain"
                                            loading="lazy"
                                            decoding="async"
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="font-bold text-sm sm:text-base lg:text-[17px] text-slate-900 dark:text-white truncate">
                                            {tool.nama}
                                        </h4>
                                        <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 truncate">
                                            {tool.ket}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* ABOUT + GITHUB */}
            <section className="pt-2 sm:pt-3 pb-2 sm:pb-3 scroll-mt-24 sm:scroll-mt-28 relative z-10" id="tentang" data-aos="fade-up">
                <div className="w-[calc(100%-2.5rem)] max-w-6xl mx-auto flex flex-col gap-4 sm:gap-5">
                    <div className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#0f172a]/95 p-6 sm:p-10 lg:p-14 shadow-none">
                        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
                            <div className="shrink-0 flex items-center justify-center w-full lg:w-auto order-1 lg:order-2">
                                <img
                                    src="/images/icons/hand-wave.png"
                                    alt="Waving Hand"
                                    className="w-48 sm:w-60 md:w-68 lg:w-72 xl:w-80 h-auto object-contain select-none transition-transform duration-300 hover:rotate-6"
                                    loading="lazy"
                                />
                            </div>

                            <div className="w-full lg:flex-1 lg:max-w-2xl flex flex-col items-center lg:items-start order-2 lg:order-1">
                                <div className="inline-flex flex-col items-center lg:items-start mb-6 sm:mb-8">
                                    <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-extrabold tracking-tight font-poppins text-slate-900 dark:text-white text-center lg:text-left">
                                        {lang === 'id' ? (
                                            <>
                                                Tentang <span className="text-orange-500">Saya</span>
                                            </>
                                        ) : (
                                            <>
                                                About <span className="text-orange-500">Me</span>
                                            </>
                                        )}
                                    </h2>
                                    <div className="h-1.5 w-full bg-orange-500 rounded-full mt-4 sm:mt-5" />
                                </div>

                                <div className="space-y-4 sm:space-y-5 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-normal text-center lg:text-left">
                                    <p>{renderAboutText(L(about1, about1Idn))}</p>
                                    <p>{L(about2, about2Idn)}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <GitHubCalendar initialData={githubData} username={githubUsername} />
                </div>
            </section>

            {/* PROJECTS */}
            <section className="pt-2 sm:pt-3 pb-2 sm:pb-3 scroll-mt-24 sm:scroll-mt-28 relative z-10" id="proyek" data-aos="fade-up">
                <div className="w-[calc(100%-2.5rem)] max-w-6xl mx-auto">
                    <div className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#0f172a]/95 p-6 sm:p-10 lg:p-12 shadow-none">
                        <div className="flex flex-col items-center justify-center text-center mb-6 sm:mb-8">
                            <div className="inline-flex flex-col items-center">
                                <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-extrabold tracking-tight font-poppins text-slate-900 dark:text-white">
                                    {lang === 'id' ? (
                                        <>
                                            <span className="text-orange-500">Proyek</span> Saya
                                        </>
                                    ) : (
                                        <>
                                            <span className="text-orange-500">My</span> Projects
                                        </>
                                    )}
                                </h2>
                                <div className="h-1.5 w-full bg-orange-500 rounded-full mt-4 sm:mt-5" />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-8 sm:mb-10 select-none">
                            <button
                                type="button"
                                onClick={() => handleCategoryChange('all')}
                                className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold border transition-all duration-200 cursor-pointer active:scale-95 ${
                                    selectedCategory === 'all'
                                        ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
                                        : 'bg-slate-100 dark:bg-white/5 border-slate-200/90 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-orange-500/50 hover:text-orange-500 dark:hover:text-orange-400 hover:bg-slate-200/70 dark:hover:bg-white/10'
                                }`}
                            >
                                {t('all')}
                            </button>
                            {categories.map((c) => (
                                <button
                                    key={c.id}
                                    type="button"
                                    onClick={() => handleCategoryChange(c.id)}
                                    className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold border transition-all duration-200 cursor-pointer active:scale-95 ${
                                        String(selectedCategory) === String(c.id)
                                            ? 'bg-orange-500 text-white border-orange-500 shadow-sm'
                                            : 'bg-slate-100 dark:bg-white/5 border-slate-200/90 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-orange-500/50 hover:text-orange-500 dark:hover:text-orange-400 hover:bg-slate-200/70 dark:hover:bg-white/10'
                                    }`}
                                >
                                    {c.nama}
                                </button>
                            ))}
                        </div>

                        <div
                            ref={projectCarousel.trackRef}
                            className="grid grid-flow-col grid-rows-2 gap-5 sm:gap-6 lg:gap-7 overflow-x-auto scrollbar-none snap-x snap-mandatory pt-1 pb-3 auto-cols-[100%] sm:auto-cols-[calc(50%-0.75rem)] lg:auto-cols-[calc(33.333%-1.17rem)] scroll-smooth"
                        >
                            {visibleProjects.map((p) => (
                                <Link
                                    key={p.id}
                                    href={p.url}
                                    className="border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#1e293b] rounded-2xl overflow-hidden flex flex-col group snap-start w-full min-w-0 transition-all hover:border-slate-300 dark:hover:border-white/25 shadow-none"
                                >
                                    <div className="relative overflow-hidden aspect-[16/10] bg-slate-100 dark:bg-white/5">
                                        {p.img ? (
                                            <img
                                                src={p.img}
                                                alt={`Proyek ${p.nama} - Adya Portfolio`}
                                                title={p.nama}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                loading="lazy"
                                                decoding="async"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-5xl font-bold text-slate-300 dark:text-white/20">
                                                {(p.nama || 'P').charAt(0).toUpperCase()}
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-5 sm:p-6 flex flex-col flex-1">
                                        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-2 leading-snug group-hover:text-orange-500 transition-colors line-clamp-1">
                                            {p.nama}
                                        </h3>
                                        <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 mb-4 line-clamp-2 sm:line-clamp-3 leading-relaxed">
                                            {L(p.desk, p.deskIdn)}
                                        </p>
                                        <div className="flex flex-wrap items-center justify-center gap-2 mt-auto pt-2">
                                            {(p.tools || []).map((tool, tIdx) => (
                                                <span
                                                    key={tIdx}
                                                    className="rounded-full border border-slate-200 dark:border-white/15 px-3.5 py-1 text-xs text-slate-600 dark:text-slate-300 font-medium bg-white dark:bg-white/5"
                                                >
                                                    {tool}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        <div className="flex justify-center items-center gap-2.5 mt-8 sm:mt-10">
                            {Array.from({ length: projectCarousel.pages }, (_, idx) => idx + 1).map((page) => (
                                <button
                                    key={page}
                                    type="button"
                                    onClick={() => projectCarousel.go(page)}
                                    className={`w-3.5 h-3.5 rounded-full transition-all duration-300 cursor-pointer border-0 ${
                                        projectCarousel.current === page
                                            ? 'bg-orange-500 scale-105'
                                            : 'bg-slate-300 dark:bg-white/25 hover:bg-slate-400 dark:hover:bg-white/35'
                                    }`}
                                    aria-label={`Go to page ${page}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* EXPERIENCES */}
            <section className="pt-2 sm:pt-3 pb-2 sm:pb-3 relative z-10 scroll-mt-24 sm:scroll-mt-28" id="experiences">
                <div className="w-[calc(100%-2.5rem)] max-w-6xl mx-auto">
                    <div
                        className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#0f172a]/95 p-6 sm:p-10 lg:p-12 shadow-none"
                        data-aos="fade-up"
                    >
                        <div className="flex flex-col items-center justify-center text-center mb-10 sm:mb-14">
                            <div className="inline-flex flex-col items-center">
                                <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-extrabold tracking-tight font-poppins text-slate-900 dark:text-white">
                                    {lang === 'id' ? (
                                        <>
                                            <span className="text-orange-500">Pengalaman</span> Saya
                                        </>
                                    ) : (
                                        <>
                                            <span className="text-orange-500">My</span> Experiences
                                        </>
                                    )}
                                </h2>
                                <div className="h-1.5 w-full bg-orange-500 rounded-full mt-4 sm:mt-5" />
                            </div>
                        </div>

                        <div className="relative">
                            {experiences.map((e, i) => {
                                const isLeft = i % 2 === 0;
                                const isLast = i === experiences.length - 1;
                                const cardContent = (
                                    <div className="flex flex-row items-center gap-5 sm:gap-6">
                                        <div className="w-32 h-32 sm:w-36 sm:h-36 xl:w-40 xl:h-40 aspect-square rounded-2xl overflow-hidden bg-slate-100/80 dark:bg-white/5 shrink-0 flex items-center justify-center p-2.5 sm:p-3">
                                            {e.img ? (
                                                <img
                                                    src={e.img}
                                                    alt={e.company || e.role}
                                                    className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center font-bold text-3xl text-orange-500 bg-orange-500/10">
                                                    {(e.company || e.role || 'E').charAt(0)}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0 flex flex-col items-start">
                                            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">
                                                {e.company || e.role}
                                            </h3>
                                            {e.company && e.role && (
                                                <p className="text-xs font-semibold text-orange-500 mt-0.5">
                                                    {L(e.role, e.roleIdn)}
                                                </p>
                                            )}
                                            <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                                                {L(e.desc, e.descIdn)}
                                            </p>
                                            {(e.skills || []).length > 0 && (
                                                <div className="flex flex-wrap items-center gap-2 mt-3 pt-1">
                                                    {e.skills.slice(0, 4).map((skill, sIdx) => (
                                                        <span
                                                            key={sIdx}
                                                            className="rounded-full border border-slate-300 dark:border-white/20 px-3.5 py-0.5 text-xs text-slate-600 dark:text-slate-300 font-normal bg-white dark:bg-white/5"
                                                        >
                                                            {skill}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );

                                return (
                                    <div key={e.id} className={`relative ${!isLast ? 'mb-8 sm:mb-12 lg:mb-14' : ''}`} data-aos="fade-up">
                                        {/* Desktop Timeline */}
                                        <div className="hidden lg:flex items-center justify-between relative">
                                            {isLeft ? (
                                                <>
                                                    <div className="w-[60%] z-10">
                                                        <Link
                                                            href={e.url}
                                                            className="group block border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#1e293b] hover:bg-slate-100/90 dark:hover:bg-[#162032] rounded-2xl p-4 sm:p-5 transition-all hover:border-slate-300 dark:hover:border-white/25 shadow-none"
                                                        >
                                                            {cardContent}
                                                        </Link>
                                                    </div>
                                                    <div className="w-[40%] pl-8 xl:pl-12 flex flex-col items-start z-10 relative">
                                                        <div className="inline-flex items-center gap-2 text-sm lg:text-base font-semibold text-slate-700 dark:text-slate-300 select-none mb-3">
                                                            <img
                                                                src="/images/icons/calendar.png"
                                                                alt=""
                                                                className="w-4 h-4 object-contain shrink-0 dark:invert"
                                                                aria-hidden="true"
                                                            />
                                                            <span>{e.duration}</span>
                                                        </div>
                                                    </div>
                                                    {!isLast && (
                                                        <div
                                                            className="hidden lg:block absolute left-[60%] right-20 top-[calc(50%+16px)] -bottom-14 border-t-2 border-r-2 border-orange-500 pointer-events-none"
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                </>
                                            ) : (
                                                <>
                                                    <div className="w-[40%] pr-8 xl:pr-12 flex flex-col items-end text-right z-10 relative">
                                                        <div className="inline-flex items-center gap-2 text-sm lg:text-base font-semibold text-slate-700 dark:text-slate-300 select-none mb-3">
                                                            <img
                                                                src="/images/icons/calendar.png"
                                                                alt=""
                                                                className="w-4 h-4 object-contain shrink-0 dark:invert"
                                                                aria-hidden="true"
                                                            />
                                                            <span>{e.duration}</span>
                                                        </div>
                                                    </div>
                                                    <div className="w-[60%] z-10">
                                                        <Link
                                                            href={e.url}
                                                            className="group block border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#1e293b] hover:bg-slate-100/90 dark:hover:bg-[#162032] rounded-2xl p-4 sm:p-5 transition-all hover:border-slate-300 dark:hover:border-white/25 shadow-none"
                                                        >
                                                            {cardContent}
                                                        </Link>
                                                    </div>
                                                    {!isLast && (
                                                        <div
                                                            className="hidden lg:block absolute right-[60%] left-20 top-[calc(50%+16px)] -bottom-14 border-t-2 border-l-2 border-orange-500 pointer-events-none"
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                </>
                                            )}
                                        </div>

                                        {/* Mobile Card */}
                                        <div className="flex lg:hidden flex-col">
                                            <div className="flex items-center gap-2 mb-2.5 text-xs font-semibold text-slate-900 dark:text-white">
                                                <img
                                                    src="/images/icons/calendar.png"
                                                    alt=""
                                                    className="w-3.5 h-3.5 object-contain shrink-0 dark:invert"
                                                    aria-hidden="true"
                                                />
                                                <span>{e.duration}</span>
                                            </div>
                                            <Link
                                                href={e.url}
                                                className="group block border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#1e293b] hover:bg-slate-100/90 dark:hover:bg-[#162032] rounded-2xl p-4 sm:p-5 transition-all hover:border-slate-300 dark:hover:border-white/25 shadow-none"
                                            >
                                                <div className="flex flex-col">
                                                    <div className="flex items-center gap-3.5 sm:gap-4 mb-3">
                                                        <div className="w-12 h-12 sm:w-14 sm:h-14 aspect-square rounded-xl overflow-hidden bg-slate-100/80 dark:bg-white/5 shrink-0 flex items-center justify-center p-2 sm:p-2.5">
                                                            {e.img ? (
                                                                <img
                                                                    src={e.img}
                                                                    alt={e.company || e.role}
                                                                    className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                                                                    loading="lazy"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center font-bold text-xl sm:text-2xl text-orange-500 bg-orange-500/10 rounded-lg">
                                                                    {(e.company || e.role || 'E').charAt(0)}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors">
                                                                {e.company || e.role}
                                                            </h3>
                                                            {e.company && e.role && (
                                                                <p className="text-xs font-semibold text-orange-500 mt-0.5">
                                                                    {L(e.role, e.roleIdn)}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 mb-3 line-clamp-3 leading-relaxed">
                                                        {L(e.desc, e.descIdn)}
                                                    </p>
                                                    {(e.skills || []).length > 0 && (
                                                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                                            {e.skills.slice(0, 4).map((skill, sIdx) => (
                                                                <span
                                                                    key={sIdx}
                                                                    className="rounded-full border border-slate-300 dark:border-white/20 px-3.5 py-0.5 text-xs text-slate-600 dark:text-slate-300 font-normal bg-white dark:bg-white/5"
                                                                >
                                                                    {skill}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </section>

            {/* CERTIFICATES */}
            <section className="pt-2 sm:pt-3 pb-2 sm:pb-3 relative z-10 scroll-mt-24 sm:scroll-mt-28" id="certificates">
                <div className="w-[calc(100%-2.5rem)] max-w-6xl mx-auto">
                    <div
                        className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#0f172a]/95 p-6 sm:p-10 lg:p-12 shadow-none"
                        data-aos="fade-up"
                    >
                        <div className="flex flex-col items-center justify-center text-center mb-8 sm:mb-10">
                            <div className="inline-flex flex-col items-center">
                                <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-extrabold tracking-tight font-poppins text-slate-900 dark:text-white">
                                    {lang === 'id' ? (
                                        <>
                                            <span className="text-orange-500">Sertifikat</span> & Penghargaan
                                        </>
                                    ) : (
                                        <>
                                            <span className="text-orange-500">Certificates</span> & Awards
                                        </>
                                    )}
                                </h2>
                                <div className="h-1.5 w-full bg-orange-500 rounded-full mt-4 sm:mt-5" />
                            </div>
                        </div>

                        <div
                            ref={certCarousel.trackRef}
                            className="grid grid-flow-col grid-rows-2 gap-5 sm:gap-6 lg:gap-7 overflow-x-auto scrollbar-none snap-x snap-mandatory pt-1 pb-3 auto-cols-[100%] sm:auto-cols-[calc(50%-0.75rem)] lg:auto-cols-[calc(33.333%-1.17rem)] scroll-smooth"
                        >
                            {certificates.map((c) => (
                                <Link
                                    key={c.id}
                                    href={c.url}
                                    className="border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#1e293b] rounded-2xl overflow-hidden flex flex-col group snap-start w-full min-w-0 transition-all hover:border-slate-300 dark:hover:border-white/25 shadow-none"
                                >
                                    <div className="relative h-44 sm:h-52 w-full shrink-0 border-b border-slate-200/80 dark:border-white/10 overflow-hidden bg-slate-50 dark:bg-white/[0.03]">
                                        <img
                                            src={c.img}
                                            alt={`Sertifikat ${c.nama} - ${c.penerbit || 'Adya Portfolio'}`}
                                            title={c.nama}
                                            className="w-full h-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
                                            loading="lazy"
                                            decoding="async"
                                        />
                                        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <span className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 shadow-sm">
                                                <i className="ri-eye-line mr-1" aria-hidden="true" />
                                                <span>{t('view')}</span>
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex flex-1 flex-col p-4 sm:p-5">
                                        <h3 className="font-bold text-slate-900 dark:text-white text-sm group-hover:text-orange-500 transition-colors leading-snug line-clamp-2">
                                            {L(c.nama, c.namaIdn)}
                                        </h3>
                                        <div className="mt-auto pt-3 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wide">
                                            <span className="truncate">{c.penerbit}</span>
                                            <span className="flex items-center gap-1.5 shrink-0 normal-case">
                                                <img
                                                    src="/images/icons/calendar.png"
                                                    alt=""
                                                    className="w-3.5 h-3.5 object-contain shrink-0 dark:invert"
                                                    aria-hidden="true"
                                                />
                                                <span>{c.tanggal}</span>
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        <div className="flex justify-center items-center gap-2.5 mt-8 sm:mt-10">
                            {Array.from({ length: certCarousel.pages }, (_, idx) => idx + 1).map((page) => (
                                <button
                                    key={page}
                                    type="button"
                                    onClick={() => certCarousel.go(page)}
                                    className={`w-3.5 h-3.5 rounded-full transition-all duration-300 cursor-pointer border-0 ${
                                        certCarousel.current === page
                                            ? 'bg-orange-500 scale-105'
                                            : 'bg-slate-300 dark:bg-white/25 hover:bg-slate-400 dark:hover:bg-white/35'
                                    }`}
                                    aria-label={`Go to page ${page}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* CONTACT */}
            <section className="pt-2 sm:pt-3 pb-2 sm:pb-3 relative z-10 scroll-mt-24 sm:scroll-mt-28" id="kontak">
                <div className="w-[calc(100%-2.5rem)] max-w-6xl mx-auto">
                    <div
                        className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#0f172a]/95 p-6 sm:p-10 lg:p-14 shadow-none text-center"
                        data-aos="fade-up"
                    >
                        <div className="flex flex-col items-center justify-center text-center mb-6 sm:mb-8">
                            <div className="inline-flex flex-col items-center">
                                <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-extrabold tracking-tight font-poppins text-slate-900 dark:text-white">
                                    {lang === 'id' ? (
                                        <>
                                            <span className="text-orange-500">Mari</span> Berbicara
                                        </>
                                    ) : (
                                        <>
                                            Let's <span className="text-orange-500">Talk</span>
                                        </>
                                    )}
                                </h2>
                                <div className="h-1.5 w-full bg-orange-500 rounded-full mt-4 sm:mt-5" />
                            </div>
                        </div>

                        <p className="text-sm sm:text-base md:text-lg text-slate-700 dark:text-slate-300 mb-8 leading-relaxed max-w-xl mx-auto">
                            {t('contactBody')}
                        </p>

                        <a
                            href={`mailto:${email}`}
                            className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 rounded-full bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-bold text-sm sm:text-base border-2 border-orange-600/70 dark:border-orange-400/80 transition-all select-none cursor-pointer"
                        >
                            <i className="ri-mail-send-line text-lg" aria-hidden="true" />
                            <span>{email}</span>
                        </a>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
