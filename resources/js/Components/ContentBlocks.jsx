import React, { useEffect, useRef, useState } from 'react';
import { CODE_LANGS, hljs } from '../lib/i18n';
import { useApp } from '../contexts/AppContext';

export function CodeBlock({ kode, bahasa, showCopy = false }) {
    const codeRef = useRef(null);
    const [copied, setCopied] = useState(false);
    const { t } = useApp();

    const lang = CODE_LANGS.includes((bahasa || '').toLowerCase()) ? bahasa.toLowerCase() : 'plaintext';
    const rawCode = String(kode || '');
    const lines = rawCode.replace(/\r\n|\r/g, '\n').split('\n');
    if (lines.length > 1 && lines[lines.length - 1] === '') {
        lines.pop();
    }

    useEffect(() => {
        if (codeRef.current) {
            codeRef.current.removeAttribute('data-highlighted');
            hljs.highlightElement(codeRef.current);
        }
    }, [rawCode, lang]);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(rawCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            // ignore clipboard errors
        }
    };

    return (
        <div className="my-1.5 sm:my-2 rounded-2xl overflow-hidden border border-code-line bg-code shadow-xs">
            <div className="flex items-center justify-between gap-3 px-4 py-2 bg-code-header border-b border-code-line text-xs font-mono text-code-gutter select-none">
                <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">{lang}</span>
                    {showCopy && (
                        <button
                            type="button"
                            onClick={handleCopy}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-[11px] font-sans font-medium transition-colors cursor-pointer"
                        >
                            <i className={copied ? 'ri-check-line text-emerald-400' : 'ri-file-copy-line'} />
                            <span>{copied ? t('copied') : t('copyCode')}</span>
                        </button>
                    )}
                </div>
            </div>
            <div className="overflow-x-auto custom-scrollbar">
                <div className="flex min-w-full font-code text-[12.5px] leading-6 sm:text-[13.5px]">
                    <div className="sticky left-0 z-10 min-w-10 shrink-0 select-none border-r border-code-line bg-code px-3 py-3.5 text-right tabular-nums text-code-gutter">
                        {lines.map((_, idx) => (
                            <div key={idx}>{idx + 1}</div>
                        ))}
                    </div>
                    <pre className="tab-size-4 whitespace-pre py-3.5 pl-4 pr-5 font-code text-code-text">
                        <code ref={codeRef} className={`language-${lang} font-code`}>
                            {rawCode}
                        </code>
                    </pre>
                </div>
            </div>
        </div>
    );
}

export default function ContentBlocks({ blocks = [], parentTitle = 'Image', showCopy = false }) {
    if (!Array.isArray(blocks) || blocks.length === 0) return null;

    return (
        <div className="space-y-2 pt-0.5">
            {blocks.map((block, idx) => {
                const type = block?.type || '';

                if (type === 'subheading' && block.teks) {
                    return (
                        <h2
                            key={idx}
                            id={block.heading_id || undefined}
                            className="scroll-mt-24 font-poppins text-xl sm:text-2xl font-bold text-slate-900 dark:text-white pt-2.5 first:pt-0 tracking-tight"
                        >
                            {block.teks}
                        </h2>
                    );
                }

                if (type === 'subheading3' && block.teks) {
                    return (
                        <h3
                            key={idx}
                            id={block.heading_id || undefined}
                            className="scroll-mt-24 font-poppins text-lg sm:text-xl font-semibold text-slate-800 dark:text-slate-100 pt-1 tracking-tight"
                        >
                            {block.teks}
                        </h3>
                    );
                }

                if (type === 'paragraf' && (block.rendered_html || block.teks)) {
                    const alignMap = {
                        tengah: 'text-center',
                        kanan: 'text-right',
                        justify: 'text-justify',
                    };
                    const alignClass = alignMap[block.align] || 'text-left';

                    return (
                        <div
                            key={idx}
                            className={`w-full text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-300 markdown-content ${alignClass}`}
                            dangerouslySetInnerHTML={{ __html: block.rendered_html || block.teks }}
                        />
                    );
                }

                if (type === 'gambar' && (block.resolved_url || block.url)) {
                    const sizeMap = {
                        kecil: ['max-w-[180px] sm:max-w-[220px]', 'max-h-48 sm:max-h-56'],
                        sedang: ['max-w-[320px] sm:max-w-[420px]', 'max-h-72 sm:max-h-96'],
                        besar: ['max-w-[520px] sm:max-w-[680px]', 'max-h-[75vh] sm:max-h-[520px]'],
                    };
                    const [sizeClass, maxHClass] = sizeMap[block.ukuran] || [
                        'w-full max-w-full',
                        'max-h-[85vh] sm:max-h-[660px]',
                    ];

                    return (
                        <figure key={idx} className="my-1.5 sm:my-2 text-center">
                            <div
                                className={`inline-block rounded-2xl overflow-hidden border border-slate-200/90 dark:border-white/10 bg-slate-100/70 dark:bg-[#1e293b] p-1.5 sm:p-2 mx-auto ${sizeClass} w-full shadow-2xs`}
                            >
                                <img
                                    src={block.resolved_url || block.url}
                                    alt={block.caption || parentTitle}
                                    title={block.caption || parentTitle}
                                    className={`mx-auto h-auto object-contain w-full rounded-xl ${maxHClass}`}
                                    loading="lazy"
                                    decoding="async"
                                />
                            </div>
                            {block.caption && (
                                <figcaption className="mt-2 text-xs text-slate-500 dark:text-slate-400 italic">
                                    {block.caption}
                                </figcaption>
                            )}
                        </figure>
                    );
                }

                if (type === 'kode' && block.kode) {
                    return <CodeBlock key={idx} kode={block.kode} bahasa={block.bahasa} showCopy={showCopy} />;
                }

                if (type === 'link') {
                    const href = block.href || '#';
                    const label = block.label || href;
                    return (
                        <div key={idx} className="my-1">
                            <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group flex items-start gap-3 sm:gap-4 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/10 hover:bg-blue-100/50 dark:hover:bg-blue-900/20 p-3.5 sm:p-4 transition-all duration-200"
                            >
                                <div className="shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center mt-0.5">
                                    <i className="ri-external-link-line text-lg" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-sm sm:text-base text-blue-700 dark:text-blue-400 group-hover:underline truncate">
                                        {label}
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{href}</p>
                                    {block.desc && (
                                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                                            {block.desc}
                                        </p>
                                    )}
                                </div>
                                <div className="shrink-0 text-slate-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors mt-1">
                                    <i className="ri-arrow-right-up-line text-base" />
                                </div>
                            </a>
                        </div>
                    );
                }

                if (type === 'pembatas') {
                    const style = block.style || 'garis';
                    if (style === 'garis') {
                        return <hr key={idx} className="my-2 border-slate-200 dark:border-white/10" />;
                    }
                    if (style === 'garis-tebal') {
                        return <hr key={idx} className="my-2 border-2 border-slate-300 dark:border-white/20 rounded-full" />;
                    }
                    if (style === 'dots') {
                        return (
                            <div
                                key={idx}
                                className="my-2 text-center text-slate-400 dark:text-slate-500 text-xl tracking-[0.6em] select-none"
                            >
                                · · ·
                            </div>
                        );
                    }
                    if (style === 'spasi') {
                        return <div key={idx} className="my-3" />;
                    }
                    return null;
                }

                if (type === 'tabel') {
                    const headers = block.rendered_headers || block.headers || [];
                    const rows = block.rendered_rows || block.rows || [];
                    return (
                        <div key={idx} className="my-1.5 space-y-1.5">
                            <div className="overflow-x-auto rounded-xl border border-slate-300 dark:border-slate-700 shadow-sm bg-white dark:bg-[#0d1117]">
                                <table className="w-full text-left text-xs sm:text-sm text-slate-700 dark:text-slate-200 border-collapse">
                                    {headers.length > 0 && (
                                        <thead className="bg-slate-100 dark:bg-slate-800/90 font-semibold text-slate-900 dark:text-white border-b border-slate-300 dark:border-slate-700">
                                            <tr>
                                                {headers.map((head, hIdx) => (
                                                    <th
                                                        key={hIdx}
                                                        className="px-4 py-3 border border-slate-300 dark:border-slate-700 markdown-content font-bold"
                                                        dangerouslySetInnerHTML={{ __html: head }}
                                                    />
                                                ))}
                                            </tr>
                                        </thead>
                                    )}
                                    <tbody className="font-normal">
                                        {rows.map((row, rIdx) => (
                                            <tr
                                                key={rIdx}
                                                className={`${
                                                    rIdx % 2 === 0
                                                        ? 'bg-white dark:bg-[#0d1117]'
                                                        : 'bg-slate-50/70 dark:bg-slate-800/40'
                                                } hover:bg-blue-50/40 dark:hover:bg-slate-800/80 transition-colors`}
                                            >
                                                {row.map((cell, cIdx) => (
                                                    <td
                                                        key={cIdx}
                                                        className="px-4 py-3 leading-relaxed border border-slate-300 dark:border-slate-700 markdown-content"
                                                        dangerouslySetInnerHTML={{ __html: cell }}
                                                    />
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {block.caption && (
                                <p className="text-center text-xs text-slate-500 dark:text-slate-400 italic">
                                    {block.caption}
                                </p>
                            )}
                        </div>
                    );
                }

                return null;
            })}
        </div>
    );
}
