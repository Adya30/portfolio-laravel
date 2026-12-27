<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\AdminAiAssistant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminAiController extends Controller
{
    public function chat(Request $request, AdminAiAssistant $assistant): JsonResponse
    {
        $data = $request->validate([
            'message' => ['required', 'string', 'max:4000'],
            'image_url' => ['nullable', 'url', 'max:2048'],
            'history' => ['nullable', 'array', 'max:20'],
            'history.*.role' => ['required_with:history', 'string', 'in:user,assistant'],
            'history.*.text' => ['required_with:history', 'string', 'max:6000'],
        ], [
            'message.required' => 'Pesan tidak boleh kosong.',
            'message.max' => 'Pesan maksimal 4000 karakter.',
            'image_url.url' => 'URL gambar tidak valid.',
            'history.max' => 'Riwayat percakapan terlalu panjang.',
        ]);

        try {
            $result = $assistant->handle(
                $data['message'],
                $data['history'] ?? [],
                $data['image_url'] ?? null
            );
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['error' => $e->getMessage()], 422);
        }

        return response()->json($result);
    }

    public function upload(Request $request): JsonResponse
    {
        $request->validate([
            'gambar' => ['required', 'image:allow_svg', 'mimes:svg,png,jpg,jpeg,webp', 'max:2048'],
        ], $this->validationMessages(), [
            'gambar' => 'Gambar',
        ]);

        try {
            $url = $this->uploadImage($request->file('gambar'), 'ai');
        } catch (\Throwable $e) {
            report($e);

            return response()->json(['error' => 'Upload gambar gagal.'], 422);
        }

        return response()->json(['url' => $url]);
    }
}
