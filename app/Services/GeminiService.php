<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class GeminiService
{
    private ?string $lastModel = null;

    public function isConfigured(): bool
    {
        return filled(config('services.gemini.key'));
    }

    public function lastModel(): ?string
    {
        return $this->lastModel;
    }

    /**
     * Kirim prompt dan minta balasan JSON sesuai schema.
     *
     * @param  array<int, array{role?: string, text?: string}>  $history
     * @return array<string, mixed>
     */
    public function generateJson(string $systemPrompt, string $userPrompt, array $history = []): array
    {
        $key = (string) config('services.gemini.key');

        if ($key === '') {
            throw new RuntimeException(
                'Ai tidak terhubung...'
            );
        }

        $baseUrl = rtrim((string) config('services.gemini.base_url', 'https://generativelanguage.googleapis.com/v1beta'), '/');
        $contents = $this->buildContents($history, $userPrompt);
        $schema = $this->responseSchema();

        $lastError = null;
        $deadline = microtime(true) + 75.0;

        foreach ($this->candidateModels() as $model) {
            $remaining = (int) floor($deadline - microtime(true));
            if ($remaining < 8) {
                $lastError = $lastError ?: 'Waktu permintaan ke Gemini habis sebelum model selesai merespons. Silakan coba lagi.';

                break;
            }

            $requestTimeout = min(40, $remaining);
            $url = $baseUrl.'/models/'.$model.':generateContent';

            $payload = [
                'systemInstruction' => [
                    'parts' => [['text' => $systemPrompt]],
                ],
                'contents' => $contents,
                'generationConfig' => [
                    'temperature' => 0.4,
                    'maxOutputTokens' => 8192,
                    'responseMimeType' => 'application/json',
                    'responseSchema' => $schema,
                ],
            ];

            try {
                $response = Http::withHeaders([
                    'x-goog-api-key' => $key,
                    'Content-Type' => 'application/json',
                ])->connectTimeout(8)->timeout($requestTimeout)->post($url, $payload);
            } catch (\Throwable $e) {
                $lastError = 'Tidak dapat terhubung ke layanan Gemini. Periksa koneksi internet Anda. ('.$e->getMessage().')';

                continue;
            }

            if ($response->successful()) {
                $text = (string) data_get($response->json(), 'candidates.0.content.parts.0.text', '');
                $decoded = $this->decodeJson($text);

                if (is_array($decoded)) {
                    $this->lastModel = $model;

                    return $decoded;
                }

                $lastError = 'Balasan Gemini tidak dapat dibaca sebagai JSON. Silakan coba lagi.';

                continue;
            }

            $status = $response->status();
            $apiMessage = (string) data_get($response->json(), 'error.message', '');
            $lowerMessage = Str::lower($apiMessage);

            // Model tidak ditemukan / tidak didukung -> coba model cadangan.
            if ($status === 404 || ($status === 400 && (str_contains($lowerMessage, 'model') || str_contains($lowerMessage, 'not found') || str_contains($lowerMessage, 'not supported')))) {
                $lastError = "Model {$model} tidak tersedia. Mencoba model lain...";

                continue;
            }

            // Schema tidak didukung model -> coba ulang tanpa responseSchema.
            if ($status === 400 && (str_contains($lowerMessage, 'response_schema') || str_contains($lowerMessage, 'responseschema') || str_contains($lowerMessage, 'response_mime_type') || str_contains($lowerMessage, 'responsemimetype'))) {
                unset($payload['generationConfig']['responseMimeType'], $payload['generationConfig']['responseSchema']);
                $retryTimeout = max(8, min(35, (int) floor($deadline - microtime(true))));

                try {
                    $retry = Http::withHeaders([
                        'x-goog-api-key' => $key,
                        'Content-Type' => 'application/json',
                    ])->connectTimeout(8)->timeout($retryTimeout)->post($url, $payload);

                    if ($retry->successful()) {
                        $text = (string) data_get($retry->json(), 'candidates.0.content.parts.0.text', '');
                        $decoded = $this->decodeJson($text);

                        if (is_array($decoded)) {
                            $this->lastModel = $model;

                            return $decoded;
                        }
                    }
                } catch (\Throwable $e) {
                    // lanjut ke error di bawah
                }

                $lastError = 'Gemini menolak format permintaan. Silakan coba lagi.';

                continue;
            }

            if ($status === 401 || $status === 403) {
                throw new RuntimeException('API key Gemini tidak valid atau belum aktif. Periksa kembali GEMINI_API_KEY di file .env.');
            }

            if ($status === 429) {
                throw new RuntimeException('Batas gratis Gemini sedang tercapai (terlalu banyak permintaan). Tunggu beberapa saat lalu coba lagi.');
            }

            if ($status >= 500) {
                $lastError = 'Server Gemini sedang bermasalah. Silakan coba lagi.';

                continue;
            }

            throw new RuntimeException('Permintaan ke Gemini gagal: '.($apiMessage ?: 'kode '.$status));
        }

        throw new RuntimeException($lastError ?: 'Semua model Gemini gagal dihubungi. Silakan coba lagi.');
    }

    /**
     * Daftar model cadangan (model gratis Google AI Studio).
     *
     * @return array<int, string>
     */
    private function candidateModels(): array
    {
        $configured = config('services.gemini.model');
        $models = array_filter(array_merge(
            [$configured],
            ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash-lite']
        ));

        return array_values(array_unique($models));
    }

    /**
     * @param  array<int, array{role?: string, text?: string}>  $history
     * @return array<int, array<string, mixed>>
     */
    private function buildContents(array $history, string $userPrompt): array
    {
        $contents = [];

        foreach (array_slice($history, -10) as $item) {
            $text = trim((string) ($item['text'] ?? ''));
            if ($text === '') {
                continue;
            }

            $contents[] = [
                'role' => ($item['role'] ?? 'user') === 'assistant' ? 'model' : 'user',
                'parts' => [['text' => Str::limit($text, 2000)]],
            ];
        }

        $contents[] = [
            'role' => 'user',
            'parts' => [['text' => $userPrompt]],
        ];

        return $contents;
    }

    /**
     * @return array<string, mixed>
     */
    private function decodeJson(string $text): ?array
    {
        $text = trim($text);
        $text = preg_replace('/^```(?:json)?\s*|\s*```$/i', '', $text) ?? $text;

        $decoded = json_decode($text, true);
        if (is_array($decoded)) {
            return $decoded;
        }

        $start = strpos($text, '{');
        $end = strrpos($text, '}');
        if ($start !== false && $end !== false && $end > $start) {
            $decoded = json_decode(substr($text, $start, $end - $start + 1), true);
            if (is_array($decoded)) {
                return $decoded;
            }
        }

        return null;
    }

    /**
     * @return array<string, mixed>
     */
    private function responseSchema(): array
    {
        $stringArray = ['type' => 'ARRAY', 'items' => ['type' => 'STRING']];
        $intArray = ['type' => 'ARRAY', 'items' => ['type' => 'INTEGER']];

        return [
            'type' => 'OBJECT',
            'properties' => [
                'reply' => [
                    'type' => 'STRING',
                    'description' => 'Jawaban singkat dan jelas untuk pengguna dalam bahasa yang sama dengan pesan pengguna. Jangan tulis JSON mentah di sini.',
                ],
                'action' => [
                    'type' => 'STRING',
                    'enum' => ['none', 'list', 'create', 'update', 'delete'],
                ],
                'resource' => [
                    'type' => 'STRING',
                    'enum' => ['none', 'projects', 'courses', 'certificates', 'tools', 'experiences', 'categories'],
                ],
                'id' => [
                    'type' => 'INTEGER',
                    'description' => 'ID record untuk update/delete. 0 jika tidak dipakai.',
                ],
                'data' => [
                    'type' => 'OBJECT',
                    'properties' => [
                        // Projects
                        'nama' => ['type' => 'STRING'],
                        'desk' => ['type' => 'STRING'],
                        'desk_idn' => ['type' => 'STRING'],
                        'full_desk' => ['type' => 'STRING'],
                        'full_desk_idn' => ['type' => 'STRING'],
                        'link' => ['type' => 'STRING'],
                        'link_live' => ['type' => 'STRING'],
                        'fitur' => $stringArray,
                        'fitur_idn' => $stringArray,
                        'category_id' => ['type' => 'INTEGER'],
                        'tools' => $intArray,
                        'konten_en' => $stringArray,
                        'konten_id' => $stringArray,
                        'gambar_url' => ['type' => 'STRING'],
                        // Courses
                        'nama_idn' => ['type' => 'STRING'],
                        'subbab_judul' => ['type' => 'STRING'],
                        'subbab_judul_idn' => ['type' => 'STRING'],
                        // Certificates
                        'penerbit' => ['type' => 'STRING'],
                        'tanggal' => ['type' => 'STRING'],
                        // Tools
                        'ket' => ['type' => 'STRING'],
                        // Experiences
                        'role' => ['type' => 'STRING'],
                        'role_idn' => ['type' => 'STRING'],
                        'company' => ['type' => 'STRING'],
                        'duration' => ['type' => 'STRING'],
                        'location' => ['type' => 'STRING'],
                        'practicum_desc' => ['type' => 'STRING'],
                        'practicum_desc_idn' => ['type' => 'STRING'],
                        'responsibilities' => $stringArray,
                        'responsibilities_idn' => $stringArray,
                        'skills' => $stringArray,
                        // Shared
                        'sort_order' => ['type' => 'INTEGER'],
                    ],
                ],
            ],
            'required' => ['reply', 'action', 'resource'],
            'propertyOrdering' => ['reply', 'action', 'resource', 'id', 'data'],
        ];
    }
}
