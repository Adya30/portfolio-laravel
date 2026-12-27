import React, { useEffect, useState } from 'react';
import { Link, router, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { DeleteModal } from '../../../Components/Admin/AdminUI';

export default function CoursesShow({ course, subbabs = [] }) {
    const courseKey = course.slug || course.id;
    const { csrfToken } = usePage().props;
    const [items, setItems] = useState(subbabs);
    const [dragIdx, setDragIdx] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        setItems(subbabs);
    }, [subbabs]);

    const { post, processing } = useForm({
        updated_at: course.updated_at || '',
    });

    const addSubbab = (e) => {
        e.preventDefault();
        post(`/admin/courses/${courseKey}/subbab`);
    };

    const onDragOver = (e, targetIdx) => {
        e.preventDefault();
        if (dragIdx === null || dragIdx === targetIdx) return;
        setItems((prev) => {
            const copy = [...prev];
            const [moved] = copy.splice(dragIdx, 1);
            copy.splice(targetIdx, 0, moved);
            setDragIdx(targetIdx);
            return copy;
        });
    };

    const onDragEnd = async () => {
        setDragIdx(null);
        try {
            await fetch(`/admin/courses/${courseKey}/subbab/reorder`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken || document.querySelector('meta[name="csrf-token"]')?.content || '',
                    Accept: 'application/json',
                },
                body: JSON.stringify({ ids: items.map((s) => s.block_index) }),
            });
            router.reload({ only: ['subbabs'] });
        } catch {
            // ignore
        }
    };

    const handleDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/admin/courses/${courseKey}/subbab/${deleteTarget.block_index}`, {
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <AdminLayout title={`Subbab: ${course.nama}`} pageTitle="Subbab Materi" activeMenu="courses">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                <div className="min-w-0">
                    <Link
                        href="/admin/courses"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-accent transition-colors mb-1"
                    >
                        <i className="ri-arrow-left-line" />
                        Kembali ke Index Materi
                    </Link>
                    <h2 className="font-poppins text-xl sm:text-2xl font-bold text-slate-800 dark:text-white truncate">
                        {course.nama}
                    </h2>
                    {course.desk && (
                        <p className="text-xs text-slate-400 mt-0.5 line-clamp-1 max-w-lg">{course.desk}</p>
                    )}
                </div>
                <form onSubmit={addSubbab}>
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-blue-600 hover:-translate-y-0.5 transition-all shadow-sm cursor-pointer disabled:opacity-60"
                    >
                        <i className="ri-add-line" />
                        Tambah Subbab
                    </button>
                </form>
            </div>

            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200 dark:border-white/10 shadow-sm overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3 bg-slate-50/80 dark:bg-white/[0.02]">
                    <div>
                        <h3 className="font-poppins font-bold text-slate-800 dark:text-white text-sm flex items-center gap-2">
                            <i className="ri-bookmark-line text-accent" />
                            Daftar Subbab
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-accent/10 text-accent">
                                {items.length}
                            </span>
                        </h3>
                    </div>
                    {items.length > 1 && (
                        <p className="text-[11px] text-slate-400 hidden sm:block">
                            Tahan & geser <i className="ri-drag-move-2-line" /> untuk mengurutkan.
                        </p>
                    )}
                </div>

                {items.length === 0 ? (
                    <div className="py-14 text-center text-slate-400">
                        <i className="ri-bookmark-line text-4xl block mb-3 text-slate-300 dark:text-slate-600" />
                        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                            Belum ada subbab pada materi ini.
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                            Klik tombol <strong>"Tambah Subbab"</strong> untuk membuat subbab baru.
                        </p>
                        <button
                            type="button"
                            onClick={addSubbab}
                            disabled={processing}
                            className="inline-flex items-center gap-2 mt-4 px-4 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-blue-600 transition-colors cursor-pointer"
                        >
                            <i className="ri-add-line" />
                            Tambah Subbab
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm border-collapse">
                            <thead>
                                <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-400 bg-slate-50/80 dark:bg-white/[0.02]">
                                    <th className="px-4 py-3 w-12 text-center border-b-2 border-slate-200 dark:border-white/10">
                                        No
                                    </th>
                                    <th className="px-4 py-3 border-b-2 border-slate-200 dark:border-white/10">
                                        Subbab
                                    </th>
                                    <th className="px-4 py-3 w-14 text-center border-b-2 border-slate-200 dark:border-white/10">
                                        <span className="sr-only">Urutkan</span>
                                    </th>
                                    <th className="px-4 py-3 text-right w-44 border-b-2 border-slate-200 dark:border-white/10">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/60 dark:divide-white/5">
                                {items.map((subbab, i) => (
                                    <tr
                                        key={`${subbab.block_index}-${subbab.judul}`}
                                        draggable
                                        onDragStart={() => setDragIdx(i)}
                                        onDragOver={(e) => onDragOver(e, i)}
                                        onDragEnd={onDragEnd}
                                        className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors border-b border-slate-100 dark:border-white/5"
                                    >
                                        <td className="px-4 py-3 text-center font-bold text-slate-400 text-xs border-r border-slate-100/80 dark:border-white/5">
                                            {i + 1}
                                        </td>
                                        <td className="px-4 py-3 border-r border-slate-100/80 dark:border-white/5">
                                            <div className="flex items-center gap-3">
                                                <span className="w-8 h-8 rounded-xl bg-accent/10 text-accent font-bold text-xs flex items-center justify-center shrink-0 border border-accent/20">
                                                    {i + 1}
                                                </span>
                                                <Link
                                                    href={`/admin/courses/${courseKey}/subbab/${subbab.block_index}/edit`}
                                                    className="font-poppins font-bold text-slate-800 dark:text-white hover:text-accent transition-colors block leading-snug text-sm"
                                                >
                                                    {subbab.judul || `Subbab ${i + 1}`}
                                                </Link>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-center border-r border-slate-100/80 dark:border-white/5">
                                            <span
                                                className="inline-flex w-8 h-8 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-white/10 cursor-grab active:cursor-grabbing transition-colors"
                                                title="Tahan & geser untuk mengurutkan"
                                            >
                                                <i className="ri-drag-move-2-line text-base" />
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <Link
                                                    href={`/admin/courses/${courseKey}/subbab/${subbab.block_index}/edit`}
                                                    title="Edit judul & isi subbab ini"
                                                    className="focus-ring inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:border-accent/40 hover:text-accent hover:bg-accent/5 transition-colors"
                                                >
                                                    <i className="ri-pencil-line text-base" />
                                                    <span className="hidden xl:inline">Info</span>
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(subbab)}
                                                    className="p-2 rounded-lg text-slate-500 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                                                    title="Hapus"
                                                >
                                                    <i className="ri-delete-bin-line" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <DeleteModal
                open={Boolean(deleteTarget)}
                title="Hapus Subbab?"
                message={`Subbab "${deleteTarget?.judul || 'Subbab'}" beserta seluruh blok kontennya akan dihapus.`}
                onCancel={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
                processing={deleting}
            />
        </AdminLayout>
    );
}
