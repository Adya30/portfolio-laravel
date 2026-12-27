import React from 'react';
import { Link } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Dashboard({
    projectsCount = 0,
    toolsCount = 0,
    certificatesCount = 0,
    experiencesCount = 0,
    coursesCount = 0,
    trafficTotal = 0,
    trafficUnique = 0,
    trafficToday = 0,
    trafficTodayUnique = 0,
    trafficChart = [],
    trafficMax = 1,
    trafficTotal30 = 0,
    topPages = {},
}) {
    const stats = [
        { label: 'Total Project', value: projectsCount, icon: 'ri-folder-open-line', href: '/admin/projects', color: 'text-accent bg-accent/10' },
        { label: 'Total Tools', value: toolsCount, icon: 'ri-tools-line', href: '/admin/tools', color: 'text-cyan-600 bg-cyan-500/10' },
        { label: 'Total Sertifikat', value: certificatesCount, icon: 'ri-award-line', href: '/admin/certificates', color: 'text-amber-600 bg-amber-500/10' },
        { label: 'Total Pengalaman', value: experiencesCount, icon: 'ri-briefcase-line', href: '/admin/experiences', color: 'text-purple-600 bg-purple-500/10' },
        { label: 'Total Materi', value: coursesCount, icon: 'ri-book-open-line', href: '/admin/courses', color: 'text-emerald-600 bg-emerald-500/10' },
    ];

    const trafficStats = [
        { label: 'Total Kunjungan', value: trafficTotal, icon: 'ri-eye-line', color: 'text-blue-600 bg-blue-500/10' },
        { label: 'Pengunjung Unik', value: trafficUnique, icon: 'ri-group-line', color: 'text-violet-600 bg-violet-500/10' },
        { label: 'Kunjungan Hari Ini', value: trafficToday, icon: 'ri-calendar-check-line', color: 'text-emerald-600 bg-emerald-500/10' },
        { label: 'Pengunjung Hari Ini', value: trafficTodayUnique, icon: 'ri-user-follow-line', color: 'text-orange-600 bg-orange-500/10' },
    ];

    const fmt = (n) => new Intl.NumberFormat('id-ID').format(n || 0);
    const topPagesList = Object.entries(topPages || {});

    return (
        <AdminLayout title="Dashboard" pageTitle="Dashboard" activeMenu="dashboard">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5 mb-6">
                {stats.map((stat) => (
                    <Link
                        key={stat.label}
                        href={stat.href}
                        className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs p-5 hover:border-orange-500/40 dark:hover:border-orange-500/40 hover:-translate-y-0.5 hover:shadow-md transition-all"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <div className={`w-11 h-11 rounded-xl ${stat.color} flex items-center justify-center`}>
                                <i className={`${stat.icon} text-xl`} />
                            </div>
                        </div>
                        <p className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-white">{stat.value}</p>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                            {stat.label}
                        </p>
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-6">
                {trafficStats.map((stat) => (
                    <div
                        key={stat.label}
                        className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs p-5"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <div className={`w-11 h-11 rounded-xl ${stat.color} flex items-center justify-center`}>
                                <i className={`${stat.icon} text-xl`} />
                            </div>
                        </div>
                        <p className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-white">{fmt(stat.value)}</p>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                            {stat.label}
                        </p>
                    </div>
                ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-6 mb-6">
                <div className="lg:col-span-2 bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h3 className="font-poppins font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                <i className="ri-bar-chart-2-line text-blue-600 dark:text-blue-400" />
                                Grafik Kunjungan
                            </h3>
                            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">30 hari terakhir</p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/50 text-xs font-semibold">
                            <i className="ri-eye-line" />
                            {fmt(trafficTotal30)} kunjungan
                        </span>
                    </div>

                    <div className="mt-5 flex items-end gap-[2px] sm:gap-1.5 h-44">
                        {trafficChart.map((point, idx) => (
                            <div key={idx} className="flex-1 h-full flex items-end">
                                <div
                                    className={`w-full rounded-t-[4px] min-h-[2px] transition-all duration-200 ${
                                        point.count > 0
                                            ? 'bg-gradient-to-t from-blue-600 to-indigo-400 hover:from-blue-700 hover:to-indigo-500'
                                            : 'bg-slate-200 dark:bg-white/10'
                                    }`}
                                    style={{
                                        height: `${trafficMax > 0 ? Math.max(2, Math.round((point.count / trafficMax) * 100)) : 2}%`,
                                    }}
                                    title={point.tooltip}
                                />
                            </div>
                        ))}
                    </div>

                    <div className="mt-2 flex gap-[2px] sm:gap-1.5">
                        {trafficChart.map((point, idx) => (
                            <div
                                key={idx}
                                className="flex-1 text-center text-[8px] sm:text-[9px] text-slate-400 dark:text-slate-500 whitespace-nowrap"
                            >
                                {(idx % 5 === 0 || idx === trafficChart.length - 1) && point.label}
                            </div>
                        ))}
                    </div>

                    <p className="mt-4 text-[11px] text-slate-400 dark:text-slate-500">
                        Tertinggi dalam 30 hari:{' '}
                        <span className="font-semibold text-slate-600 dark:text-slate-300">
                            {fmt(trafficMax)} kunjungan/hari
                        </span>
                    </p>
                </div>

                <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs p-5 sm:p-6">
                    <h3 className="font-poppins font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <i className="ri-fire-line text-orange-500" />
                        Halaman Terpopuler
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">30 hari terakhir</p>

                    <ul className="mt-4 space-y-2.5">
                        {topPagesList.length > 0 ? (
                            topPagesList.map(([path, count]) => (
                                <li key={path} className="flex items-center gap-2.5">
                                    <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 flex items-center justify-center shrink-0">
                                        <i className="ri-file-line text-sm" />
                                    </span>
                                    <span
                                        className="flex-1 min-w-0 text-xs font-semibold text-slate-700 dark:text-slate-200 truncate"
                                        title={path}
                                    >
                                        {path === '/' ? 'Beranda' : path}
                                    </span>
                                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300 shrink-0">
                                        {fmt(count)}
                                    </span>
                                </li>
                            ))
                        ) : (
                            <li className="py-8 text-center text-xs text-slate-400 dark:text-slate-500">
                                Belum ada kunjungan tercatat.
                            </li>
                        )}
                    </ul>
                </div>
            </div>
        </AdminLayout>
    );
}
