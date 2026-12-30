import React, { useEffect, useRef, useState } from 'react';
import { router, usePage } from '@inertiajs/react';

export default function AiChat() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'assistant', text: 'Halo! Ada yang bisa saya bantu untuk konten portfolio atau materi?' },
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [imageUrl, setImageUrl] = useState('');
    const [uploading, setUploading] = useState(false);
    const [listening, setListening] = useState(false);
    const [voiceError, setVoiceError] = useState('');

    const { csrfToken } = usePage().props;
    const endRef = useRef(null);
    const fileInputRef = useRef(null);
    const recognitionRef = useRef(null);

    const getCsrf = () =>
        csrfToken || document.querySelector('meta[name="csrf-token"]')?.content || '';

    useEffect(() => {
        return () => {
            recognitionRef.current?.stop();
        };
    }, []);

    const handleImageUpload = async (file) => {
        if (!file || uploading) return;
        if (file.size > 2 * 1024 * 1024) {
            setVoiceError('Ukuran foto maksimal 2MB.');
            return;
        }
        setUploading(true);
        setVoiceError('');
        const formData = new FormData();
        formData.append('gambar', file);

        try {
            const res = await fetch('/admin/ai/upload-image', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': getCsrf(),
                    Accept: 'application/json',
                },
                body: formData,
            });
            const data = await res.json();
            if (res.ok && data.url) {
                setImageUrl(data.url);
            } else {
                setVoiceError(data.error || data.message || 'Gagal mengunggah foto.');
            }
        } catch {
            setVoiceError('Gagal mengunggah foto.');
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handlePaste = (e) => {
        const items = e.clipboardData?.items;
        if (!items) return;
        for (const item of items) {
            if (item.type.startsWith('image/')) {
                const file = item.getAsFile();
                if (file) {
                    e.preventDefault();
                    handleImageUpload(file);
                    break;
                }
            }
        }
    };

    const toggleVoice = async () => {
        setVoiceError('');
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setVoiceError('Browser Anda tidak mendukung fitur suara. Gunakan Chrome atau Edge.');
            return;
        }

        if (listening) {
            recognitionRef.current?.stop();
            setListening(false);
            return;
        }

        if (navigator.mediaDevices?.getUserMedia) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                stream.getTracks().forEach((track) => track.stop());
            } catch {
                setVoiceError('Izin mikrofon ditolak. Aktifkan izin mikrofon pada pengaturan situs browser.');
                return;
            }
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'id-ID';
        recognition.interimResults = true;
        recognition.continuous = true;

        const baseInput = input.trim();

        recognition.onstart = () => setListening(true);
        recognition.onresult = (event) => {
            let transcript = '';
            for (let i = 0; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }
            const combined = baseInput ? `${baseInput} ${transcript.trim()}` : transcript.trim();
            setInput(combined);
        };
        recognition.onerror = (event) => {
            setListening(false);
            const errorMap = {
                'not-allowed': 'Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.',
                'service-not-allowed': 'Layanan suara tidak tersedia (gunakan HTTPS atau localhost).',
                'no-speech': 'Tidak ada suara terdeteksi. Silakan coba bicara lagi.',
                'audio-capture': 'Mikrofon tidak ditemukan pada perangkat Anda.',
                network: 'Koneksi jaringan bermasalah untuk pengenalan suara.',
            };
            if (event.error !== 'aborted') {
                setVoiceError(errorMap[event.error] || 'Gagal mengenali suara. Pastikan izin mikrofon aktif.');
            }
        };
        recognition.onend = () => setListening(false);

        recognitionRef.current = recognition;
        try {
            recognition.start();
        } catch {
            setListening(false);
            setVoiceError('Gagal memulai mikrofon. Coba muat ulang halaman.');
        }
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        const text = input.trim() || (imageUrl ? 'Tolong proses gambar ini.' : '');
        if (!text || loading || uploading) return;

        if (listening) {
            recognitionRef.current?.stop();
            setListening(false);
        }

        const attachedImage = imageUrl;
        const nextMessages = [...messages, { role: 'user', text, imageUrl: attachedImage }];
        setMessages(nextMessages);
        setInput('');
        setImageUrl('');
        setVoiceError('');
        setLoading(true);

        try {
            const historyPayload = nextMessages.slice(-8).map((m) => ({
                role: m.role,
                text: m.text,
            }));

            const res = await fetch('/admin/ai/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrf(),
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    message: text,
                    image_url: attachedImage || null,
                    history: historyPayload,
                }),
            });
            const data = await res.json();
            setMessages((prev) => [
                ...prev,
                {
                    role: 'assistant',
                    text: data.reply || data.message || data.error || 'Maaf, tidak ada respons.',
                },
            ]);

            if (data.result?.reload || data.reload) {
                router.reload({ preserveScroll: true });
            }
        } catch {
            setMessages((prev) => [...prev, { role: 'assistant', text: 'Gagal terhubung ke server AI.' }]);
        } finally {
            setLoading(false);
            setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
        }
    };

    return (
        <div className="fixed bottom-5 right-5 z-60 flex flex-col items-end">
            {open && (
                <div className="mb-3 w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#162032] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[72vh]">
                    <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <i className="ri-sparkling-2-line text-orange-400" />
                            <span className="font-poppins font-bold text-xs">Admin AI Assistant</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setOpen(false)}
                            className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center cursor-pointer"
                        >
                            <i className="ri-close-line" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 text-xs custom-scrollbar">
                        {messages.map((m, idx) => (
                            <div
                                key={idx}
                                className={`p-2.5 rounded-xl leading-relaxed whitespace-pre-wrap space-y-2 ${
                                    m.role === 'user'
                                        ? 'bg-orange-500 text-white ml-8'
                                        : 'bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-slate-200 mr-8'
                                }`}
                            >
                                {m.imageUrl && (
                                    <img
                                        src={m.imageUrl}
                                        alt="Lampiran"
                                        className="max-h-36 rounded-lg object-cover border border-white/20"
                                    />
                                )}
                                <div>{m.text}</div>
                            </div>
                        ))}
                        {loading && (
                            <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-500 mr-8">
                                Mengetik...
                            </div>
                        )}
                        <div ref={endRef} />
                    </div>

                    {(imageUrl || uploading || voiceError) && (
                        <div className="px-3 pt-2 border-t border-slate-200/70 dark:border-white/10 space-y-1.5">
                            {uploading && (
                                <p className="text-[11px] text-orange-500 font-medium">Mengunggah foto...</p>
                            )}
                            {voiceError && <p className="text-[11px] text-red-500">{voiceError}</p>}
                            {imageUrl && (
                                <div className="relative inline-block">
                                    <img
                                        src={imageUrl}
                                        alt="Preview"
                                        className="h-14 w-14 rounded-lg object-cover border border-slate-200 dark:border-white/15"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setImageUrl('')}
                                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 text-white text-[10px] flex items-center justify-center shadow cursor-pointer"
                                        title="Hapus foto"
                                    >
                                        <i className="ri-close-line" />
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    <form onSubmit={sendMessage} className="p-2.5 border-t border-slate-200 dark:border-white/10 flex items-center gap-1.5">
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/svg+xml"
                            className="hidden"
                            onChange={(e) => handleImageUpload(e.target.files?.[0])}
                        />

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading || loading}
                            title="Upload Foto"
                            className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50 transition-colors"
                        >
                            <i className="ri-image-add-line text-sm" />
                        </button>

                        <button
                            type="button"
                            onClick={toggleVoice}
                            disabled={loading}
                            title={listening ? 'Hentikan Voice' : 'Input Suara (Voice)'}
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50 transition-colors ${
                                listening
                                    ? 'bg-red-500 text-white'
                                    : 'bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300'
                            }`}
                        >
                            {listening ? (
                                <span className="flex items-center justify-center gap-0.5 h-4" aria-hidden="true">
                                    <span className="w-0.5 h-3 bg-white rounded-full animate-audio-wave" style={{ animationDelay: '0ms' }} />
                                    <span className="w-0.5 h-4 bg-white rounded-full animate-audio-wave" style={{ animationDelay: '150ms' }} />
                                    <span className="w-0.5 h-2.5 bg-white rounded-full animate-audio-wave" style={{ animationDelay: '300ms' }} />
                                    <span className="w-0.5 h-3.5 bg-white rounded-full animate-audio-wave" style={{ animationDelay: '450ms' }} />
                                </span>
                            ) : (
                                <i className="ri-mic-line text-sm" />
                            )}
                        </button>

                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onPaste={handlePaste}
                            placeholder={listening ? 'Berbicara...' : 'Tanya AI... (bisa paste gambar)'}
                            className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white outline-none focus:border-orange-500"
                        />

                        <button
                            type="submit"
                            disabled={loading || uploading}
                            className="px-3 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold cursor-pointer disabled:opacity-50 shrink-0"
                        >
                            <i className="ri-send-plane-fill" />
                        </button>
                    </form>
                </div>
            )}

            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className="w-12 h-12 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-500/30 flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
                title="Admin AI Assistant"
            >
                <i className={`${open ? 'ri-close-line' : 'ri-sparkling-2-line'} text-xl`} />
            </button>
        </div>
    );
}
