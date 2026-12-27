import React, { useState } from 'react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import PageBackground from '../../Components/PageBackground';
import { useApp } from '../../contexts/AppContext';

export default function Login() {
    const { dark, toggleTheme } = useApp();
    const { profile, urls } = usePage().props;
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <div className="min-h-screen bg-canvas dark:bg-canvas-dark text-slate-800 dark:text-white flex items-center justify-center p-3.5 sm:p-6 font-sans relative overflow-x-hidden antialiased transition-colors duration-300">
            <Head title="Login - Adya Portfolio" />
            <PageBackground />

            <div className="relative z-10 w-full max-w-[768px] bg-white dark:bg-[#0f172a] rounded-[28px] sm:rounded-[32px] shadow-[0_20px_50px_rgba(249,115,22,0.12),0_10px_25px_rgba(0,0,0,0.05)] dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col md:flex-row transition-all duration-300 border border-slate-200/80 dark:border-white/10">
                <button
                    onClick={toggleTheme}
                    type="button"
                    className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-30 w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/20 hover:bg-white/30 border border-white/30 backdrop-blur-md flex items-center justify-center text-white shadow-sm transition-all active:scale-95 cursor-pointer"
                    aria-label={dark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
                    title={dark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
                >
                    <i
                        className={`text-base sm:text-lg leading-none ${
                            dark ? 'ri-sun-line text-amber-300' : 'ri-moon-line text-white'
                        }`}
                        aria-hidden="true"
                    />
                </button>

                <div className="order-1 md:order-2 w-full md:w-1/2 bg-gradient-to-br from-orange-500 to-amber-500 text-white p-7 pt-10 sm:p-10 md:p-11 flex flex-col items-center justify-center text-center relative overflow-hidden rounded-t-[28px] sm:rounded-t-[32px] rounded-b-[36px] sm:rounded-b-[44px] md:rounded-t-none md:rounded-b-none md:rounded-l-[50px] lg:md:rounded-l-[65px] md:rounded-r-[32px] transition-all duration-300">
                    <div className="flex flex-col items-center justify-center mb-5 sm:mb-6 md:mb-7">
                        <div className="relative w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36 rounded-full bg-white border-2 sm:border-3 border-white/90 shadow-2xl overflow-hidden flex items-center justify-center shrink-0">
                            {profile?.hero_image ? (
                                <img
                                    src={profile.hero_image}
                                    alt={profile.name || 'Hero Image'}
                                    className="w-full h-full object-cover object-top select-none"
                                />
                            ) : (
                                <i className="ri-user-smile-line text-5xl md:text-6xl text-orange-500" />
                            )}
                        </div>

                        {profile?.name && (
                            <h2 className="text-base sm:text-lg font-bold text-white mt-3 text-center tracking-tight">
                                {profile.name}
                            </h2>
                        )}
                        {profile?.role_title && (
                            <p className="text-xs text-white/90 dark:text-amber-100 font-medium text-center mt-0.5">
                                {profile.role_title}
                            </p>
                        )}
                    </div>

                    <Link
                        href={urls?.landing || '/'}
                        className="bg-white text-orange-600 hover:text-orange-700 hover:bg-slate-50 text-xs font-bold uppercase tracking-wider px-7 sm:px-9 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl hover:shadow-lg hover:shadow-orange-950/20 active:scale-95 transition-all duration-200 inline-block shadow-md cursor-pointer"
                    >
                        KEMBALI KE PROFILE
                    </Link>
                </div>

                <div className="order-2 md:order-1 w-full md:w-1/2 p-6 sm:p-9 md:p-12 flex flex-col justify-center">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white text-center tracking-tight mb-5 md:mb-6">
                        Welcome!
                    </h1>

                    {Object.keys(errors).length > 0 && (
                        <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-medium text-center">
                            {Object.values(errors)[0]}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                            >
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                required
                                autoFocus
                                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                                placeholder="admin@example.com"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                            >
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    required
                                    className="w-full px-4 py-2.5 pr-10 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                                    tabIndex={-1}
                                >
                                    <i className={showPassword ? 'ri-eye-off-line' : 'ri-eye-line'} />
                                </button>
                            </div>
                        </div>

                        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="rounded border-slate-300 text-orange-500 focus:ring-orange-500"
                            />
                            <span>Ingat saya</span>
                        </label>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-[0.99] text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 transition-all cursor-pointer disabled:opacity-60"
                        >
                            {processing ? 'MEMPROSES...' : 'SIGN IN'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
