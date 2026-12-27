import React, { useEffect, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { DeleteModal, PageTitle, btnPrimaryClass } from '../../../Components/Admin/AdminUI';
import useDragReorder from '../../../Hooks/useDragReorder';

export default function ProjectsIndex({ projects = [] }) {
    const { items, setItems, onDragStart, onDragOver, onDragEnd } = useDragReorder(
        projects,
        '/admin/projects/reorder'
    );
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        setItems(projects);
    }, [projects]);

    const handleDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/admin/projects/${deleteTarget.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AdminLayout title="Kelola Project" pageTitle="Kelola Project" activeMenu="projects">
            <PageTitle
                action={
                    <Link href="/admin/projects/create" className={btnPrimaryClass}>
                        <i className="ri-add-line text-base" />
                        <span>Tambah Project</span>
                    </Link>
                }
            />

            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-white/10">
                                <th className="px-4 py-3.5 w-12">No</th>
                                <th className="px-4 py-3.5">Project</th>
                                <th className="px-4 py-3.5 hidden md:table-cell">Deskripsi</th>
                                <th className="px-4 py-3.5 hidden lg:table-cell">Kategori</th>
                                <th className="px-4 py-3.5 w-14"><span className="sr-only">Urutkan</span></th>
                                <th className="px-4 py-3.5 text-right w-28">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                            {items.length > 0 ? (
                                items.map((project, i) => (
                                    <tr
                                        key={project.id}
                                        draggable
                                        onDragStart={() => onDragStart(project.id)}
                                        onDragOver={(e) => onDragOver(e, project.id)}
                                        onDragEnd={onDragEnd}
                                        className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                                    >
                                        <td className="px-4 py-3 text-slate-500">{i + 1}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                {project.gambar_url ? (
                                                    <img
                                                        src={project.gambar_url}
                                                        alt={project.nama}
                                                        className="w-12 h-9 rounded-lg object-cover bg-slate-50 dark:bg-white/5 shrink-0"
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <div className="w-12 h-9 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center text-xs font-bold text-slate-400 shrink-0">
                                                        {project.nama?.charAt(0)}
                                                    </div>
                                                )}
                                                <span className="font-semibold text-slate-800 dark:text-white">
                                                    {project.nama}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 hidden md:table-cell text-slate-500 dark:text-slate-400 max-w-md">
                                            <span className="line-clamp-1">{project.desk}</span>
                                        </td>
                                        <td className="px-4 py-3 hidden lg:table-cell">
                                            {project.category ? (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium text-accent dark:text-[#60a5fa] bg-accent/10 border border-accent/15">
                                                    <i className="ri-price-tag-3-line" />
                                                    {project.category.nama}
                                                </span>
                                            ) : (
                                                <span className="text-slate-400">-</span>
                                            )}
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
                                                    href={`/admin/projects/${project.id}/edit`}
                                                    className="p-2 rounded-lg text-slate-500 hover:text-accent hover:bg-accent/10 transition-colors"
                                                    title="Edit"
                                                >
                                                    <i className="ri-pencil-line" />
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(project)}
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
                                        <i className="ri-inbox-line text-3xl block mb-2" />
                                        Belum ada project. Klik "Tambah Project" untuk menambahkan.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <DeleteModal
                open={Boolean(deleteTarget)}
                title="Hapus Project?"
                message={`Project "${deleteTarget?.nama}" akan dihapus permanen.`}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
                processing={deleting}
            />
        </AdminLayout>
    );
}
