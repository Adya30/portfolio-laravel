import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Field, btnPrimaryClass, inputClass } from '../../../Components/Admin/AdminUI';
import ImageInput from '../../../Components/Admin/ImageInput';
import ContentBlocksEditor from '../../../Components/Admin/ContentBlocksEditor';

export default function ExperiencesForm({ experience = null, blocksValue = [] }) {
    const isEdit = Boolean(experience);
    const [blocks, setBlocks] = useState(blocksValue);
    const [langTab, setLangTab] = useState('en');
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState({});

    const [form, setForm] = useState({
        role: experience?.role || '',
        role_idn: experience?.role_idn || '',
        company: experience?.company || '',
        duration: experience?.duration || '',
        location: experience?.location || '',
        desk: experience?.desk || '',
        desk_idn: experience?.desk_idn || '',
        practicum_desc: experience?.practicum_desc || '',
        practicum_desc_idn: experience?.practicum_desc_idn || '',
        skills: (experience?.skills || []).join('\n'),
        sort_order: experience?.sort_order ?? 0,
        gambar: null,
        gambar_url: '',
    });

    const submit = (e) => {
        e.preventDefault();
        setProcessing(true);

        const kontenEn = blocks.map((b) => ({
            type: b.type,
            teks: b.teks || '',
            align: b.align || 'kiri',
            url: b.url || '',
            ukuran: b.ukuran || 'penuh',
            caption: b.caption || '',
            bahasa: b.bahasa || 'javascript',
            kode: b.kode || '',
            label: b.label || '',
            href: b.href || '',
            desc: b.desc || '',
        }));

        const kontenIdn = blocks.map((b) => ({
            type: b.type,
            teks: b.teks_idn || b.teks || '',
            align: b.align || 'kiri',
            url: b.url || '',
            ukuran: b.ukuran || 'penuh',
            caption: b.caption_idn || b.caption || '',
            bahasa: b.bahasa || 'javascript',
            kode: b.kode || '',
            label: b.label || '',
            href: b.href || '',
            desc: b.desc_idn || b.desc || '',
        }));

        router.post(
            isEdit ? `/admin/experiences/${experience.id}` : '/admin/experiences',
            {
                ...form,
                _method: isEdit ? 'PUT' : 'POST',
                konten: JSON.stringify(kontenEn),
                konten_idn: JSON.stringify(kontenIdn),
            },
            {
                forceFormData: true,
                onError: (errs) => setErrors(errs),
                onFinish: () => setProcessing(false),
            }
        );
    };

    return (
        <AdminLayout
            title={isEdit ? 'Edit Pengalaman' : 'Tambah Pengalaman'}
            pageTitle={isEdit ? 'Edit Pengalaman' : 'Tambah Pengalaman'}
            activeMenu="experiences"
        >
            <div className="w-full space-y-6">
                <nav className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs" aria-label="Breadcrumb">
                    <Link
                        href="/admin/experiences"
                        className="font-semibold text-slate-500 dark:text-slate-400 hover:text-accent transition-colors"
                    >
                        Kelola Pengalaman
                    </Link>
                    <i className="ri-arrow-right-s-line text-slate-300 dark:text-slate-600" aria-hidden="true" />
                    <span className="text-slate-400">
                        {isEdit ? experience.role : 'Tambah Pengalaman Baru'}
                    </span>
                </nav>

                <form onSubmit={submit}>
                    <div className="grid lg:grid-cols-12 gap-6 items-start">
                        {/* Kolom Kiri (8 cols) */}
                        <div className="lg:col-span-8 space-y-6">
                            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs p-6 space-y-4">
                                <div className="border-b border-slate-100 dark:border-white/10 pb-3">
                                    <h3 className="font-poppins font-bold text-slate-800 dark:text-white text-sm flex items-center gap-2">
                                        <i className="ri-briefcase-line text-accent" />
                                        Informasi Posisi &amp; Perusahaan
                                    </h3>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <Field label="Posisi / Jabatan (English)" required error={errors.role}>
                                        <input
                                            type="text"
                                            value={form.role}
                                            onChange={(e) => setForm({ ...form, role: e.target.value })}
                                            className={inputClass}
                                            placeholder="Contoh: Web Developer"
                                            autoFocus
                                            required
                                        />
                                    </Field>
                                    <Field label="Posisi / Jabatan (Indonesia)" error={errors.role_idn}>
                                        <input
                                            type="text"
                                            value={form.role_idn}
                                            onChange={(e) => setForm({ ...form, role_idn: e.target.value })}
                                            className={inputClass}
                                            placeholder="Contoh: Pengembang Web"
                                        />
                                    </Field>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div className="sm:col-span-2">
                                        <Field label="Perusahaan / Organisasi" required error={errors.company}>
                                            <input
                                                type="text"
                                                value={form.company}
                                                onChange={(e) => setForm({ ...form, company: e.target.value })}
                                                className={inputClass}
                                                placeholder="Contoh: PT Maju Jaya / BEM FASILKOM UNEJ"
                                                required
                                            />
                                        </Field>
                                    </div>
                                    <Field label="Periode" error={errors.duration}>
                                        <input
                                            type="text"
                                            value={form.duration}
                                            onChange={(e) => setForm({ ...form, duration: e.target.value })}
                                            className={inputClass}
                                            placeholder="Contoh: Jan 2022 - Jan 2023"
                                        />
                                    </Field>
                                    <Field label="Lokasi" error={errors.location}>
                                        <input
                                            type="text"
                                            value={form.location}
                                            onChange={(e) => setForm({ ...form, location: e.target.value })}
                                            className={inputClass}
                                            placeholder="Contoh: Banyuwangi / Remote"
                                        />
                                    </Field>
                                </div>
                            </div>

                            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs overflow-hidden">
                                <div className="px-6 py-4 border-b border-slate-100 dark:border-white/10 bg-slate-50/50 dark:bg-white/5 flex flex-wrap items-center justify-between gap-3">
                                    <h3 className="font-poppins font-bold text-slate-800 dark:text-white text-sm flex items-center gap-2">
                                        <i className="ri-stack-line text-accent" />
                                        Bagian Isi Konten Pengalaman (Mode Blok)
                                    </h3>

                                    <div className="inline-flex items-center p-0.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-xs font-semibold">
                                        <button
                                            type="button"
                                            onClick={() => setLangTab('en')}
                                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                                                langTab === 'en'
                                                    ? 'bg-white dark:bg-[#162032] text-accent shadow-2xs font-bold'
                                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                                            }`}
                                        >
                                            <span
                                                className={`w-2 h-2 rounded-full ${
                                                    langTab === 'en' ? 'bg-accent' : 'bg-slate-300 dark:bg-slate-600'
                                                }`}
                                            />
                                            <span>English</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setLangTab('id')}
                                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                                                langTab === 'id'
                                                    ? 'bg-white dark:bg-[#162032] text-accent shadow-2xs font-bold'
                                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                                            }`}
                                        >
                                            <span
                                                className={`w-2 h-2 rounded-full ${
                                                    langTab === 'id' ? 'bg-accent' : 'bg-slate-300 dark:bg-slate-600'
                                                }`}
                                            />
                                            <span>Indonesia</span>
                                        </button>
                                    </div>
                                </div>

                                <div className="p-6">
                                    <ContentBlocksEditor
                                        blocks={blocks}
                                        onChange={setBlocks}
                                        uploadUrl="/admin/experiences/upload-image"
                                        bilingual={true}
                                        langTab={langTab}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Kolom Kanan (4 cols) */}
                        <div className="lg:col-span-4 space-y-6">
                            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs p-5 space-y-4">
                                <ImageInput
                                    label="Logo Perusahaan / Organisasi"
                                    currentUrl={experience?.gambar_url}
                                    urlValue={form.gambar_url}
                                    onFileChange={(file) => setForm({ ...form, gambar: file })}
                                    onUrlChange={(url) => setForm({ ...form, gambar_url: url })}
                                    error={errors.gambar || errors.gambar_url}
                                    aspectRatio={1}
                                />
                            </div>

                            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs p-5 space-y-4">
                                <Field label="Skills (satu per baris)" error={errors.skills}>
                                    <textarea
                                        rows={4}
                                        value={form.skills}
                                        onChange={(e) => setForm({ ...form, skills: e.target.value })}
                                        className={inputClass}
                                        placeholder="Laravel&#10;React&#10;Tailwind CSS"
                                    />
                                </Field>

                                <Field label="Urutan Tampil" error={errors.sort_order}>
                                    <input
                                        type="number"
                                        min={0}
                                        value={form.sort_order}
                                        onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                                        className={inputClass}
                                    />
                                </Field>
                            </div>

                            <div className="space-y-2.5">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className={`${btnPrimaryClass} w-full py-3`}
                                >
                                    <i className="ri-save-line text-base" />
                                    <span>{processing ? 'Menyimpan...' : 'Simpan Pengalaman'}</span>
                                </button>
                                <Link
                                    href="/admin/experiences"
                                    className="block px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-white/5 transition-all text-center"
                                >
                                    Batal
                                </Link>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
