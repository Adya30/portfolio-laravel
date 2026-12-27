<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Certificate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class CertificateController extends Controller
{
    public function index(): InertiaResponse
    {
        return Inertia::render('Admin/Certificates/Index', [
            'certificates' => Certificate::orderBy('sort_order')->get()->map(fn ($c) => [
                'id' => $c->id,
                'nama' => $c->nama,
                'nama_idn' => $c->nama_idn,
                'penerbit' => $c->penerbit,
                'tanggal' => $c->tanggal,
                'desk' => $c->desk,
                'link' => $c->link,
                'gambar' => $c->gambar,
                'gambar_url' => $c->gambar ? img_url($c->gambar) : null,
                'sort_order' => $c->sort_order,
            ]),
        ]);
    }

    public function create(): InertiaResponse
    {
        return Inertia::render('Admin/Certificates/Form', [
            'certificate' => null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validateData($request);

        Certificate::create([
            'nama' => $data['nama'],
            'nama_idn' => $data['nama_idn'] ?? null,
            'penerbit' => $data['penerbit'] ?? null,
            'tanggal' => $data['tanggal'] ?? null,
            'desk' => $data['desk'] ?? null,
            'desk_idn' => $data['desk_idn'] ?? null,
            'link' => $data['link'] ?? null,
            'gambar' => $this->resolveImage($request, 'certificates'),
            'sort_order' => $data['sort_order'] ?? 0,
        ]);

        return redirect()->route('admin.certificates.index')->with('success', 'Sertifikat berhasil ditambahkan.');
    }

    public function edit(Certificate $certificate): InertiaResponse
    {
        return Inertia::render('Admin/Certificates/Form', [
            'certificate' => [
                ...$certificate->toArray(),
                'gambar_url' => $certificate->gambar ? img_url($certificate->gambar) : null,
            ],
        ]);
    }

    public function update(Request $request, Certificate $certificate): RedirectResponse
    {
        $data = $this->validateData($request);

        $certificate->update([
            'nama' => $data['nama'],
            'nama_idn' => $data['nama_idn'] ?? null,
            'penerbit' => $data['penerbit'] ?? null,
            'tanggal' => $data['tanggal'] ?? null,
            'desk' => $data['desk'] ?? null,
            'desk_idn' => $data['desk_idn'] ?? null,
            'link' => $data['link'] ?? null,
            'gambar' => $this->resolveImage($request, 'certificates', $certificate->gambar),
            'sort_order' => $data['sort_order'] ?? $certificate->sort_order,
        ]);

        return redirect()->route('admin.certificates.index')->with('success', 'Sertifikat berhasil diperbarui.');
    }

    public function destroy(Certificate $certificate): RedirectResponse
    {
        $certificate->delete();

        return redirect()->route('admin.certificates.index')->with('success', 'Sertifikat berhasil dihapus.');
    }

    public function reorder(Request $request): JsonResponse
    {
        $ids = $request->validate([
            'ids' => ['required', 'array'],
            'ids.*' => ['integer'],
        ])['ids'];

        foreach ($ids as $index => $id) {
            Certificate::whereKey($id)->update(['sort_order' => $index + 1]);
        }

        return response()->json(['ok' => true]);
    }

    private function validateData(Request $request): array
    {
        return $request->validate([
            'nama' => ['required', 'string', 'max:255'],
            'nama_idn' => ['nullable', 'string', 'max:255'],
            'penerbit' => ['nullable', 'string', 'max:255'],
            'tanggal' => ['nullable', 'string', 'max:255'],
            'desk' => ['nullable', 'string'],
            'desk_idn' => ['nullable', 'string'],
            'link' => ['nullable', 'url', 'max:255'],
            'gambar' => ['nullable', 'image:allow_svg', 'mimes:svg,png,jpg,jpeg,webp', 'max:2048'],
            'gambar_url' => ['nullable', 'url'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ], $this->validationMessages(), [
            'nama' => 'Nama sertifikat',
            'nama_idn' => 'Nama sertifikat (Indonesia)',
            'penerbit' => 'Penerbit',
            'tanggal' => 'Tanggal',
            'desk' => 'Deskripsi',
            'desk_idn' => 'Deskripsi (Indonesia)',
            'link' => 'Link platform',
            'gambar' => 'Gambar sertifikat',
            'gambar_url' => 'URL gambar',
            'sort_order' => 'Urutan',
        ]);
    }
}
