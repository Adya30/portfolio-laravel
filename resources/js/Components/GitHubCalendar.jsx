import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../contexts/AppContext';

export default function GitHubCalendar({ initialData, username = 'Adya30' }) {
    const { lang, t } = useApp();
    const containerRef = useRef(null);
    const scrollRef = useRef(null);
    const [data, setData] = useState(initialData);
    const [tooltip, setTooltip] = useState({ show: false, text: '', x: 0, y: 0 });

    useEffect(() => {
        if (!initialData?.contributions?.length) {
            fetch('/api/github-contributions/last')
                .then((res) => (res.ok ? res.json() : null))
                .then((json) => {
                    if (json?.contributions) setData(json);
                })
                .catch(() => {});
        }
    }, [initialData]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollLeft = scrollRef.current.scrollWidth;
        }
    }, [data]);

    useEffect(() => {
        const hide = () => setTooltip((prev) => (prev.show ? { ...prev, show: false } : prev));
        window.addEventListener('scroll', hide, { passive: true });
        return () => window.removeEventListener('scroll', hide);
    }, []);

    const days = useMemo(() => data?.contributions || [], [data]);
    const totalContributions = useMemo(() => {
        if (data?.total?.lastYear !== undefined) return data.total.lastYear;
        return days.reduce((s, c) => s + (c.count || 0), 0);
    }, [data, days]);

    const weeks = useMemo(() => {
        if (!days.length) return [];
        const result = [];
        let currentWeek = [];
        const parts = days[0].date.split('-');
        const firstDate = new Date(Date.UTC(parts[0], parseInt(parts[1], 10) - 1, parseInt(parts[2], 10)));
        const firstDayOfWeek = firstDate.getUTCDay();

        for (let i = 0; i < firstDayOfWeek; i++) currentWeek.push(null);
        for (const day of days) {
            currentWeek.push(day);
            if (currentWeek.length === 7) {
                result.push(currentWeek);
                currentWeek = [];
            }
        }
        if (currentWeek.length > 0) {
            while (currentWeek.length < 7) currentWeek.push(null);
            result.push(currentWeek);
        }
        return result;
    }, [days]);

    const monthLabels = useMemo(() => {
        if (!weeks.length) return [];
        const labels = [];
        let lastMonth = null;
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        weeks.forEach((week, wIdx) => {
            for (const day of week) {
                if (day) {
                    const parts = day.date.split('-');
                    const m = monthNames[parseInt(parts[1], 10) - 1];
                    if (m !== lastMonth) {
                        labels.push({ month: m, weekIndex: wIdx });
                        lastMonth = m;
                    }
                    break;
                }
            }
        });
        return labels;
    }, [weeks]);

    const getCellColor = (day) => {
        if (!day || day.count === 0) return 'bg-slate-200/90 dark:bg-[#162032]';
        if (day.level === 1 || day.count <= 2) return 'bg-[#0e4429]';
        if (day.level === 2 || day.count <= 5) return 'bg-[#006d32]';
        if (day.level === 3 || day.count <= 9) return 'bg-[#26a641]';
        return 'bg-[#39d353]';
    };

    const showCellTooltip = (e, day) => {
        if (!day || !containerRef.current) return;
        const cellRect = e.currentTarget.getBoundingClientRect();
        const cardRect = containerRef.current.getBoundingClientRect();
        const parts = day.date.split('-');
        const d = new Date(Date.UTC(parts[0], parseInt(parts[1], 10) - 1, parseInt(parts[2], 10)));
        const formattedDate = d.toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            timeZone: 'UTC',
        });
        const text =
            day.count === 0
                ? lang === 'id'
                    ? `Tidak ada kontribusi pada ${formattedDate}`
                    : `No contributions on ${formattedDate}`
                : lang === 'id'
                  ? `${day.count} kontribusi pada ${formattedDate}`
                  : `${day.count} contribution${day.count > 1 ? 's' : ''} on ${formattedDate}`;

        setTooltip({
            show: true,
            text,
            x: cellRect.left - cardRect.left + cellRect.width / 2,
            y: cellRect.top - cardRect.top,
        });
    };

    return (
        <div
            ref={containerRef}
            id="github-activity"
            data-aos="fade-up"
            className="rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#0f172a] p-4 sm:p-6 lg:p-7 relative shadow-none"
        >
            <div className="mb-4 sm:mb-5 select-none pb-3 border-b border-slate-200/80 dark:border-white/10">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight">
                    <span>{totalContributions}</span> <span>{t('contributionsInLastYear')}</span>
                </h3>
            </div>

            <div
                ref={scrollRef}
                onScroll={() => setTooltip((prev) => (prev.show ? { ...prev, show: false } : prev))}
                className="overflow-x-auto scrollbar-none pb-2 pt-1 scroll-smooth w-full"
            >
                <div className="w-full min-w-[700px]">
                    <div className="flex text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5 select-none relative h-4">
                        <span className="w-6 sm:w-7 shrink-0 mr-2" />
                        <div className="relative flex-1">
                            {monthLabels.map((m) => (
                                <span
                                    key={`${m.month}-${m.weekIndex}`}
                                    className="absolute"
                                    style={{ left: `${(m.weekIndex / (weeks.length || 53)) * 100}%` }}
                                >
                                    {m.month}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-2 items-stretch w-full">
                        <div className="grid grid-rows-7 gap-[2px] sm:gap-[3px] text-[10px] font-semibold text-slate-400 dark:text-slate-500 select-none w-6 sm:w-7 shrink-0 text-right pr-1">
                            <span className="flex items-center justify-end opacity-0">Sun</span>
                            <span className="flex items-center justify-end">Mon</span>
                            <span className="flex items-center justify-end opacity-0">Tue</span>
                            <span className="flex items-center justify-end">Wed</span>
                            <span className="flex items-center justify-end opacity-0">Thu</span>
                            <span className="flex items-center justify-end">Fri</span>
                            <span className="flex items-center justify-end opacity-0">Sat</span>
                        </div>

                        <div className="flex-1 flex justify-between gap-[2px] sm:gap-[3px]">
                            {weeks.map((week, wIdx) => (
                                <div key={wIdx} className="flex-1 grid grid-rows-7 gap-[2px] sm:gap-[3px]">
                                    {week.map((day, dIdx) => (
                                        <div
                                            key={dIdx}
                                            className={`w-full aspect-square rounded-[2px] sm:rounded-[2.5px] transition-transform duration-150 hover:scale-125 cursor-pointer ${getCellColor(
                                                day
                                            )}`}
                                            onMouseEnter={(e) => showCellTooltip(e, day)}
                                            onMouseLeave={() => setTooltip((prev) => ({ ...prev, show: false }))}
                                        />
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400 mt-5 pt-3.5 border-t border-slate-200/70 dark:border-white/5 select-none pl-8 sm:pl-9">
                        <a
                            href={`https://github.com/${username}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-orange-500 dark:hover:text-orange-400 transition-colors inline-flex items-center gap-1 font-medium focus:outline-none"
                        >
                            <span>{t('learnHowCount')}</span>
                            <i className="ri-arrow-right-up-line text-xs" aria-hidden="true" />
                        </a>

                        <div className="flex items-center gap-1.5">
                            <span>{t('less')}</span>
                            <div className="flex items-center gap-1">
                                <div className="w-[11px] h-[11px] rounded-[2px] bg-slate-200/90 dark:bg-[#162032]" />
                                <div className="w-[11px] h-[11px] rounded-[2px] bg-[#0e4429]" />
                                <div className="w-[11px] h-[11px] rounded-[2px] bg-[#006d32]" />
                                <div className="w-[11px] h-[11px] rounded-[2px] bg-[#26a641]" />
                                <div className="w-[11px] h-[11px] rounded-[2px] bg-[#39d353]" />
                            </div>
                            <span>{t('more')}</span>
                        </div>
                    </div>
                </div>
            </div>

            {tooltip.show && (
                <div
                    className="absolute z-50 pointer-events-none px-2.5 py-1.5 rounded-lg bg-slate-900/95 dark:bg-black/95 text-white text-xs font-medium shadow-xl border border-white/10 backdrop-blur -translate-x-1/2 -translate-y-full transition-all duration-75 whitespace-nowrap"
                    style={{ top: `${tooltip.y - 8}px`, left: `${tooltip.x}px` }}
                >
                    <span>{tooltip.text}</span>
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900/95 dark:bg-black/95 rotate-45 border-r border-b border-white/10" />
                </div>
            )}
        </div>
    );
}
