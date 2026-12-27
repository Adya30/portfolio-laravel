import React, { useEffect, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { DeleteModal, PageTitle, btnPrimaryClass } from '../../../Components/Admin/AdminUI';
import useDragReorder from '../../../Hooks/useDragReorder';

export default function CertificatesIndex({ certificates = [] }) {
    const { items, setItems, onDragStart, onDragOver, onDragEnd } = useDragReorder(
        certificates,
        '/admin/certificates/reorder'
    );
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        setItems(certificates);
    }, [certificates]);

    const handleDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/admin/certificates/${deleteTarget.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AdminLayout title="Certificate" pageTitle="Certificate" activeMenu="certificates">
            <PageTitle
                action={
                    <Link href="/admin/certificates/create" className={btnPrimaryClass}>
                        <i className="ri-add-line text-base" />
                        <span>Tambah Sertifikat</span>
                    </Link>
                }
            />

            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-white/10">
                                <th className="px-4 py-3.5 w-12">No</th>
                                <th className="px-4 py-3.5">Sertifikat</th>
                                <th className="px-4 py-3.5 hidden sm:table-cell">Penerbit</th>
                                <th className="px-4 py-3.5 hidden md:table-cell">Tanggal</th>
                                <th className="px-4 py-3.5 w-14"><span className="sr-only">Urutkan</span></th>
                                <th className="px-4 py-3.5 text-right w-28">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {items.length > 0 ? (
                                items.map((cert, i) => (
                                    <tr
                                        key={cert.id}
                                        draggable
                                        onDragStart={() => onDragStart(cert.id)}
                                        onDragOver={(e) => onDragOver(e, cert.id)}
                                        onDragEnd={onDragEnd}
                                        className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                                    >
                                        <td className="px-4 py-3 text-slate-500">{i + 1}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                {cert.gambar_url && (
                                                    <img
                                                        src={cert.gambar_url}
                                                        alt={cert.nama}
                                                        className="w-12 h-9 rounded-lg object-contain bg-slate-50 dark:bg-white/5 p-0.5 shrink-0"
                                                    />
                                                )}
                                                <span className="font-semibold text-slate-800 dark:text-white line-clamp-1">
                                                    {cert.nama}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 hidden sm:table-cell text-slate-500 dark:text-slate-400">
                                            {cert.penerbit || '-'}
                                        </td>
                                        <td className="px-4 py-3 hidden md:table-cell text-slate-500 dark:text-slate-400">
                                            {cert.tanggal || '-'}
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
                                                    href={`/admin/certificates/${cert.id}/edit`}
                                                    className="p-2 rounded-lg text-slate-500 hover:text-accent hover:bg-accent/10 transition-colors"
                                                    title="Edit"
                                                >
                                                    <i className="ri-pencil-line" />
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(cert)}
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
                                        Belum ada sertifikat.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <DeleteModal
                open={Boolean(deleteTarget)}
                title="Hapus Sertifikat?"
                message={`Sertifikat "${deleteTarget?.nama}" akan dihapus permanen.`}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
                processing={deleting}
            />
        </AdminLayout>
    );
}
