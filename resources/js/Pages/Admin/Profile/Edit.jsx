import React from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Field, btnPrimaryClass, inputClass } from '../../../Components/Admin/AdminUI';
import ImageInput from '../../../Components/Admin/ImageInput';

export default function ProfileEdit({ profile }) {
    const { auth } = usePage().props;
    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        name: profile?.name || '',
        role_title: profile?.role_title || '',
        role_title_idn: profile?.role_title_idn || '',
        tagline: profile?.tagline || '',
        tagline_idn: profile?.tagline_idn || '',
        about_1: profile?.about_1 || '',
        about_1_idn: profile?.about_1_idn || '',
        about_2: profile?.about_2 || '',
        about_2_idn: profile?.about_2_idn || '',
        email: profile?.email || '',
        cv_url: profile?.cv_url || '',
        hero_quote: profile?.hero_quote || '',
        hero_quote_idn: profile?.hero_quote_idn || '',
        github: profile?.github || '',
        instagram: profile?.instagram || '',
        youtube: profile?.youtube || '',
        linkedin: profile?.linkedin || '',
        hero_image: null,
        hero_image_url: '',
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/admin/profile', {
            forceFormData: true,
        });
    };

    return (
        <AdminLayout title="Profil" pageTitle="Profil" activeMenu="profile">
            <form onSubmit={submit}>
                <div className="grid lg:grid-cols-3 gap-6 items-start">
                    {/* Kolom Kiri (2 cols): Informasi Profil */}
                    <div className="lg:col-span-2 bg-white dark:bg-[#162032] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm p-6">
                        <h3 className="font-poppins font-bold text-slate-800 dark:text-white mb-5 flex items-center gap-2">
                            <i className="ri-user-settings-line text-accent" />
                            Informasi Profil
                        </h3>

                        <div className="grid sm:grid-cols-2 gap-5">
                            <div className="sm:col-span-2">
                                <Field label="Nama Lengkap" required error={errors.name}>
                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className={inputClass}
                                        required
                                    />
                                </Field>
                            </div>

                            <Field
                                label="Role / Posisi (English)"
                                error={errors.role_title}
                                hint="Pisahkan dengan tanda | untuk menampilkan beberapa label."
                            >
                                <input
                                    type="text"
                                    value={data.role_title}
                                    onChange={(e) => setData('role_title', e.target.value)}
                                    className={inputClass}
                                    placeholder="Contoh: Web Developer | UI Design"
                                />
                            </Field>

                            <Field
                                label="Role / Posisi (Indonesia)"
                                error={errors.role_title_idn}
                                hint="Kosongkan untuk memakai versi Inggris."
                            >
                                <input
                                    type="text"
                                    value={data.role_title_idn}
                                    onChange={(e) => setData('role_title_idn', e.target.value)}
                                    className={inputClass}
                                    placeholder="Contoh: Web Developer | Desain UI"
                                />
                            </Field>

                            <div className="sm:col-span-2">
                                <Field label="Email" error={errors.email}>
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className={inputClass}
                                    />
                                </Field>
                            </div>

                            <div className="sm:col-span-2">
                                <Field
                                    label="Tagline (English)"
                                    error={errors.tagline}
                                    hint="Kalimat singkat di hero section."
                                >
                                    <textarea
                                        rows={2}
                                        value={data.tagline}
                                        onChange={(e) => setData('tagline', e.target.value)}
                                        className={inputClass}
                                    />
                                </Field>
                            </div>

                            <div className="sm:col-span-2">
                                <Field
                                    label="Tagline (Indonesia)"
                                    error={errors.tagline_idn}
                                    hint="Kosongkan untuk memakai versi Inggris."
                                >
                                    <textarea
                                        rows={2}
                                        value={data.tagline_idn}
                                        onChange={(e) => setData('tagline_idn', e.target.value)}
                                        className={inputClass}
                                    />
                                </Field>
                            </div>

                            <div className="sm:col-span-2">
                                <Field label="Paragraf 1 (Tentang Saya, English)" error={errors.about_1}>
                                    <textarea
                                        rows={3}
                                        value={data.about_1}
                                        onChange={(e) => setData('about_1', e.target.value)}
                                        className={inputClass}
                                    />
                                </Field>
                            </div>

                            <div className="sm:col-span-2">
                                <Field
                                    label="Paragraf 1 (Tentang Saya, Indonesia)"
                                    error={errors.about_1_idn}
                                    hint="Kosongkan untuk memakai versi Inggris."
                                >
                                    <textarea
                                        rows={3}
                                        value={data.about_1_idn}
                                        onChange={(e) => setData('about_1_idn', e.target.value)}
                                        className={inputClass}
                                    />
                                </Field>
                            </div>

                            <div className="sm:col-span-2">
                                <Field label="Paragraf 2 (Tentang Saya, English)" error={errors.about_2}>
                                    <textarea
                                        rows={3}
                                        value={data.about_2}
                                        onChange={(e) => setData('about_2', e.target.value)}
                                        className={inputClass}
                                    />
                                </Field>
                            </div>

                            <div className="sm:col-span-2">
                                <Field
                                    label="Paragraf 2 (Tentang Saya, Indonesia)"
                                    error={errors.about_2_idn}
                                    hint="Kosongkan untuk memakai versi Inggris."
                                >
                                    <textarea
                                        rows={3}
                                        value={data.about_2_idn}
                                        onChange={(e) => setData('about_2_idn', e.target.value)}
                                        className={inputClass}
                                    />
                                </Field>
                            </div>

                            <div className="sm:col-span-2">
                                <Field label="Link Download CV" error={errors.cv_url}>
                                    <input
                                        type="url"
                                        value={data.cv_url}
                                        onChange={(e) => setData('cv_url', e.target.value)}
                                        className={inputClass}
                                        placeholder="https://drive.google.com/..."
                                    />
                                </Field>
                            </div>

                            <div className="sm:col-span-2">
                                <ImageInput
                                    label="Foto Profil (Hero)"
                                    currentUrl={profile?.hero_image_url}
                                    urlValue={data.hero_image_url}
                                    onFileChange={(file) => setData('hero_image', file)}
                                    onUrlChange={(url) => setData('hero_image_url', url)}
                                    error={errors.hero_image || errors.hero_image_url}
                                    aspectRatio={1}
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <Field label="Quote (English)" error={errors.hero_quote}>
                                    <textarea
                                        rows={2}
                                        value={data.hero_quote}
                                        onChange={(e) => setData('hero_quote', e.target.value)}
                                        className={inputClass}
                                    />
                                </Field>
                            </div>

                            <div className="sm:col-span-2">
                                <Field label="Quote (Indonesia)" error={errors.hero_quote_idn}>
                                    <textarea
                                        rows={2}
                                        value={data.hero_quote_idn}
                                        onChange={(e) => setData('hero_quote_idn', e.target.value)}
                                        className={inputClass}
                                    />
                                </Field>
                            </div>
                        </div>
                    </div>

                    {/* Kolom Kanan (1 col): Sosial Media, Password, 2FA, Simpan */}
                    <div className="space-y-6">
                        <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm p-6 space-y-4">
                            <h3 className="font-poppins font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                <i className="ri-links-line text-accent" />
                                Sosial Media
                            </h3>

                            <Field label="GitHub" error={errors.github}>
                                <input
                                    type="url"
                                    value={data.github}
                                    onChange={(e) => setData('github', e.target.value)}
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Instagram" error={errors.instagram}>
                                <input
                                    type="url"
                                    value={data.instagram}
                                    onChange={(e) => setData('instagram', e.target.value)}
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="YouTube" error={errors.youtube}>
                                <input
                                    type="url"
                                    value={data.youtube}
                                    onChange={(e) => setData('youtube', e.target.value)}
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="LinkedIn" error={errors.linkedin}>
                                <input
                                    type="url"
                                    value={data.linkedin}
                                    onChange={(e) => setData('linkedin', e.target.value)}
                                    className={inputClass}
                                />
                            </Field>
                        </div>

                        <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm p-6 space-y-4">
                            <h3 className="font-poppins font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                <i className="ri-lock-password-line text-accent" />
                                Ubah Password
                            </h3>
                            <Field label="Password Saat Ini" error={errors.current_password}>
                                <input
                                    type="password"
                                    value={data.current_password}
                                    onChange={(e) => setData('current_password', e.target.value)}
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Password Baru" error={errors.new_password}>
                                <input
                                    type="password"
                                    value={data.new_password}
                                    onChange={(e) => setData('new_password', e.target.value)}
                                    className={inputClass}
                                />
                            </Field>
                            <Field label="Konfirmasi Password Baru" error={errors.new_password_confirmation}>
                                <input
                                    type="password"
                                    value={data.new_password_confirmation}
                                    onChange={(e) => setData('new_password_confirmation', e.target.value)}
                                    className={inputClass}
                                />
                            </Field>
                        </div>

                        <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm p-6 space-y-3">
                            <h3 className="font-poppins font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                <i className="ri-shield-keyhole-line text-accent" />
                                Autentikasi 2FA
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {auth?.user?.has_two_factor
                                    ? 'Autentikasi dua faktor sedang aktif untuk akun Anda.'
                                    : 'Tambahkan lapisan keamanan ekstra dengan Google Authenticator.'}
                            </p>
                            <Link
                                href="/admin/profile/2fa/setup"
                                className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                            >
                                <i className="ri-shield-keyhole-line text-accent" />
                                <span>{auth?.user?.has_two_factor ? 'Kelola 2FA (Aktif)' : 'Aktifkan 2FA'}</span>
                            </Link>
                        </div>

                        <button type="submit" disabled={processing} className={`${btnPrimaryClass} w-full py-3`}>
                            <i className="ri-save-line" />
                            <span>{processing ? 'Menyimpan...' : 'Simpan Profil'}</span>
                        </button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
