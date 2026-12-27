import React, { useEffect, useRef } from 'react';
import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { PageTitle, btnPrimaryClass, btnSecondaryClass } from '../../../Components/Admin/AdminUI';

export default function TwoFactorSetup({ qrUrl, secret }) {
    const qrRef = useRef(null);
    const { post, processing } = useForm({});

    useEffect(() => {
        const renderQr = () => {
            if (window.qrcode && qrRef.current && qrUrl) {
                const qr = window.qrcode(0, 'M');
                qr.addData(qrUrl);
                qr.make();
                qrRef.current.innerHTML = qr.createSvgTag(5, 0);
            }
        };

        if (window.qrcode) {
            renderQr();
            return;
        }

        const script = document.createElement('script');
        script.src = '/js/qrcode.min.js';
        script.onload = renderQr;
        document.body.appendChild(script);
    }, [qrUrl]);

    const enable = (e) => {
        e.preventDefault();
        post('/admin/profile/2fa/enable');
    };

    return (
        <AdminLayout title="Setup 2FA" pageTitle="Aktifkan Autentikasi Dua Faktor" activeMenu="profile">
            <PageTitle title="Setup 2FA (Authenticator)" />

            <div className="w-full bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 p-6 space-y-5 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Pindai QR Code berikut menggunakan aplikasi Authenticator (Google Authenticator / Authy), lalu klik
                    tombol aktifkan di bawah.
                </p>

                <div className="inline-flex p-4 rounded-2xl bg-white border border-slate-200 shadow-xs mx-auto">
                    <div ref={qrRef} />
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                    <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-1">Secret Key Manual</p>
                    <p className="font-mono text-sm font-bold text-slate-800 dark:text-white select-all">{secret}</p>
                </div>

                <form onSubmit={enable} className="flex items-center justify-center gap-3 pt-2">
                    <Link href="/admin/profile" className={btnSecondaryClass}>
                        Batal
                    </Link>
                    <button type="submit" disabled={processing} className={btnPrimaryClass}>
                        {processing ? 'Mengaktifkan...' : 'Aktifkan 2FA Sekarang'}
                    </button>
                </form>
            </div>
        </AdminLayout>
    );
}
