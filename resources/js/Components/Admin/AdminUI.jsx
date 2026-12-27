import React from 'react';
import { Link } from '@inertiajs/react';

export const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all';

export const btnPrimaryClass =
    'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-accent hover:bg-blue-600 active:scale-[0.99] text-white font-semibold text-xs sm:text-sm shadow-sm transition-all cursor-pointer disabled:opacity-60';

export const btnSecondaryClass =
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-sm transition-all cursor-pointer';

export function PageTitle({ title, subtitle, backUrl, action }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3 min-w-0">
                {backUrl && (
                    <Link
                        href={backUrl}
                        className="w-9 h-9 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#162032] flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-orange-500 hover:border-orange-500/40 transition-colors shrink-0"
                    >
                        <i className="ri-arrow-left-line text-lg" />
                    </Link>
                )}
                <div className="min-w-0">
                    <h2 className="font-poppins text-lg sm:text-xl font-bold text-slate-800 dark:text-white truncate">
                        {title}
                    </h2>
                    {subtitle && (
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                            {subtitle}
                        </p>
                    )}
                </div>
            </div>
            {action && <div className="shrink-0">{action}</div>}
        </div>
    );
}

export function Field({ label, error, hint, required = false, children }) {
    return (
        <div className="space-y-1.5">
            {label && (
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {label}
                    {required && <span className="text-red-500 ml-0.5">*</span>}
                </label>
            )}
            {children}
            {hint && !error && <p className="text-[11px] text-slate-400 dark:text-slate-500">{hint}</p>}
            {error && <p className="text-xs font-medium text-red-500">{error}</p>}
        </div>
    );
}

export function DeleteModal({ open, title = 'Hapus Data?', message, onCancel, onConfirm, processing = false }) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-100 flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onCancel} />
            <div className="relative z-10 w-full max-w-md rounded-2xl bg-white dark:bg-[#162032] border border-slate-200 dark:border-white/10 p-6 shadow-2xl">
                <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center shrink-0">
                        <i className="ri-delete-bin-line text-xl" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="font-poppins font-bold text-base text-slate-900 dark:text-white">{title}</h3>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                            {message || 'Data yang sudah dihapus tidak dapat dikembalikan.'}
                        </p>
                    </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 mt-6">
                    <button type="button" onClick={onCancel} className={btnSecondaryClass}>
                        Batal
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={processing}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm transition-all cursor-pointer disabled:opacity-60"
                    >
                        {processing ? 'Menghapus...' : 'Ya, Hapus'}
                    </button>
                </div>
            </div>
        </div>
    );
}
