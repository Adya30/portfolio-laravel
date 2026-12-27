import React, { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import { Field, btnPrimaryClass, inputClass } from '../../../Components/Admin/AdminUI';
import ImageInput from '../../../Components/Admin/ImageInput';
import ContentBlocksEditor from '../../../Components/Admin/ContentBlocksEditor';

export default function ProjectsForm({ project = null, categories = [], tools = [], blocksValue = [] }) {
    const isEdit = Boolean(project);
    const [blocks, setBlocks] = useState(blocksValue);
    const [langTab, setLangTab] = useState('en');
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState({});

    const [form, setForm] = useState({
        nama: project?.nama || '',
        category_id: project?.category_id || '',
        desk: project?.desk || '',
        desk_idn: project?.desk_idn || '',
        link: project?.link || '',
        link_live: project?.link_live || '',
        tools: (project?.tools || []).map(String),
        sort_order: project?.sort_order ?? 0,
        gambar: null,
        gambar_url: '',
    });

    const toggleTool = (toolId) => {
        const idStr = String(toolId);
        setForm((prev) => ({
            ...prev,
            tools: prev.tools.includes(idStr) ? prev.tools.filter((t) => t !== idStr) : [...prev.tools, idStr],
        }));
    };

    const submit = (e) => {
        e.preventDefault();
        setProcessing(true);

        const kontenEn = blocks.map((b) => ({
            type: b.type,
            teks: b.teks || '',
            align: b.align || 'kiri',
            url: b.url || '',
            ukuran: b.ukuran || 'penuh',
            caption: b.caption || '',
            bahasa: b.bahasa || 'javascript',
            kode: b.kode || '',
            label: b.label || '',
            href: b.href || '',
            desc: b.desc || '',
        }));

        const kontenIdn = blocks.map((b) => ({
            type: b.type,
            teks: b.teks_idn || b.teks || '',
            align: b.align || 'kiri',
            url: b.url || '',
            ukuran: b.ukuran || 'penuh',
            caption: b.caption_idn || b.caption || '',
            bahasa: b.bahasa || 'javascript',
            kode: b.kode || '',
            label: b.label || '',
            href: b.href || '',
            desc: b.desc_idn || b.desc || '',
        }));

        const payload = {
            ...form,
            _method: isEdit ? 'PUT' : 'POST',
            konten: JSON.stringify(kontenEn),
            konten_idn: JSON.stringify(kontenIdn),
        };

        router.post(isEdit ? `/admin/projects/${project.id}` : '/admin/projects', payload, {
            forceFormData: true,
            onError: (errs) => setErrors(errs),
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <AdminLayout
            title={isEdit ? 'Edit Project' : 'Tambah Project'}
            pageTitle={isEdit ? 'Edit Project' : 'Tambah Project'}
            activeMenu="projects"
        >
            <div className="w-full space-y-6">
                <nav className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs" aria-label="Breadcrumb">
                    <Link
                        href="/admin/projects"
                        className="font-semibold text-slate-500 dark:text-slate-400 hover:text-accent transition-colors"
                    >
                        Kelola Project
                    </Link>
                    <i className="ri-arrow-right-s-line text-slate-300 dark:text-slate-600" aria-hidden="true" />
                    <span className="text-slate-400">{isEdit ? project.nama : 'Tambah Project Baru'}</span>
                </nav>

                <form onSubmit={submit}>
                    <div className="grid lg:grid-cols-12 gap-6 items-start">
                        {/* Kolom Kiri (8 cols) */}
                        <div className="lg:col-span-8 space-y-6">
                            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs p-6 space-y-4">
                                <Field label="Nama Project" required error={errors.nama}>
                                    <input
                                        type="text"
                                        value={form.nama}
                                        onChange={(e) => setForm({ ...form, nama: e.target.value })}
                                        className={inputClass}
                                        autoFocus
                                        required
                                    />
                                </Field>
                            </div>

                            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs overflow-hidden">
                                <div className="px-6 py-4 border-b border-slate-100 dark:border-white/10 bg-slate-50/50 dark:bg-white/5 flex flex-wrap items-center justify-between gap-3">
                                    <h3 className="font-poppins font-bold text-slate-800 dark:text-white text-sm flex items-center gap-2">
                                        <i className="ri-stack-line text-accent" />
                                        Bagian Isi Konten Project (Mode Blok)
                                    </h3>

                                    <div className="inline-flex items-center p-0.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-xs font-semibold">
                                        <button
                                            type="button"
                                            onClick={() => setLangTab('en')}
                                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                                                langTab === 'en'
                                                    ? 'bg-white dark:bg-[#162032] text-accent shadow-2xs font-bold'
                                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                                            }`}
                                        >
                                            <span
                                                className={`w-2 h-2 rounded-full ${
                                                    langTab === 'en' ? 'bg-accent' : 'bg-slate-300 dark:bg-slate-600'
                                                }`}
                                            />
                                            <span>English</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setLangTab('id')}
                                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                                                langTab === 'id'
                                                    ? 'bg-white dark:bg-[#162032] text-accent shadow-2xs font-bold'
                                                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'
                                            }`}
                                        >
                                            <span
                                                className={`w-2 h-2 rounded-full ${
                                                    langTab === 'id' ? 'bg-accent' : 'bg-slate-300 dark:bg-slate-600'
                                                }`}
                                            />
                                            <span>Indonesia</span>
                                        </button>
                                    </div>
                                </div>

                                <div className="p-6">
                                    <ContentBlocksEditor
                                        blocks={blocks}
                                        onChange={setBlocks}
                                        uploadUrl="/admin/projects/upload-image"
                                        bilingual={true}
                                        langTab={langTab}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Kolom Kanan (4 cols) */}
                        <div className="lg:col-span-4 space-y-6">
                            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs p-5 space-y-4">
                                <ImageInput
                                    label="Thumbnail Project"
                                    currentUrl={project?.gambar_url}
                                    urlValue={form.gambar_url}
                                    onFileChange={(file) => setForm({ ...form, gambar: file })}
                                    onUrlChange={(url) => setForm({ ...form, gambar_url: url })}
                                    error={errors.gambar || errors.gambar_url}
                                />
                            </div>

                            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs p-5 space-y-4">
                                <Field label="Kategori" error={errors.category_id}>
                                    <select
                                        value={form.category_id}
                                        onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                                        className={inputClass}
                                    >
                                        <option value="">-- Pilih Kategori --</option>
                                        {categories.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.nama}
                                            </option>
                                        ))}
                                    </select>
                                </Field>

                                <Field label="Link Repository (GitHub)" error={errors.link}>
                                    <input
                                        type="url"
                                        value={form.link}
                                        onChange={(e) => setForm({ ...form, link: e.target.value })}
                                        className={inputClass}
                                        placeholder="https://github.com/..."
                                    />
                                </Field>

                                <Field label="Link Live Website" error={errors.link_live}>
                                    <input
                                        type="url"
                                        value={form.link_live}
                                        onChange={(e) => setForm({ ...form, link_live: e.target.value })}
                                        className={inputClass}
                                        placeholder="https://..."
                                    />
                                </Field>

                                <Field label="Urutan Tampil" error={errors.sort_order}>
                                    <input
                                        type="number"
                                        min={0}
                                        value={form.sort_order}
                                        onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                                        className={inputClass}
                                    />
                                </Field>
                            </div>

                            <div className="bg-white dark:bg-[#162032] rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs p-5 space-y-3">
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                    Tools yang Digunakan
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {tools.map((tool) => {
                                        const selected =
                                            form.tools.includes(String(tool.id)) || form.tools.includes(tool.nama);
                                        return (
                                            <button
                                                key={tool.id}
                                                type="button"
                                                onClick={() => toggleTool(tool.id)}
                                                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                                                    selected
                                                        ? 'bg-accent text-white border-accent'
                                                        : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                                                }`}
                                            >
                                                <img src={tool.gambar_url} alt="" className="w-4 h-4 object-contain" />
                                                <span>{tool.nama}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="space-y-2.5">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className={`${btnPrimaryClass} w-full py-3`}
                                >
                                    <i className="ri-save-line text-base" />
                                    <span>{processing ? 'Menyimpan...' : 'Simpan Project'}</span>
                                </button>
                                <Link
                                    href="/admin/projects"
                                    className="block text-center px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                                >
                                    Batal
                                </Link>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
