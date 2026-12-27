import React, { useEffect, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { DeleteModal, PageTitle, btnPrimaryClass } from '../../../Components/Admin/AdminUI';
import useDragReorder from '../../../Hooks/useDragReorder';

export default function ExperiencesIndex({ experiences = [] }) {
    const { items, setItems, onDragStart, onDragOver, onDragEnd } = useDragReorder(
        experiences,
        '/admin/experiences/reorder'
    );
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        setItems(experiences);
    }, [experiences]);

    const handleDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/admin/experiences/${deleteTarget.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AdminLayout title="Pengalaman" pageTitle="Kelola Pengalaman" activeMenu="experiences">
            <PageTitle
                action={
                    <Link href="/admin/experiences/create" className={btnPrimaryClass}>
                        <i className="ri-add-line text-base" />
                        <span>Tambah Pengalaman</span>
                    </Link>
                }
            />

            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-white/10">
                                <th className="px-4 py-3.5 w-12">No</th>
                                <th className="px-4 py-3.5">Posisi & Perusahaan</th>
                                <th className="px-4 py-3.5 hidden sm:table-cell">Durasi</th>
                                <th className="px-4 py-3.5 hidden md:table-cell">Lokasi</th>
                                <th className="px-4 py-3.5 w-14"><span className="sr-only">Urutkan</span></th>
                                <th className="px-4 py-3.5 text-right w-28">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {items.length > 0 ? (
                                items.map((exp, i) => (
                                    <tr
                                        key={exp.id}
                                        draggable
                                        onDragStart={() => onDragStart(exp.id)}
                                        onDragOver={(e) => onDragOver(e, exp.id)}
                                        onDragEnd={onDragEnd}
                                        className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                                    >
                                        <td className="px-4 py-3 text-slate-500">{i + 1}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                {exp.gambar_url && (
                                                    <img
                                                        src={exp.gambar_url}
                                                        alt={exp.company}
                                                        className="w-9 h-9 rounded-lg object-contain bg-slate-50 dark:bg-white/5 p-1 shrink-0"
                                                    />
                                                )}
                                                <div className="min-w-0">
                                                    <span className="font-semibold text-slate-800 dark:text-white block">
                                                        {exp.role}
                                                    </span>
                                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                                        {exp.company}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 hidden sm:table-cell text-slate-500 dark:text-slate-400">
                                            {exp.duration || '-'}
                                        </td>
                                        <td className="px-4 py-3 hidden md:table-cell text-slate-500 dark:text-slate-400">
                                            {exp.location || '-'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className="inline-flex w-8 h-8 items-center justify-center rounded-lg text-slate-300 hover:text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 cursor-grab active:cursor-grabbing transition-colors"
                                                title="Geser untuk mengurutkan"
                                            >
                                                <i className="ri-drag-move-2-line" />
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <Link
                                                    href={`/admin/experiences/${exp.id}/edit`}
                                                    className="p-2 rounded-lg text-slate-500 hover:text-accent hover:bg-accent/10 transition-colors"
                                                    title="Edit"
                                                >
                                                    <i className="ri-pencil-line" />
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(exp)}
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
                                    <td colSpan={6} className="px-4 py-12 text-center text-slate-400">
                                        Belum ada pengalaman.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <DeleteModal
                open={Boolean(deleteTarget)}
                title="Hapus Pengalaman?"
                message={`Pengalaman "${deleteTarget?.role} - ${deleteTarget?.company}" akan dihapus permanen.`}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
                processing={deleting}
            />
        </AdminLayout>
    );
}
