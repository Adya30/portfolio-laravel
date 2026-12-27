import React from 'react';
import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Field, PageTitle, btnPrimaryClass, btnSecondaryClass, inputClass } from '../../../Components/Admin/AdminUI';
import ImageInput from '../../../Components/Admin/ImageInput';

export default function ToolsForm({ tool = null }) {
    const isEdit = Boolean(tool);
    const { data, setData, post, processing, errors } = useForm({
        _method: isEdit ? 'PUT' : 'POST',
        nama: tool?.nama || '',
        ket: tool?.ket || '',
        sort_order: tool?.sort_order ?? 0,
        gambar: null,
        gambar_url: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(isEdit ? `/admin/tools/${tool.id}` : '/admin/tools', {
            forceFormData: true,
        });
    };

    return (
        <AdminLayout
            title={isEdit ? 'Edit Tool' : 'Tambah Tool'}
            pageTitle={isEdit ? 'Edit Tool' : 'Tambah Tool'}
            activeMenu="tools"
        >
            <PageTitle
                title={isEdit ? 'Edit Tool' : 'Tambah Tool'}
                subtitle={isEdit ? `Edit data ${tool.nama}` : 'Isi data tool baru'}
            />

            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm p-6 w-full">
                <form onSubmit={submit} className="grid sm:grid-cols-2 gap-5">
                    <div className="sm:col-span-2">
                        <Field label="Nama Tool" required error={errors.nama}>
                            <input
                                type="text"
                                value={data.nama}
                                onChange={(e) => setData('nama', e.target.value)}
                                className={inputClass}
                                placeholder="Contoh: Laravel"
                                autoFocus
                                required
                            />
                        </Field>
                    </div>

                    <div className="sm:col-span-2">
                        <Field
                            label="Kategori"
                            error={errors.ket}
                            hint="Keterangan singkat yang tampil di bawah nama tool."
                        >
                            <input
                                type="text"
                                value={data.ket}
                                onChange={(e) => setData('ket', e.target.value)}
                                className={inputClass}
                                placeholder="Contoh: Framework, Language, Database"
                            />
                        </Field>
                    </div>

                    <div className="sm:col-span-2">
                        <ImageInput
                            label="Ikon Tool"
                            currentUrl={tool?.gambar_url}
                            urlValue={data.gambar_url}
                            onFileChange={(file) => setData('gambar', file)}
                            onUrlChange={(url) => setData('gambar_url', url)}
                            error={errors.gambar || errors.gambar_url}
                            aspectRatio={1}
                        />
                    </div>

                    <div className="sm:col-span-2 flex items-center gap-3 pt-2 border-t border-slate-100 dark:border-white/10">
                        <button type="submit" disabled={processing} className={btnPrimaryClass}>
                            <i className="ri-save-line" />
                            <span>{processing ? 'Menyimpan...' : 'Simpan'}</span>
                        </button>
                        <Link href="/admin/tools" className={btnSecondaryClass}>
                            Batal
                        </Link>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
