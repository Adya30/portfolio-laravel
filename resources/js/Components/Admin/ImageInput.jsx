import React, { useEffect, useRef, useState } from 'react';
import Cropper from 'cropperjs';
import 'cropperjs/dist/cropper.min.css';
import { inputClass, btnPrimaryClass, btnSecondaryClass } from './AdminUI';

export default function ImageInput({
    label = 'Gambar',
    currentUrl = null,
    urlValue = '',
    onFileChange,
    onUrlChange,
    error = null,
    aspectRatio = NaN,
}) {
    const [mode, setMode] = useState('upload');
    const [preview, setPreview] = useState(currentUrl || '');
    const [cropSrc, setCropSrc] = useState(null);
    const cropImgRef = useRef(null);
    const cropperRef = useRef(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (currentUrl && !preview) {
            setPreview(currentUrl);
        }
    }, [currentUrl]);

    useEffect(() => {
        if (!cropSrc || !cropImgRef.current) return;

        cropperRef.current = new Cropper(cropImgRef.current, {
            aspectRatio: Number.isNaN(aspectRatio) ? NaN : aspectRatio,
            viewMode: 1,
            autoCropArea: 0.9,
            responsive: true,
        });

        return () => {
            cropperRef.current?.destroy();
            cropperRef.current = null;
        };
    }, [cropSrc, aspectRatio]);

    const handleFileSelect = (file) => {
        if (!file) return;
        if (file.type === 'image/svg+xml') {
            onFileChange?.(file);
            setPreview(URL.createObjectURL(file));
            return;
        }
        const reader = new FileReader();
        reader.onload = () => setCropSrc(reader.result);
        reader.readAsDataURL(file);
    };

    const applyCrop = () => {
        if (!cropperRef.current) return;
        cropperRef.current.getCroppedCanvas({ maxWidth: 1600, maxHeight: 1600 }).toBlob(
            (blob) => {
                if (!blob) return;
                const file = new File([blob], 'cropped.webp', { type: 'image/webp' });
                onFileChange?.(file);
                setPreview(URL.createObjectURL(file));
                setCropSrc(null);
            },
            'image/webp',
            0.9
        );
    };

    const useOriginal = () => {
        const file = fileInputRef.current?.files?.[0];
        if (file) {
            onFileChange?.(file);
            setPreview(URL.createObjectURL(file));
        }
        setCropSrc(null);
    };

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">{label}</label>
                <div className="inline-flex rounded-lg bg-slate-100 dark:bg-white/5 p-0.5 border border-slate-200 dark:border-white/10">
                    <button
                        type="button"
                        onClick={() => setMode('upload')}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md cursor-pointer transition-colors ${
                            mode === 'upload'
                                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                                : 'text-slate-500 dark:text-slate-400'
                        }`}
                    >
                        Upload File
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode('url')}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md cursor-pointer transition-colors ${
                            mode === 'url'
                                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                                : 'text-slate-500 dark:text-slate-400'
                        }`}
                    >
                        URL Eksternal
                    </button>
                </div>
            </div>

            {mode === 'upload' ? (
                <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                        e.preventDefault();
                        const file = e.dataTransfer.files?.[0];
                        if (file) handleFileSelect(file);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-200 dark:border-white/10 hover:border-orange-500/60 rounded-xl p-4 text-center cursor-pointer bg-slate-50/70 dark:bg-white/[0.02] transition-colors"
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        className="hidden"
                        onChange={(e) => handleFileSelect(e.target.files?.[0])}
                    />
                    {preview ? (
                        <div className="flex flex-col items-center gap-2">
                            <img src={preview} alt="Preview" className="max-h-40 rounded-lg object-contain" />
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                Klik atau seret gambar baru untuk mengganti
                            </span>
                        </div>
                    ) : (
                        <div className="py-4 space-y-1.5">
                            <i className="ri-image-add-line text-3xl text-slate-400" />
                            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                                Klik atau seret file gambar ke sini
                            </p>
                            <p className="text-[11px] text-slate-400">SVG, PNG, JPG, WEBP (Maks 2MB)</p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="space-y-2">
                    <input
                        type="url"
                        value={urlValue}
                        onChange={(e) => {
                            onUrlChange?.(e.target.value);
                            setPreview(e.target.value);
                        }}
                        placeholder="https://example.com/image.jpg"
                        className={inputClass}
                    />
                    {preview && (
                        <img src={preview} alt="Preview" className="max-h-36 rounded-lg object-contain border border-slate-200 dark:border-white/10" />
                    )}
                </div>
            )}

            {error && <p className="text-xs font-medium text-red-500">{error}</p>}

            {/* Crop Modal */}
            {cropSrc && (
                <div className="fixed inset-0 z-120 flex items-center justify-center p-4" role="dialog" aria-modal="true">
                    <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs" onClick={() => setCropSrc(null)} />
                    <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-white dark:bg-[#162032] border border-slate-200 dark:border-white/10 p-5 shadow-2xl space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-poppins font-bold text-sm text-slate-900 dark:text-white">
                                Sesuaikan Gambar (Crop)
                            </h3>
                            <button
                                type="button"
                                onClick={() => setCropSrc(null)}
                                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                            >
                                <i className="ri-close-line text-lg" />
                            </button>
                        </div>
                        <div className="max-h-[60vh] overflow-hidden rounded-xl bg-slate-100 dark:bg-black/40">
                            <img ref={cropImgRef} src={cropSrc} alt="Crop" className="max-w-full block" />
                        </div>
                        <div className="flex items-center justify-end gap-2">
                            <button type="button" onClick={useOriginal} className={btnSecondaryClass}>
                                Gunakan Asli
                            </button>
                            <button type="button" onClick={applyCrop} className={btnPrimaryClass}>
                                Terapkan Crop
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
