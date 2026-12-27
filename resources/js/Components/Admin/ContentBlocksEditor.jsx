import React, { useEffect, useRef, useState } from 'react';
import Quill from 'quill';
import 'quill/dist/quill.snow.css';
import { usePage } from '@inertiajs/react';
import { CODE_LANGS } from '../../lib/i18n';
import { inputClass } from './AdminUI';

function QuillEditor({ value, onChange, placeholder = 'Tulis paragraf...' }) {
    const containerRef = useRef(null);
    const quillRef = useRef(null);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    useEffect(() => {
        if (!containerRef.current || quillRef.current) return;

        const q = new Quill(containerRef.current, {
            theme: 'snow',
            placeholder,
            modules: {
                toolbar: [
                    [{ header: [2, 3, false] }],
                    ['bold', 'italic', 'underline', 'strike'],
                    [{ list: 'ordered' }, { list: 'bullet' }],
                    ['link', 'blockquote', 'code-block'],
                    ['clean'],
                ],
            },
        });

        if (value) {
            q.clipboard.dangerouslyPasteHTML(value);
        }

        q.on('text-change', () => {
            const html = q.root.innerHTML;
            onChangeRef.current(html === '<p><br></p>' ? '' : html);
        });

        quillRef.current = q;
    }, []);

    return (
        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a]">
            <div ref={containerRef} className="min-h-[110px] text-sm text-slate-900 dark:text-slate-100" />
        </div>
    );
}

function BlockPalette({ onSelect, allowSubheadings }) {
    const blockTypes = [
        { type: 'subheading', label: 'Sub Heading 2', icon: 'ri-h-2', subOnly: true },
        { type: 'subheading3', label: 'Sub Heading 3', icon: 'ri-h-3', subOnly: true },
        { type: 'paragraf', label: 'Paragraf', icon: 'ri-paragraph' },
        { type: 'gambar', label: 'Gambar', icon: 'ri-image-line' },
        { type: 'kode', label: 'Kode', icon: 'ri-code-box-line' },
        { type: 'link', label: 'Link', icon: 'ri-external-link-line' },
        { type: 'pembatas', label: 'Pembatas', icon: 'ri-separator' },
        { type: 'tabel', label: 'Tabel Data', icon: 'ri-table-2' },
    ].filter((b) => !b.subOnly || allowSubheadings);

    return (
        <div className="flex flex-wrap gap-1.5">
            {blockTypes.map((bt) => (
                <button
                    key={bt.type}
                    type="button"
                    onClick={() => onSelect(bt.type)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 transition-colors hover:border-accent/50 hover:bg-accent/5 hover:text-accent cursor-pointer"
                >
                    <i className={`${bt.icon} text-xs text-accent`} aria-hidden="true" />
                    <span>{bt.label}</span>
                </button>
            ))}
        </div>
    );
}

export default function ContentBlocksEditor({
    blocks = [],
    onChange,
    uploadUrl = '/admin/projects/upload-image',
    bilingual = true,
    langTab = 'all',
    allowSubheadings = false,
    lockedFirstSubbab = false,
}) {
    const { csrfToken } = usePage().props;
    const [uploadingIdx, setUploadingIdx] = useState(null);
    const [uploadError, setUploadError] = useState('');
    const [insertOpenIdx, setInsertOpenIdx] = useState(null);
    const [history, setHistory] = useState([]);
    const [redoStack, setRedoStack] = useState([]);

    const commitBlocks = (nextBlocks) => {
        setHistory((prev) => [...prev.slice(-24), blocks]);
        setRedoStack([]);
        onChange(nextBlocks);
    };

    const undo = () => {
        if (history.length === 0) return;
        const previous = history[history.length - 1];
        setHistory((prev) => prev.slice(0, -1));
        setRedoStack((prev) => [...prev, blocks]);
        onChange(previous);
    };

    const redo = () => {
        if (redoStack.length === 0) return;
        const next = redoStack[redoStack.length - 1];
        setRedoStack((prev) => prev.slice(0, -1));
        setHistory((prev) => [...prev, blocks]);
        onChange(next);
    };

    const createBlock = (type) => {
        const templates = {
            paragraf: { type: 'paragraf', teks: '', teks_idn: '', align: 'kiri' },
            subheading: { type: 'subheading', teks: '' },
            subheading3: { type: 'subheading3', teks: '' },
            gambar: { type: 'gambar', url: '', ukuran: 'penuh', caption: '', caption_idn: '' },
            kode: { type: 'kode', bahasa: 'javascript', kode: '' },
            link: { type: 'link', label: '', href: '', desc: '', desc_idn: '' },
            pembatas: { type: 'pembatas', style: 'garis' },
            tabel: { type: 'tabel', headers: ['Kolom 1', 'Kolom 2'], rows: [['', '']], caption: '' },
        };
        return { ...(templates[type] || templates.paragraf), _uid: `${Date.now()}-${Math.random()}` };
    };

    const addBlockAt = (type, insertIndex) => {
        const next = [...blocks];
        next.splice(insertIndex, 0, createBlock(type));
        commitBlocks(next);
        setInsertOpenIdx(null);
    };

    const updateBlock = (index, patch) => {
        const next = blocks.map((b, i) => (i === index ? { ...b, ...patch } : b));
        onChange(next);
    };

    const moveBlock = (index, dir) => {
        const target = index + dir;
        const minIdx = lockedFirstSubbab ? 1 : 0;
        if (target < minIdx || target >= blocks.length) return;
        const next = [...blocks];
        const [item] = next.splice(index, 1);
        next.splice(target, 0, item);
        commitBlocks(next);
    };

    const removeBlock = (index) => {
        if (lockedFirstSubbab && index === 0) return;
        commitBlocks(blocks.filter((_, i) => i !== index));
    };

    const handleImageUpload = async (index, file) => {
        if (!file) return;
        setUploadingIdx(index);
        setUploadError('');
        const formData = new FormData();
        formData.append('gambar', file);

        try {
            const res = await fetch(uploadUrl, {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': csrfToken || document.querySelector('meta[name="csrf-token"]')?.content || '',
                    Accept: 'application/json',
                },
                body: formData,
            });
            const data = await res.json();
            if (res.ok && data.url) {
                updateBlock(index, { url: data.url, resolved_url: data.url });
            } else {
                setUploadError(data.error || data.message || 'Gagal mengunggah gambar.');
            }
        } catch {
            setUploadError('Gagal mengunggah gambar.');
        } finally {
            setUploadingIdx(null);
        }
    };

    const blockLabels = {
        subbab: 'Judul Subbab',
        paragraf: 'Paragraf',
        subheading: 'Sub Heading 2',
        subheading3: 'Sub Heading 3',
        gambar: 'Gambar',
        kode: 'Kode',
        link: 'Link',
        pembatas: 'Pembatas',
        tabel: 'Tabel Data',
    };

    return (
        <div className="space-y-3">
            {/* Clean Top Bar: Undo / Redo */}
            <div className="border-b border-slate-200 dark:border-white/10 pb-3 flex items-center justify-between text-xs text-slate-400 select-none">
                <div className="flex items-center gap-3">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                        {lockedFirstSubbab ? 'Halaman Materi' : 'Blok Konten'}
                    </span>
                    <span className="text-slate-300 dark:text-slate-600">|</span>
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={undo}
                            disabled={history.length === 0}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold transition-all border ${
                                history.length > 0
                                    ? 'text-slate-600 dark:text-slate-200 hover:text-accent hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer bg-white dark:bg-white/5 border-slate-200 dark:border-white/10'
                                    : 'text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-50 bg-slate-50 dark:bg-white/[0.02] border-slate-100 dark:border-white/5'
                            }`}
                            title="Undo perubahan"
                        >
                            <i className="ri-arrow-go-back-line text-sm" />
                            <span className="hidden sm:inline">Undo</span>
                        </button>
                        <button
                            type="button"
                            onClick={redo}
                            disabled={redoStack.length === 0}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold transition-all border ${
                                redoStack.length > 0
                                    ? 'text-slate-600 dark:text-slate-200 hover:text-accent hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer bg-white dark:bg-white/5 border-slate-200 dark:border-white/10'
                                    : 'text-slate-300 dark:text-slate-600 cursor-not-allowed opacity-50 bg-slate-50 dark:bg-white/[0.02] border-slate-100 dark:border-white/5'
                            }`}
                            title="Redo perubahan"
                        >
                            <i className="ri-arrow-go-forward-line text-sm" />
                            <span className="hidden sm:inline">Redo</span>
                        </button>
                    </div>
                </div>
                <span className="text-[11px] text-slate-400">
                    Klik <strong className="text-accent">+</strong> di antara blok untuk menyisipkan blok baru
                </span>
            </div>

            {blocks.length === 0 && (
                <div className="py-8 text-center rounded-xl border border-dashed border-slate-200 dark:border-white/10 space-y-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Belum ada blok konten.</p>
                    <div className="flex justify-center">
                        <BlockPalette onSelect={(type) => addBlockAt(type, 0)} allowSubheadings={allowSubheadings} />
                    </div>
                </div>
            )}

            <div className="divide-y divide-transparent">
                {blocks.map((block, idx) => {
                    const type = block?.type || 'paragraf';
                    const isLockedSubbab = lockedFirstSubbab && idx === 0 && type === 'subbab';
                    const minMoveIdx = lockedFirstSubbab ? 1 : 0;
                    const blockKey = block._uid || `${type}-${idx}`;

                    return (
                        <div key={blockKey}>
                            <div className="py-3 px-2 sm:px-3 rounded-xl hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                                {/* Block Header */}
                                <div className="flex items-center justify-between gap-3 mb-2">
                                    <div className="flex items-center gap-2">
                                        {isLockedSubbab ? (
                                            <span
                                                className="text-slate-400 p-0.5"
                                                title="Judul subbab utama terkunci di atas"
                                            >
                                                <i className="ri-lock-2-line text-sm text-slate-400" />
                                            </span>
                                        ) : (
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                                <i className="ri-drag-move-2-line text-sm text-slate-300" />
                                                <span>{blockLabels[type] || type}</span>
                                            </span>
                                        )}
                                    </div>

                                    {!isLockedSubbab && (
                                        <div className="flex items-center gap-0.5">
                                            <button
                                                type="button"
                                                onClick={() => moveBlock(idx, -1)}
                                                disabled={idx <= minMoveIdx}
                                                className={`w-6 h-6 flex items-center justify-center rounded text-slate-400 transition-colors ${
                                                    idx <= minMoveIdx
                                                        ? 'opacity-30 cursor-not-allowed'
                                                        : 'hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer'
                                                }`}
                                                title="Pindah ke atas"
                                            >
                                                <i className="ri-arrow-up-line text-xs" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => moveBlock(idx, 1)}
                                                disabled={idx >= blocks.length - 1}
                                                className={`w-6 h-6 flex items-center justify-center rounded text-slate-400 transition-colors ${
                                                    idx >= blocks.length - 1
                                                        ? 'opacity-30 cursor-not-allowed'
                                                        : 'hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer'
                                                }`}
                                                title="Pindah ke bawah"
                                            >
                                                <i className="ri-arrow-down-line text-xs" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => removeBlock(idx)}
                                                className="w-6 h-6 flex items-center justify-center rounded text-slate-400 hover:text-red-600 hover:bg-red-500/10 transition-colors cursor-pointer"
                                                title="Hapus blok"
                                            >
                                                <i className="ri-delete-bin-line text-xs" />
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Block Body */}
                                {type === 'subbab' && (
                                    <input
                                        type="text"
                                        value={block.judul || ''}
                                        onChange={(e) => updateBlock(idx, { judul: e.target.value })}
                                        placeholder="Judul Subbab..."
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-lg font-poppins font-bold text-slate-900 dark:text-white focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none transition-all"
                                        required
                                    />
                                )}

                                {(type === 'subheading' || type === 'subheading3') && (
                                    <input
                                        type="text"
                                        value={block.teks || ''}
                                        onChange={(e) => updateBlock(idx, { teks: e.target.value })}
                                        placeholder={
                                            type === 'subheading'
                                                ? 'Judul Sub Heading 2...'
                                                : 'Judul Sub Heading 3...'
                                        }
                                        className={`${inputClass} ${
                                            type === 'subheading' ? 'font-poppins font-bold text-base' : 'font-semibold'
                                        }`}
                                    />
                                )}

                                {type === 'paragraf' && (
                                    <div className="space-y-2.5">
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-[11px] font-semibold text-slate-400 mr-1">
                                                Perataan:
                                            </span>
                                            {['kiri', 'tengah', 'kanan', 'justify'].map((al) => (
                                                <button
                                                    key={al}
                                                    type="button"
                                                    onClick={() => updateBlock(idx, { align: al })}
                                                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold capitalize cursor-pointer ${
                                                        (block.align || 'kiri') === al
                                                            ? 'bg-accent text-white'
                                                            : 'bg-white dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10'
                                                    }`}
                                                >
                                                    {al}
                                                </button>
                                            ))}
                                        </div>

                                        {(!bilingual || langTab === 'all' || langTab === 'en') && (
                                            <div>
                                                {bilingual && langTab === 'all' && (
                                                    <p className="text-[11px] font-semibold text-slate-500 mb-1">
                                                        Konten (English)
                                                    </p>
                                                )}
                                                <QuillEditor
                                                    key={`en-${blockKey}`}
                                                    value={block.teks || ''}
                                                    onChange={(val) => updateBlock(idx, { teks: val })}
                                                />
                                            </div>
                                        )}

                                        {bilingual && (langTab === 'all' || langTab === 'id') && (
                                            <div>
                                                {langTab === 'all' && (
                                                    <p className="text-[11px] font-semibold text-slate-500 mb-1">
                                                        Konten (Indonesia - Opsional)
                                                    </p>
                                                )}
                                                <QuillEditor
                                                    key={`id-${blockKey}`}
                                                    value={block.teks_idn || ''}
                                                    onChange={(val) => updateBlock(idx, { teks_idn: val })}
                                                />
                                            </div>
                                        )}
                                    </div>
                                )}

                                {type === 'gambar' && (
                                    <div className="space-y-3">
                                        <div className="grid sm:grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                                    Upload Gambar Baru
                                                </label>
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={(e) => handleImageUpload(idx, e.target.files?.[0])}
                                                    className="block w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-accent/10 file:text-accent hover:file:bg-accent/20 cursor-pointer"
                                                />
                                                {uploadingIdx === idx && (
                                                    <p className="text-xs text-accent mt-1">Mengunggah gambar...</p>
                                                )}
                                                {uploadError && uploadingIdx === null && (
                                                    <p className="text-xs text-red-500 mt-1">{uploadError}</p>
                                                )}
                                            </div>
                                            <div>
                                                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                                                    Ukuran Tampilan
                                                </label>
                                                <select
                                                    value={block.ukuran || 'penuh'}
                                                    onChange={(e) => updateBlock(idx, { ukuran: e.target.value })}
                                                    className={inputClass}
                                                >
                                                    <option value="kecil">Kecil</option>
                                                    <option value="sedang">Sedang</option>
                                                    <option value="besar">Besar</option>
                                                    <option value="penuh">Penuh</option>
                                                </select>
                                            </div>
                                        </div>

                                        <input
                                            type="text"
                                            value={block.url || ''}
                                            onChange={(e) => updateBlock(idx, { url: e.target.value })}
                                            placeholder="Atau tempel URL gambar..."
                                            className={inputClass}
                                        />

                                        {(block.resolved_url || block.url) && (
                                            <img
                                                src={block.resolved_url || block.url}
                                                alt="Preview"
                                                className="max-h-44 rounded-xl object-contain border border-slate-200 dark:border-white/10"
                                            />
                                        )}

                                        <div className={`grid gap-3 ${bilingual && langTab === 'all' ? 'sm:grid-cols-2' : ''}`}>
                                            {(!bilingual || langTab === 'all' || langTab === 'en') && (
                                                <input
                                                    type="text"
                                                    value={block.caption || ''}
                                                    onChange={(e) => updateBlock(idx, { caption: e.target.value })}
                                                    placeholder="Caption gambar..."
                                                    className={inputClass}
                                                />
                                            )}
                                            {bilingual && (langTab === 'all' || langTab === 'id') && (
                                                <input
                                                    type="text"
                                                    value={block.caption_idn || ''}
                                                    onChange={(e) => updateBlock(idx, { caption_idn: e.target.value })}
                                                    placeholder="Caption (Indonesia)..."
                                                    className={inputClass}
                                                />
                                            )}
                                        </div>
                                    </div>
                                )}

                                {type === 'kode' && (
                                    <div className="space-y-2.5">
                                        <select
                                            value={block.bahasa || 'javascript'}
                                            onChange={(e) => updateBlock(idx, { bahasa: e.target.value })}
                                            className={inputClass}
                                        >
                                            {CODE_LANGS.map((l) => (
                                                <option key={l} value={l}>
                                                    {l.toUpperCase()}
                                                </option>
                                            ))}
                                        </select>
                                        <textarea
                                            rows={6}
                                            value={block.kode || ''}
                                            onChange={(e) => updateBlock(idx, { kode: e.target.value })}
                                            placeholder="Tempel kode di sini..."
                                            className={`${inputClass} font-mono text-xs`}
                                        />
                                    </div>
                                )}

                                {type === 'link' && (
                                    <div className="grid sm:grid-cols-2 gap-3">
                                        <input
                                            type="text"
                                            value={block.label || ''}
                                            onChange={(e) => updateBlock(idx, { label: e.target.value })}
                                            placeholder="Judul Tautan"
                                            className={inputClass}
                                        />
                                        <input
                                            type="url"
                                            value={block.href || ''}
                                            onChange={(e) => updateBlock(idx, { href: e.target.value })}
                                            placeholder="https://..."
                                            className={inputClass}
                                        />
                                        {(!bilingual || langTab === 'all' || langTab === 'en') && (
                                            <input
                                                type="text"
                                                value={block.desc || ''}
                                                onChange={(e) => updateBlock(idx, { desc: e.target.value })}
                                                placeholder="Deskripsi singkat..."
                                                className={inputClass}
                                            />
                                        )}
                                        {bilingual && (langTab === 'all' || langTab === 'id') && (
                                            <input
                                                type="text"
                                                value={block.desc_idn || ''}
                                                onChange={(e) => updateBlock(idx, { desc_idn: e.target.value })}
                                                placeholder="Deskripsi (Indonesia)..."
                                                className={inputClass}
                                            />
                                        )}
                                    </div>
                                )}

                                {type === 'pembatas' && (
                                    <div className="space-y-3">
                                        <select
                                            value={block.style || 'garis'}
                                            onChange={(e) => updateBlock(idx, { style: e.target.value })}
                                            className="rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] px-3 py-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none focus:border-accent"
                                        >
                                            <option value="garis">Garis Tipis</option>
                                            <option value="garis-tebal">Garis Tebal</option>
                                            <option value="dots">Titik-Titik</option>
                                            <option value="spasi">Spasi Kosong</option>
                                        </select>
                                        <div className="py-2">
                                            {(block.style || 'garis') === 'garis' && (
                                                <hr className="border-slate-300 dark:border-white/15" />
                                            )}
                                            {block.style === 'garis-tebal' && (
                                                <hr className="border-2 border-slate-400 dark:border-white/25 rounded" />
                                            )}
                                            {block.style === 'dots' && (
                                                <div className="text-center text-slate-400 text-base tracking-[0.5em] select-none">
                                                    · · ·
                                                </div>
                                            )}
                                            {block.style === 'spasi' && (
                                                <div className="h-6 border border-dashed border-slate-200 dark:border-white/10 rounded-lg flex items-center justify-center text-[10px] text-slate-400">
                                                    Spasi Kosong
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {type === 'tabel' && (
                                    <div className="space-y-3">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const headers = [...(block.headers || ['Kolom 1'])];
                                                    headers.push(`Kolom ${headers.length + 1}`);
                                                    const rows = (block.rows || [[]]).map((r) => [...r, '']);
                                                    updateBlock(idx, { headers, rows });
                                                }}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-slate-600 dark:text-slate-300 text-xs font-semibold hover:border-accent/40 hover:text-accent cursor-pointer"
                                            >
                                                <i className="ri-add-line text-xs" /> Tambah Kolom
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const colCount = (block.headers || []).length || 1;
                                                    const rows = [
                                                        ...(block.rows || []),
                                                        Array.from({ length: colCount }, () => ''),
                                                    ];
                                                    updateBlock(idx, { rows });
                                                }}
                                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-slate-600 dark:text-slate-300 text-xs font-semibold hover:border-accent/40 hover:text-accent cursor-pointer"
                                            >
                                                <i className="ri-add-line text-xs" /> Tambah Baris
                                            </button>
                                        </div>

                                        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a]">
                                            <table className="w-full text-xs border-collapse">
                                                <thead className="bg-slate-50 dark:bg-white/5">
                                                    <tr>
                                                        {(block.headers || []).map((head, cIdx) => (
                                                            <th
                                                                key={cIdx}
                                                                className="p-2 border-b border-r border-slate-200 dark:border-white/10 min-w-[120px]"
                                                            >
                                                                <div className="flex items-center gap-1">
                                                                    <input
                                                                        type="text"
                                                                        value={head}
                                                                        onChange={(e) => {
                                                                            const headers = [...(block.headers || [])];
                                                                            headers[cIdx] = e.target.value;
                                                                            updateBlock(idx, { headers });
                                                                        }}
                                                                        placeholder={`Header ${cIdx + 1}`}
                                                                        className="w-full px-2 py-1 rounded bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 font-bold text-slate-800 dark:text-white outline-none focus:border-accent"
                                                                    />
                                                                    {(block.headers || []).length > 1 && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                const headers = (
                                                                                    block.headers || []
                                                                                ).filter((_, ci) => ci !== cIdx);
                                                                                const rows = (block.rows || []).map(
                                                                                    (r) =>
                                                                                        r.filter((_, ci) => ci !== cIdx)
                                                                                );
                                                                                updateBlock(idx, { headers, rows });
                                                                            }}
                                                                            className="text-slate-400 hover:text-red-500 p-1 cursor-pointer shrink-0"
                                                                            title="Hapus Kolom"
                                                                        >
                                                                            <i className="ri-close-line" />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </th>
                                                        ))}
                                                        <th className="w-9 border-b border-slate-200 dark:border-white/10" />
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {(block.rows || []).map((row, rIdx) => (
                                                        <tr
                                                            key={rIdx}
                                                            className="border-b border-slate-100 dark:border-white/5 last:border-b-0"
                                                        >
                                                            {row.map((cell, cIdx) => (
                                                                <td
                                                                    key={cIdx}
                                                                    className="p-2 border-r border-slate-100 dark:border-white/5"
                                                                >
                                                                    <input
                                                                        type="text"
                                                                        value={cell}
                                                                        onChange={(e) => {
                                                                            const rows = (block.rows || []).map(
                                                                                (r, ri) =>
                                                                                    ri === rIdx
                                                                                        ? r.map((c, ci) =>
                                                                                              ci === cIdx
                                                                                                  ? e.target.value
                                                                                                  : c
                                                                                          )
                                                                                        : r
                                                                            );
                                                                            updateBlock(idx, { rows });
                                                                        }}
                                                                        placeholder="Isi sel..."
                                                                        className="w-full px-2 py-1 rounded bg-slate-50/70 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 outline-none focus:border-accent"
                                                                    />
                                                                </td>
                                                            ))}
                                                            <td className="p-1.5 text-center">
                                                                {(block.rows || []).length > 1 && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            const rows = (block.rows || []).filter(
                                                                                (_, ri) => ri !== rIdx
                                                                            );
                                                                            updateBlock(idx, { rows });
                                                                        }}
                                                                        className="text-slate-400 hover:text-red-500 p-1 cursor-pointer"
                                                                        title="Hapus Baris"
                                                                    >
                                                                        <i className="ri-delete-bin-line text-xs" />
                                                                    </button>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>

                                        <input
                                            type="text"
                                            value={block.caption || ''}
                                            onChange={(e) => updateBlock(idx, { caption: e.target.value })}
                                            placeholder="Caption tabel (opsional)"
                                            className={inputClass}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Inline "+" Insert Block Control Between Every Block */}
                            <div className="relative py-1 group">
                                <div className="flex items-center gap-2">
                                    <div className="flex-1 h-px bg-slate-200/70 dark:bg-white/10 group-hover:bg-accent/40 transition-colors" />
                                    <button
                                        type="button"
                                        onClick={() => setInsertOpenIdx(insertOpenIdx === idx ? null : idx)}
                                        className={`w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold transition-all cursor-pointer ${
                                            insertOpenIdx === idx
                                                ? 'bg-accent text-white border-accent rotate-45'
                                                : 'bg-white dark:bg-[#0f172a] border-slate-200 dark:border-white/15 text-slate-400 hover:text-accent hover:border-accent shadow-2xs'
                                        }`}
                                        title="Sisipkan blok baru di sini"
                                    >
                                        <i className="ri-add-line text-sm" />
                                    </button>
                                    <div className="flex-1 h-px bg-slate-200/70 dark:bg-white/10 group-hover:bg-accent/40 transition-colors" />
                                </div>

                                {insertOpenIdx === idx && (
                                    <div className="mt-2 p-3 rounded-xl border border-accent/25 bg-slate-50/90 dark:bg-white/[0.03] shadow-xs">
                                        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
                                            Sisipkan blok setelah bagian ini:
                                        </p>
                                        <BlockPalette
                                            onSelect={(selectedType) => addBlockAt(selectedType, idx + 1)}
                                            allowSubheadings={allowSubheadings}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
