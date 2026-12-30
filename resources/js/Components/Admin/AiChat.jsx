import React, { useEffect, useRef, useState } from 'react';
import { router, usePage } from '@inertiajs/react';

const STORAGE_MESSAGES_KEY = 'admin_ai_chat_messages';
const STORAGE_OPEN_KEY = 'admin_ai_chat_open';
const STORAGE_LOADING_KEY = 'admin_ai_chat_loading';
const SYNC_EVENT = 'admin-ai-chat-sync';
const INITIAL_MESSAGE = {
    role: 'assistant',
    text: 'Halo! Ada yang bisa saya bantu untuk konten portfolio atau materi?',
};

const loadStoredMessages = () => {
    try {
        const raw = localStorage.getItem(STORAGE_MESSAGES_KEY);
        if (!raw) return [INITIAL_MESSAGE];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : [INITIAL_MESSAGE];
    } catch {
        return [INITIAL_MESSAGE];
    }
};

const saveStoredMessages = (msgs) => {
    try {
        localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(msgs.slice(-40)));
        window.dispatchEvent(new Event(SYNC_EVENT));
    } catch {
        // ignore storage quota errors
    }
};

const appendMessageToStorage = (msg) => {
    const next = [...loadStoredMessages(), msg];
    saveStoredMessages(next);
    return next;
};

const loadStoredOpen = () => {
    try {
        return localStorage.getItem(STORAGE_OPEN_KEY) === 'true';
    } catch {
        return false;
    }
};

const loadStoredLoading = () => {
    try {
        const raw = localStorage.getItem(STORAGE_LOADING_KEY);
        if (!raw) return false;
        const ts = Number(raw);
        return Number.isFinite(ts) && Date.now() - ts < 95000;
    } catch {
        return false;
    }
};

const setStoredLoading = (isLoading) => {
    try {
        if (isLoading) {
            localStorage.setItem(STORAGE_LOADING_KEY, String(Date.now()));
        } else {
            localStorage.removeItem(STORAGE_LOADING_KEY);
        }
        window.dispatchEvent(new Event(SYNC_EVENT));
    } catch {
        // ignore storage errors
    }
};

export default function AiChat() {
    const [open, setOpen] = useState(loadStoredOpen);
    const [messages, setMessages] = useState(loadStoredMessages);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(loadStoredLoading);
    const [imageUrl, setImageUrl] = useState('');
    const [uploading, setUploading] = useState(false);
    const [listening, setListening] = useState(false);
    const [voiceError, setVoiceError] = useState('');

    const { csrfToken } = usePage().props;
    const endRef = useRef(null);
    const fileInputRef = useRef(null);
    const recognitionRef = useRef(null);
    const textareaRef = useRef(null);

    useEffect(() => {
        const el = textareaRef.current;
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
    }, [input]);

    const getCsrf = () =>
        csrfToken || document.querySelector('meta[name="csrf-token"]')?.content || '';

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_OPEN_KEY, open ? 'true' : 'false');
        } catch {
            // ignore storage errors
        }
    }, [open]);

    useEffect(() => {
        const syncFromStorage = () => {
            setMessages(loadStoredMessages());
            setLoading(loadStoredLoading());
        };

        const onStorage = (e) => {
            if (e.key === STORAGE_MESSAGES_KEY || e.key === STORAGE_LOADING_KEY) {
                syncFromStorage();
            }
            if (e.key === STORAGE_OPEN_KEY && e.newValue !== null) {
                setOpen(e.newValue === 'true');
            }
        };

        window.addEventListener('storage', onStorage);
        window.addEventListener(SYNC_EVENT, syncFromStorage);
        return () => {
            window.removeEventListener('storage', onStorage);
            window.removeEventListener(SYNC_EVENT, syncFromStorage);
            recognitionRef.current?.stop();
        };
    }, []);

    const resetSession = () => {
        if (listening) {
            recognitionRef.current?.stop();
            setListening(false);
        }
        setInput('');
        setImageUrl('');
        setVoiceError('');
        setStoredLoading(false);
        setLoading(false);
        setMessages([INITIAL_MESSAGE]);
        saveStoredMessages([INITIAL_MESSAGE]);
    };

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
        const currentMessages = loadStoredMessages();
        const historyPayload = currentMessages.slice(-10).map((m) => ({
            role: m.role,
            text: String(m.text || '').slice(0, 5000),
        }));
        const nextMessages = appendMessageToStorage({ role: 'user', text, imageUrl: attachedImage });
        setMessages(nextMessages);
        setInput('');
        setImageUrl('');
        setVoiceError('');
        setStoredLoading(true);
        setLoading(true);

        try {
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
            const data = await res.json().catch(() => null);
            const replyText =
                data?.reply ||
                data?.error ||
                data?.message ||
                (res.status === 524
                    ? 'Server AI terlalu lama merespons (Timeout 524). Coba kirim ulang atau persingkat permintaan.'
                    : !res.ok
                        ? `Permintaan gagal (HTTP ${res.status}).`
                        : 'Maaf, tidak ada respons.');

            appendMessageToStorage({
                role: 'assistant',
                text: replyText,
            });

            if (data?.result?.reload || data?.reload) {
                router.reload({ preserveScroll: true });
            }
        } catch {
            appendMessageToStorage({ role: 'assistant', text: 'Gagal terhubung ke server AI.' });
        } finally {
            setStoredLoading(false);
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
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={resetSession}
                                title="Hapus & Reset Sesi Chat"
                                className="w-7 h-7 rounded-lg hover:bg-white/10 text-slate-300 hover:text-red-400 flex items-center justify-center cursor-pointer transition-colors"
                            >
                                <i className="ri-delete-bin-line text-sm" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                title="Tutup"
                                className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center cursor-pointer transition-colors"
                            >
                                <i className="ri-close-line" />
                            </button>
                        </div>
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

                    <form onSubmit={sendMessage} className="p-2.5 border-t border-slate-200 dark:border-white/10 flex items-end gap-1.5">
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

                        <textarea
                            ref={textareaRef}
                            rows={1}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onPaste={handlePaste}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    sendMessage(e);
                                }
                            }}
                            placeholder={listening ? 'Berbicara...' : 'Tanya AI... (bisa paste gambar)'}
                            className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white outline-none focus:border-orange-500 resize-none overflow-y-auto max-h-[120px] leading-relaxed scrollbar-none no-scrollbar"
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
