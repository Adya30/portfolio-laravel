import React from 'react';
import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Field, PageTitle, btnSecondaryClass, inputClass } from '../../../Components/Admin/AdminUI';

export default function TwoFactorEnabled() {
    const { data, setData, post, processing, errors } = useForm({
        one_time_password: '',
    });

    const disable = (e) => {
        e.preventDefault();
        post('/admin/profile/2fa/disable');
    };

    return (
        <AdminLayout title="2FA Aktif" pageTitle="Autentikasi Dua Faktor Aktif" activeMenu="profile">
            <PageTitle title="Status 2FA" />

            <div className="w-full bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 p-6 space-y-5">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                    <i className="ri-shield-check-line text-2xl shrink-0" />
                    <div>
                        <p className="font-bold text-sm">2FA Sedang Aktif</p>
                        <p className="text-xs opacity-90">Akun Anda terlindungi dengan verifikasi 6 digit.</p>
                    </div>
                </div>

                <form onSubmit={disable} className="space-y-4">
                    <Field
                        label="Masukkan Kode 6 Digit untuk Menonaktifkan 2FA"
                        required
                        error={errors.one_time_password}
                    >
                        <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={data.one_time_password}
                            onChange={(e) => setData('one_time_password', e.target.value.replace(/\D/g, ''))}
                            className={`${inputClass} font-mono tracking-widest`}
                            placeholder="000000"
                            required
                        />
                    </Field>

                    <div className="flex items-center justify-end gap-3">
                        <Link href="/admin/profile" className={btnSecondaryClass}>
                            Kembali
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm transition-all cursor-pointer disabled:opacity-60"
                        >
                            {processing ? 'Memproses...' : 'Nonaktifkan 2FA'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
