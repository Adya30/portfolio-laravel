import React from 'react';
import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Field, PageTitle, btnPrimaryClass, btnSecondaryClass, inputClass } from '../../../Components/Admin/AdminUI';

export default function CategoriesForm({ category = null }) {
    const isEdit = Boolean(category);
    const { data, setData, post, put, processing, errors } = useForm({
        nama: category?.nama || '',
    });

    const submit = (e) => {
        e.preventDefault();
        if (isEdit) {
            put(`/admin/categories/${category.id}`);
        } else {
            post('/admin/categories');
        }
    };

    return (
        <AdminLayout
            title={isEdit ? 'Edit Kategori' : 'Tambah Kategori'}
            pageTitle={isEdit ? 'Edit Kategori' : 'Tambah Kategori'}
            activeMenu="categories"
        >
            <PageTitle />

            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm p-6 w-full">
                <form onSubmit={submit} className="space-y-5">
                    <Field label="Nama Kategori" required error={errors.nama}>
                        <input
                            type="text"
                            value={data.nama}
                            onChange={(e) => setData('nama', e.target.value)}
                            className={inputClass}
                            placeholder="Contoh: Web Application, Frontend / UI Design, Blog"
                            autoFocus
                            required
                        />
                    </Field>

                    <div className="flex items-center gap-3 pt-2 border-t border-slate-100 dark:border-white/10">
                        <button type="submit" disabled={processing} className={btnPrimaryClass}>
                            <i className="ri-save-line" />
                            <span>{processing ? 'Menyimpan...' : 'Simpan'}</span>
                        </button>
                        <Link href="/admin/categories" className={btnSecondaryClass}>
                            Batal
                        </Link>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
