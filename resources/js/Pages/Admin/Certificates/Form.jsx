import React from 'react';
import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Field, PageTitle, btnPrimaryClass, btnSecondaryClass, inputClass } from '../../../Components/Admin/AdminUI';
import ImageInput from '../../../Components/Admin/ImageInput';

export default function CertificatesForm({ certificate = null }) {
    const isEdit = Boolean(certificate);
    const { data, setData, post, processing, errors } = useForm({
        _method: isEdit ? 'PUT' : 'POST',
        nama: certificate?.nama || '',
        nama_idn: certificate?.nama_idn || '',
        penerbit: certificate?.penerbit || '',
        tanggal: certificate?.tanggal || '',
        desk: certificate?.desk || '',
        desk_idn: certificate?.desk_idn || '',
        link: certificate?.link || '',
        sort_order: certificate?.sort_order ?? 0,
        gambar: null,
        gambar_url: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(isEdit ? `/admin/certificates/${certificate.id}` : '/admin/certificates', {
            forceFormData: true,
        });
    };

    return (
        <AdminLayout
            title={isEdit ? 'Edit Sertifikat' : 'Tambah Sertifikat'}
            pageTitle={isEdit ? 'Edit Sertifikat' : 'Tambah Sertifikat'}
            activeMenu="certificates"
        >
            <PageTitle />

            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm p-6 w-full">
                <form onSubmit={submit} className="grid sm:grid-cols-2 gap-5">
                    <div className="sm:col-span-2">
                        <Field label="Nama Sertifikat" required error={errors.nama}>
                            <input
                                type="text"
                                value={data.nama}
                                onChange={(e) => setData('nama', e.target.value)}
                                className={inputClass}
                                placeholder="Contoh: Junior Web Developer Certification"
                                autoFocus
                                required
                            />
                        </Field>
                    </div>

                    <div>
                        <Field label="Penerbit" error={errors.penerbit}>
                            <input
                                type="text"
                                value={data.penerbit}
                                onChange={(e) => setData('penerbit', e.target.value)}
                                className={inputClass}
                                placeholder="Contoh: Dicoding, HackerRank"
                            />
                        </Field>
                    </div>

                    <div>
                        <Field label="Tanggal" error={errors.tanggal}>
                            <input
                                type="text"
                                value={data.tanggal}
                                onChange={(e) => setData('tanggal', e.target.value)}
                                className={inputClass}
                                placeholder="Contoh: December 24, 2025"
                            />
                        </Field>
                    </div>

                    <div className="sm:col-span-2">
                        <Field
                            label="Link Platform"
                            error={errors.link}
                            hint="Link menuju halaman/platform sertifikat, mis. halaman kursus Dicoding atau badge HackerRank (opsional)."
                        >
                            <input
                                type="url"
                                value={data.link}
                                onChange={(e) => setData('link', e.target.value)}
                                className={inputClass}
                                placeholder="https://..."
                            />
                        </Field>
                    </div>

                    <div className="sm:col-span-2">
                        <Field
                            label="Deskripsi (English)"
                            error={errors.desk}
                            hint="Deskripsi detail yang tampil di modal sertifikat."
                        >
                            <textarea
                                rows={3}
                                value={data.desk}
                                onChange={(e) => setData('desk', e.target.value)}
                                className={inputClass}
                            />
                        </Field>
                    </div>

                    <div className="sm:col-span-2 pt-4 border-t border-dashed border-slate-200 dark:border-white/10">
                        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                            <i className="ri-translate-2 text-accent" />
                            Versi Bahasa Indonesia (opsional)
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                            Kosongkan jika belum tersedia — pengunjung akan melihat versi Inggris.
                        </p>
                    </div>

                    <div className="sm:col-span-2">
                        <Field label="Nama Sertifikat (Indonesia)" error={errors.nama_idn}>
                            <input
                                type="text"
                                value={data.nama_idn}
                                onChange={(e) => setData('nama_idn', e.target.value)}
                                className={inputClass}
                                placeholder="Contoh: Sertifikasi Junior Web Developer"
                            />
                        </Field>
                    </div>

                    <div className="sm:col-span-2">
                        <Field label="Deskripsi (Indonesia)" error={errors.desk_idn}>
                            <textarea
                                rows={3}
                                value={data.desk_idn}
                                onChange={(e) => setData('desk_idn', e.target.value)}
                                className={inputClass}
                                placeholder="Deskripsi dalam bahasa Indonesia"
                            />
                        </Field>
                    </div>

                    <div className="sm:col-span-2">
                        <ImageInput
                            label="Gambar Sertifikat"
                            currentUrl={certificate?.gambar_url}
                            urlValue={data.gambar_url}
                            onFileChange={(file) => setData('gambar', file)}
                            onUrlChange={(url) => setData('gambar_url', url)}
                            error={errors.gambar || errors.gambar_url}
                        />
                    </div>

                    <div className="sm:col-span-2 flex items-center gap-3 pt-2 border-t border-slate-100 dark:border-white/10">
                        <button type="submit" disabled={processing} className={btnPrimaryClass}>
                            <i className="ri-save-line" />
                            <span>{processing ? 'Menyimpan...' : 'Simpan'}</span>
                        </button>
                        <Link href="/admin/certificates" className={btnSecondaryClass}>
                            Batal
                        </Link>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
