import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { DeleteModal, btnPrimaryClass } from '../../../Components/Admin/AdminUI';

export default function UsersIndex({ users = [] }) {
    const { auth } = usePage().props;
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const handleDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/admin/users/${deleteTarget.id}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const formatDate = (iso) => {
        if (!iso) return '-';
        try {
            return new Date(iso).toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
        } catch {
            return iso;
        }
    };

    return (
        <AdminLayout title="Kelola User" pageTitle="Kelola User" activeMenu="users">
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-[#162032] p-5 rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs">
                    <div>
                        <h2 className="text-lg font-extrabold text-slate-800 dark:text-white font-poppins">
                            Daftar Pengguna
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Kelola hak akses administrator dan pengelola materi
                        </p>
                    </div>
                    <Link href="/admin/users/create" className={btnPrimaryClass}>
                        <i className="ri-user-add-line" />
                        <span>Tambah User</span>
                    </Link>
                </div>

                <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-white/10">
                                    <th className="px-6 py-4 w-12">No</th>
                                    <th className="px-6 py-4">Pengguna</th>
                                    <th className="px-6 py-4">Email</th>
                                    <th className="px-6 py-4">Role</th>
                                    <th className="px-6 py-4">Dibuat</th>
                                    <th className="px-6 py-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-white/5 font-medium">
                                {users.length > 0 ? (
                                    users.map((u, index) => (
                                        <tr
                                            key={u.id}
                                            className="hover:bg-slate-50/80 dark:hover:bg-white/5 transition-colors"
                                        >
                                            <td className="px-6 py-4 text-xs font-bold text-slate-400 dark:text-slate-500">
                                                {index + 1}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold text-xs">
                                                        {(u.name || 'U').charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-slate-800 dark:text-white">
                                                            {u.name}
                                                        </div>
                                                        {auth?.user?.id === u.id && (
                                                            <span className="inline-block text-[10px] text-orange-500 dark:text-orange-400 font-semibold">
                                                                (Akun Anda)
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-xs font-mono text-slate-600 dark:text-slate-300">
                                                {u.email}
                                            </td>
                                            <td className="px-6 py-4">
                                                {u.role === 'admin' ? (
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                                                        <i className="ri-shield-star-line text-xs" /> Administrator
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30">
                                                        <i className="ri-book-open-line text-xs" /> Akses Materi Hanya
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-xs text-slate-400 dark:text-slate-500">
                                                {formatDate(u.created_at)}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Link
                                                        href={`/admin/users/${u.id}/edit`}
                                                        className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-orange-500 dark:hover:text-orange-400 hover:bg-orange-500/10 dark:hover:bg-white/5 transition-colors"
                                                        title="Edit User"
                                                    >
                                                        <i className="ri-pencil-line" />
                                                    </Link>
                                                    {auth?.user?.id !== u.id && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setDeleteTarget(u)}
                                                            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                                                            title="Hapus User"
                                                        >
                                                            <i className="ri-delete-bin-line" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-slate-400 dark:text-slate-500">
                                            <i className="ri-user-unfollow-line text-3xl block mb-2 text-slate-300 dark:text-slate-600" />
                                            <span>Belum ada pengguna terdaftar.</span>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <DeleteModal
                open={Boolean(deleteTarget)}
                title="Hapus User?"
                message={`Apakah Anda yakin ingin menghapus user ${deleteTarget?.name}?`}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
                processing={deleting}
            />
        </AdminLayout>
    );
}
