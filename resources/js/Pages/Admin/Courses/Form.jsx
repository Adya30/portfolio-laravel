import React from 'react';
import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Field, btnPrimaryClass, btnSecondaryClass, inputClass } from '../../../Components/Admin/AdminUI';
import ImageInput from '../../../Components/Admin/ImageInput';

export default function CoursesForm({ course = null }) {
    const isEdit = Boolean(course);
    const { data, setData, post, processing, errors } = useForm({
        _method: isEdit ? 'PUT' : 'POST',
        nama: course?.nama || '',
        nama_idn: course?.nama_idn || '',
        desk: course?.desk || '',
        desk_idn: course?.desk_idn || '',
        sort_order: course?.sort_order ?? 0,
        updated_at: course?.updated_at || '',
        gambar: null,
        gambar_url: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(isEdit ? `/admin/courses/${course.slug || course.id}` : '/admin/courses', {
            forceFormData: true,
        });
    };

    return (
        <AdminLayout
            title={isEdit ? 'Edit Materi' : 'Tambah Materi'}
            pageTitle={isEdit ? 'Edit Materi' : 'Tambah Materi'}
            activeMenu="courses"
        >
            <form onSubmit={submit}>
                <div className="w-full space-y-6">
                    {!isEdit && (
                        <div className="flex items-start gap-3 rounded-2xl border border-accent/20 bg-accent/5 px-4 py-3.5">
                            <i className="ri-information-line text-accent text-lg leading-none mt-0.5" />
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                <span className="font-bold text-slate-700 dark:text-white">Langkah 1 dari 2.</span> Isi
                                informasi dasar materi di bawah ini. Setelah disimpan, Anda akan diarahkan ke halaman{' '}
                                <span className="font-semibold text-slate-700 dark:text-white">Subbab</span> untuk
                                menambahkan isi materi (paragraf, kode, gambar, tabel).
                            </p>
                        </div>
                    )}

                    <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 dark:border-white/10 bg-slate-50/50 dark:bg-white/5">
                            <h3 className="font-poppins font-bold text-slate-800 dark:text-white text-sm flex items-center gap-2">
                                <i className="ri-file-text-line text-accent" />
                                Informasi Utama Materi
                            </h3>
                            <p className="text-xs text-slate-400 mt-0.5">
                                Isi data dasar materi yang akan ditampilkan di halaman course.
                            </p>
                        </div>

                        <div className="p-6 space-y-5">
                            <div className="grid sm:grid-cols-2 gap-5">
                                <div className="sm:col-span-2">
                                    <Field label="Nama Materi" required error={errors.nama}>
                                        <input
                                            type="text"
                                            value={data.nama}
                                            onChange={(e) => setData('nama', e.target.value)}
                                            className={inputClass}
                                            placeholder="Contoh: Pengenalan Laravel"
                                            autoFocus
                                            required
                                        />
                                    </Field>
                                </div>

                                <div className="sm:col-span-2">
                                    <Field
                                        label="Deskripsi Singkat"
                                        error={errors.desk}
                                        hint="Tampil di halaman indeks dan detail materi sebagai gambaran umum."
                                    >
                                        <textarea
                                            rows={3}
                                            value={data.desk}
                                            onChange={(e) => setData('desk', e.target.value)}
                                            className={inputClass}
                                            placeholder="Ringkasan singkat tentang materi ini..."
                                        />
                                    </Field>
                                </div>

                                <div>
                                    <Field
                                        label="Urutan Tampil"
                                        error={errors.sort_order}
                                        hint="Posisi materi di halaman indeks (urut dari kecil)."
                                    >
                                        <input
                                            type="number"
                                            min={0}
                                            value={data.sort_order}
                                            onChange={(e) => setData('sort_order', e.target.value)}
                                            className={inputClass}
                                            placeholder="0"
                                        />
                                    </Field>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 dark:border-white/10 bg-slate-50/50 dark:bg-white/5">
                            <h3 className="font-poppins font-bold text-slate-800 dark:text-white text-sm flex items-center gap-2">
                                <i className="ri-image-line text-accent" />
                                Gambar Sampul Materi
                            </h3>
                            <p className="text-xs text-slate-400 mt-0.5">
                                Gambar yang ditampilkan di kartu materi pada halaman indeks.
                            </p>
                        </div>

                        <div className="p-6">
                            <ImageInput
                                label="Gambar Materi"
                                currentUrl={course?.gambar_url}
                                urlValue={data.gambar_url}
                                onFileChange={(file) => setData('gambar', file)}
                                onUrlChange={(url) => setData('gambar_url', url)}
                                error={errors.gambar || errors.gambar_url}
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pb-6">
                        <button type="submit" disabled={processing} className={btnPrimaryClass}>
                            <i className="ri-save-line" />
                            <span>
                                {processing
                                    ? 'Menyimpan...'
                                    : isEdit
                                      ? 'Simpan Perubahan'
                                      : 'Simpan & Lanjut ke Subbab'}
                            </span>
                        </button>
                        <Link
                            href={isEdit ? `/admin/courses/${course.slug || course.id}` : '/admin/courses'}
                            className={btnSecondaryClass}
                        >
                            Batal
                        </Link>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
