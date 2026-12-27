import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { btnPrimaryClass } from '../../../Components/Admin/AdminUI';
import ContentBlocksEditor from '../../../Components/Admin/ContentBlocksEditor';

export default function EditSubbab({
    course,
    subbabBlocks = [],
    blockIndex = 0,
    subbabs = [],
    subbabTitle = '',
    originalSubbabTitle = '',
    originalSubbabPosition = 0,
    prevSubbab = null,
    nextSubbab = null,
}) {
    const courseKey = course.slug || course.id;
    const initialBlocks =
        subbabBlocks.length > 0
            ? subbabBlocks
            : [{ type: 'subbab', judul: subbabTitle || 'Subbab' }];

    const [blocks, setBlocks] = useState(initialBlocks);
    const [processing, setProcessing] = useState(false);

    const currentTitle = blocks[0]?.judul || subbabTitle || 'Subbab';

    const submit = (e) => {
        e.preventDefault();
        setProcessing(true);

        router.put(
            `/admin/courses/${courseKey}/subbab/${blockIndex}`,
            {
                konten: JSON.stringify(blocks),
                original_subbab_title: originalSubbabTitle,
                original_subbab_position: originalSubbabPosition,
                updated_at: course.updated_at || '',
            },
            {
                onFinish: () => setProcessing(false),
            }
        );
    };

    return (
        <AdminLayout title="Edit Subbab" pageTitle="Edit Subbab" activeMenu="courses">
            <div className="w-full space-y-6">
                {/* Breadcrumb */}
                <nav className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs" aria-label="Breadcrumb">
                    <Link
                        href="/admin/courses"
                        className="font-semibold text-slate-500 dark:text-slate-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
                    >
                        Materi
                    </Link>
                    <i className="ri-arrow-right-s-line text-slate-300 dark:text-slate-600" aria-hidden="true" />
                    <Link
                        href={`/admin/courses/${courseKey}`}
                        className="font-semibold text-slate-500 dark:text-slate-400 hover:text-orange-500 dark:hover:text-orange-400 transition-colors truncate max-w-[14rem]"
                    >
                        {course.nama}
                    </Link>
                    <i className="ri-arrow-right-s-line text-slate-300 dark:text-slate-600" aria-hidden="true" />
                    <span className="font-semibold text-slate-700 dark:text-white truncate max-w-[14rem]">
                        {currentTitle}
                    </span>
                </nav>

                {/* Subbab Switcher Bar */}
                <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                            <span className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                Subbab
                            </span>
                            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                                {subbabs.map((sb, si) => (
                                    <Link
                                        key={sb.block_index}
                                        href={`/admin/courses/${courseKey}/subbab/${sb.block_index}/edit`}
                                        title={sb.judul || `Subbab ${si + 1}`}
                                        className={`focus-ring shrink-0 w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center transition-colors ${
                                            sb.block_index === blockIndex
                                                ? 'bg-orange-500 text-white shadow-sm'
                                                : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-orange-500/10 hover:text-orange-500 dark:hover:text-orange-400'
                                        }`}
                                    >
                                        {si + 1}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            {prevSubbab && (
                                <Link
                                    href={`/admin/courses/${courseKey}/subbab/${prevSubbab.block_index}/edit`}
                                    className="focus-ring inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 hover:border-orange-500/40 hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
                                >
                                    <i className="ri-arrow-left-line" aria-hidden="true" />
                                    <span className="hidden sm:inline max-w-[10rem] truncate">
                                        {prevSubbab.judul || 'Sebelumnya'}
                                    </span>
                                    <span className="sm:hidden">Sebelumnya</span>
                                </Link>
                            )}
                            {nextSubbab && (
                                <Link
                                    href={`/admin/courses/${courseKey}/subbab/${nextSubbab.block_index}/edit`}
                                    className="focus-ring inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 hover:border-orange-500/40 hover:text-orange-500 dark:hover:text-orange-400 transition-colors"
                                >
                                    <span className="hidden sm:inline max-w-[10rem] truncate">
                                        {nextSubbab.judul || 'Berikutnya'}
                                    </span>
                                    <span className="sm:hidden">Berikutnya</span>
                                    <i className="ri-arrow-right-line" aria-hidden="true" />
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
                <form onSubmit={submit}>
                    <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 dark:border-white/10 bg-slate-50/50 dark:bg-white/5">
                            <h3 className="font-poppins font-bold text-slate-800 dark:text-white text-sm flex items-center gap-2">
                                <i className="ri-stack-line text-orange-500" />
                                Isi Subbab : {currentTitle}
                            </h3>
                        </div>

                        <div className="p-6 sm:p-8">
                            <ContentBlocksEditor
                                blocks={blocks}
                                onChange={setBlocks}
                                uploadUrl="/admin/courses/upload-image"
                                bilingual={false}
                                allowSubheadings={true}
                                lockedFirstSubbab={true}
                            />
                        </div>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-3 pt-6 border-t border-slate-200/80 dark:border-white/10 pb-6">
                        <button type="submit" disabled={processing} className={btnPrimaryClass}>
                            <i className="ri-save-line" />
                            <span>{processing ? 'Menyimpan...' : 'Simpan Subbab'}</span>
                        </button>
                        <Link
                            href={`/admin/courses/${courseKey}`}
                            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#162032] text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                        >
                            Kembali ke Daftar Subbab
                        </Link>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
