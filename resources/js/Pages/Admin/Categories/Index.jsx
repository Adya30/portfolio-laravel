import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { DeleteModal, PageTitle, btnPrimaryClass } from '../../../Components/Admin/AdminUI';

export default function CategoriesIndex({ categories = [] }) {
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const handleDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/admin/categories/${deleteTarget.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AdminLayout title="Kategori" pageTitle="Kategori" activeMenu="categories">
            <PageTitle
                action={
                    <Link href="/admin/categories/create" className={btnPrimaryClass}>
                        <i className="ri-add-line text-base" />
                        <span>Tambah Kategori</span>
                    </Link>
                }
            />

            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-white/10">
                                <th className="px-4 py-3.5 w-12">No</th>
                                <th className="px-4 py-3.5">Nama Kategori</th>
                                <th className="px-4 py-3.5 w-32">Jumlah Project</th>
                                <th className="px-4 py-3.5 text-right w-28">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {categories.length > 0 ? (
                                categories.map((cat, i) => (
                                    <tr key={cat.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                                        <td className="px-4 py-3 text-slate-500">{i + 1}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <span className="w-9 h-9 rounded-lg bg-accent/10 text-accent flex items-center justify-center shrink-0">
                                                    <i className="ri-price-tag-3-line" />
                                                </span>
                                                <span className="font-semibold text-slate-800 dark:text-white">
                                                    {cat.nama}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-slate-500 dark:text-slate-400">
                                            {cat.projects_count ?? 0}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <Link
                                                    href={`/admin/categories/${cat.id}/edit`}
                                                    className="p-2 rounded-lg text-slate-500 hover:text-accent hover:bg-accent/10 transition-colors"
                                                    title="Edit"
                                                >
                                                    <i className="ri-pencil-line" />
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(cat)}
                                                    className="p-2 rounded-lg text-slate-500 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                                                    title="Hapus"
                                                >
                                                    <i className="ri-delete-bin-line" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="px-4 py-12 text-center text-slate-400">
                                        <i className="ri-price-tag-3-line text-3xl block mb-2" />
                                        Belum ada kategori. Klik "Tambah Kategori" untuk menambahkan.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <DeleteModal
                open={Boolean(deleteTarget)}
                title="Hapus Kategori?"
                message={`Yakin ingin menghapus "${deleteTarget?.nama}"? Project di dalamnya akan menjadi tanpa kategori.`}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
                processing={deleting}
            />
        </AdminLayout>
    );
}
