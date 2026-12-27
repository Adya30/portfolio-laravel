<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Tool;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class ToolController extends Controller
{
    public function index(): InertiaResponse
    {
        return Inertia::render('Admin/Tools/Index', [
            'tools' => Tool::orderBy('sort_order')->get()->map(fn ($t) => [
                'id' => $t->id,
                'nama' => $t->nama,
                'ket' => $t->ket,
                'gambar' => $t->gambar,
                'gambar_url' => tool_icon_url($t->nama, $t->gambar),
                'sort_order' => $t->sort_order,
            ]),
        ]);
    }

    public function create(): InertiaResponse
    {
        return Inertia::render('Admin/Tools/Form', [
            'tool' => null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validateData($request);

        Tool::create([
            'nama' => $data['nama'],
            'ket' => $data['ket'] ?? null,
            'gambar' => $this->resolveImage($request, 'tools'),
            'sort_order' => $data['sort_order'] ?? 0,
        ]);

        return redirect()->route('admin.tools.index')->with('success', 'Tool berhasil ditambahkan.');
    }

    public function edit(Tool $tool): InertiaResponse
    {
        return Inertia::render('Admin/Tools/Form', [
            'tool' => [
                'id' => $tool->id,
                'nama' => $tool->nama,
                'ket' => $tool->ket,
                'gambar' => $tool->gambar,
                'gambar_url' => $tool->gambar ? img_url($tool->gambar) : null,
                'sort_order' => $tool->sort_order,
            ],
        ]);
    }

    public function update(Request $request, Tool $tool): RedirectResponse
    {
        $data = $this->validateData($request);

        $tool->update([
            'nama' => $data['nama'],
            'ket' => $data['ket'] ?? null,
            'gambar' => $this->resolveImage($request, 'tools', $tool->gambar),
            'sort_order' => $data['sort_order'] ?? $tool->sort_order,
        ]);

        return redirect()->route('admin.tools.index')->with('success', 'Tool berhasil diperbarui.');
    }

    public function destroy(Tool $tool): RedirectResponse
    {
        $tool->delete();

        return redirect()->route('admin.tools.index')->with('success', 'Tool berhasil dihapus.');
    }

    public function reorder(Request $request): JsonResponse
    {
        $ids = $request->validate([
            'ids' => ['required', 'array'],
            'ids.*' => ['integer'],
        ])['ids'];

        foreach ($ids as $index => $id) {
            Tool::whereKey($id)->update(['sort_order' => $index + 1]);
        }

        return response()->json(['ok' => true]);
    }

    private function validateData(Request $request): array
    {
        return $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'ket' => ['nullable', 'string', 'max:255'],
            'gambar' => ['nullable', 'image:allow_svg', 'mimes:svg,png,jpg,jpeg,webp', 'max:2048'],
            'gambar_url' => ['nullable', 'url'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ], $this->validationMessages(), [
            'nama' => 'Nama tool',
            'ket' => 'Kategori',
            'gambar' => 'Ikon tool',
            'gambar_url' => 'URL gambar',
            'sort_order' => 'Urutan',
        ]);
    }
}
