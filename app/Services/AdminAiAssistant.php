<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Certificate;
use App\Models\Course;
use App\Models\Experience;
use App\Models\Project;
use App\Models\Tool;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use RuntimeException;

class AdminAiAssistant
{
    public function __construct(private GeminiService $gemini) {}

    /**
     * @param  array<int, array{role?: string, text?: string}>  $history
     * @return array<string, mixed>
     */
    public function handle(string $message, array $history = [], ?string $imageUrl = null): array
    {
        $userPrompt = $message;

        $githubContext = $this->fetchGitHubRepoContext($message);
        if ($githubContext) {
            $userPrompt .= "\n\n".$githubContext;
        }

        if ($imageUrl) {
            $userPrompt .= "\n\n[Gambar dilampirkan dan sudah diunggah ke Cloudinary: {$imageUrl} . Gunakan URL ini sebagai gambar_url untuk data yang dibuat atau diperbarui.]";
        }

        $ai = $this->gemini->generateJson($this->systemPrompt(), $userPrompt, $history);

        $reply = trim((string) ($ai['reply'] ?? ''));
        $action = strtolower((string) ($ai['action'] ?? 'none'));
        $resource = strtolower((string) ($ai['resource'] ?? 'none'));
        $data = is_array($ai['data'] ?? null) ? $ai['data'] : [];
        $id = isset($ai['id']) && is_numeric($ai['id']) ? (int) $ai['id'] : null;

        if ($imageUrl) {
            $data['gambar_url'] = $imageUrl;
        }

        $result = ['performed' => false, 'reload' => false, 'message' => '', 'error' => false];

        if ($action !== 'none' && $resource !== 'none' && in_array($action, ['list', 'create', 'update', 'delete'], true)) {
            try {
                $result = $this->execute($action, $resource, $id, $data);
            } catch (\Throwable $e) {
                report($e);
                $result = [
                    'performed' => false,
                    'reload' => false,
                    'error' => true,
                    'message' => 'Aksi gagal dijalankan: '.$e->getMessage(),
                ];
            }
        }

        if ($reply === '') {
            $reply = $result['performed']
                ? 'Aksi berhasil dijalankan.'
                : 'Maaf, saya belum bisa memproses permintaan itu.';
        }

        return [
            'reply' => $reply,
            'action' => $action,
            'resource' => $resource,
            'result' => $result,
            'model' => $this->gemini->lastModel(),
        ];
    }

    /**
     * @return array{performed: bool, reload: bool, message: string, error: bool}
     */
    private function execute(string $action, string $resource, ?int $id, array $data): array
    {
        return match ($action) {
            'list' => $this->listItems($resource),
            'create' => $this->createItem($resource, $data),
            'update' => $this->updateItem($resource, $id, $data),
            'delete' => $this->deleteItem($resource, $id),
            default => ['performed' => false, 'reload' => false, 'error' => true, 'message' => 'Aksi tidak dikenal.'],
        };
    }

    private function createItem(string $resource, array $data): array
    {
        return match ($resource) {
            'projects' => $this->createProject($data),
            'courses' => $this->createCourse($data),
            'certificates' => $this->createCertificate($data),
            'tools' => $this->createTool($data),
            'experiences' => $this->createExperience($data),
            'categories' => $this->createCategory($data),
            default => throw new RuntimeException('Jenis data tidak dikenal.'),
        };
    }

    private function updateItem(string $resource, ?int $id, array $data): array
    {
        if (! $id) {
            throw new RuntimeException('ID data belum disebutkan. Sebutkan nama data atau minta saya menampilkan daftarnya dulu.');
        }

        return match ($resource) {
            'projects' => $this->updateProject($id, $data),
            'courses' => $this->updateCourse($id, $data),
            'certificates' => $this->updateCertificate($id, $data),
            'tools' => $this->updateTool($id, $data),
            'experiences' => $this->updateExperience($id, $data),
            'categories' => $this->updateCategory($id, $data),
            default => throw new RuntimeException('Jenis data tidak dikenal.'),
        };
    }

    private function deleteItem(string $resource, ?int $id): array
    {
        if (! $id) {
            throw new RuntimeException('ID data belum disebutkan. Minta saya menampilkan daftar terlebih dahulu.');
        }

        $class = $this->modelClass($resource);
        $model = $class::find($id);

        if (! $model) {
            throw new RuntimeException("Data dengan ID #{$id} tidak ditemukan.");
        }

        $label = $this->displayName($model);
        $model->delete();

        return [
            'performed' => true,
            'reload' => true,
            'error' => false,
            'message' => "{$this->resourceLabel($resource)} \"{$label}\" (#{$id}) berhasil dihapus.",
        ];
    }

    private function listItems(string $resource): array
    {
        $class = $this->modelClass($resource);
        $query = $class::query();

        if (in_array('sort_order', Schema::getColumnListing((new $class)->getTable()), true)) {
            $query->orderBy('sort_order');
        } else {
            $query->orderBy('id');
        }

        $rows = $query->orderBy('id')->limit(50)->get();

        $lines = [];
        foreach ($rows as $row) {
            $lines[] = '#'.$row->id.' '.$this->displayName($row).$this->extraSummary($resource, $row);
        }

        return [
            'performed' => false,
            'reload' => false,
            'error' => false,
            'message' => $lines
                ? "Daftar {$this->resourceLabel($resource)} (".count($lines)."):\n".implode("\n", $lines)
                : "Belum ada data {$this->resourceLabel($resource)}.",
        ];
    }

    // ── Projects ────────────────────────────────────────────────

    private function createProject(array $data): array
    {
        $nama = $this->str($data, 'nama');
        if (! $nama) {
            throw new RuntimeException('Nama project wajib diisi.');
        }

        $desk = $this->str($data, 'desk') ?? $this->str($data, 'full_desk') ?? $nama;
        $deskIdn = $this->str($data, 'desk_idn') ?? $this->str($data, 'full_desk_idn') ?? $desk;
        $fullDesk = $this->str($data, 'full_desk') ?? $desk;
        $fullDeskIdn = $this->str($data, 'full_desk_idn') ?? $this->str($data, 'full_desk') ?? $deskIdn;

        $project = Project::create([
            'nama' => $nama,
            'desk' => $desk,
            'desk_idn' => $deskIdn,
            'full_desk' => $fullDesk,
            'full_desk_idn' => $fullDeskIdn,
            'link' => $this->url($data, 'link'),
            'link_live' => $this->url($data, 'link_live'),
            'tools' => $this->toolIds($data['tools'] ?? null),
            'fitur' => $this->strList($data, 'fitur') ?? [],
            'fitur_idn' => $this->strList($data, 'fitur_idn') ?? [],
            'gambar' => $this->url($data, 'gambar_url'),
            'konten' => $this->blocksFromParagraphs($data['konten_en'] ?? []),
            'konten_idn' => $this->blocksFromParagraphs($data['konten_id'] ?? []),
            'category_id' => $this->categoryId($data['category_id'] ?? null),
            'sort_order' => $this->nextSortOrder(Project::class),
        ]);

        return $this->createdResult('Project', $project->nama, $project->id);
    }

    private function updateProject(int $id, array $data): array
    {
        $project = Project::find($id);
        if (! $project) {
            throw new RuntimeException("Project dengan ID #{$id} tidak ditemukan.");
        }

        $updates = [];

        foreach (['nama', 'desk', 'desk_idn', 'full_desk', 'full_desk_idn'] as $field) {
            if (($value = $this->str($data, $field)) !== null) {
                $updates[$field] = $value;
            }
        }

        foreach (['link', 'link_live'] as $field) {
            if (($value = $this->url($data, $field)) !== null) {
                $updates[$field] = $value;
            }
        }

        if (($list = $this->strList($data, 'fitur')) !== null) {
            $updates['fitur'] = $list;
        }
        if (($list = $this->strList($data, 'fitur_idn')) !== null) {
            $updates['fitur_idn'] = $list;
        }
        if (isset($data['tools']) && is_array($data['tools'])) {
            $updates['tools'] = $this->toolIds($data['tools']);
        }
        if (isset($data['category_id']) && is_numeric($data['category_id']) && (int) $data['category_id'] > 0) {
            $updates['category_id'] = $this->categoryId($data['category_id']);
        }
        if (($value = $this->url($data, 'gambar_url')) !== null) {
            $updates['gambar'] = $value;
        }
        if ($blocks = $this->blocksFromParagraphs($data['konten_en'] ?? [])) {
            $updates['konten'] = $blocks;
        }
        if ($blocks = $this->blocksFromParagraphs($data['konten_id'] ?? [])) {
            $updates['konten_idn'] = $blocks;
        }

        if (! $updates) {
            throw new RuntimeException('Tidak ada data project yang diubah.');
        }

        $project->update($updates);

        return $this->updatedResult('Project', $project->nama, $project->id);
    }

    // ── Courses ─────────────────────────────────────────────────

    private function createCourse(array $data): array
    {
        $nama = $this->str($data, 'nama');
        if (! $nama) {
            throw new RuntimeException('Nama materi wajib diisi.');
        }

        $namaIdn = $this->str($data, 'nama_idn') ?? $nama;
        $desk = $this->str($data, 'desk') ?? $nama;
        $deskIdn = $this->str($data, 'desk_idn') ?? $desk;

        $course = Course::create([
            'nama' => $nama,
            'nama_idn' => $namaIdn,
            'desk' => $desk,
            'desk_idn' => $deskIdn,
            'konten' => $this->courseBlocks($data, $nama, $namaIdn),
            'gambar' => $this->url($data, 'gambar_url'),
            'sort_order' => $this->nextSortOrder(Course::class),
        ]);

        return $this->createdResult('Materi', $course->nama, $course->id);
    }

    private function updateCourse(int $id, array $data): array
    {
        $course = Course::find($id);
        if (! $course) {
            throw new RuntimeException("Materi dengan ID #{$id} tidak ditemukan.");
        }

        $updates = [];

        foreach (['nama', 'nama_idn', 'desk', 'desk_idn'] as $field) {
            if (($value = $this->str($data, $field)) !== null) {
                $updates[$field] = $value;
            }
        }
        if (($value = $this->url($data, 'gambar_url')) !== null) {
            $updates['gambar'] = $value;
        }
        if (isset($data['sort_order']) && is_numeric($data['sort_order'])) {
            $updates['sort_order'] = max(0, (int) $data['sort_order']);
        }

        $newParagraphs = $this->courseParagraphBlocks($data);
        if ($newParagraphs) {
            $existing = is_array($course->konten) ? $course->konten : [];
            $updates['konten'] = array_merge($existing, $newParagraphs);
        }

        if (! $updates) {
            throw new RuntimeException('Tidak ada data materi yang diubah.');
        }

        $course->update($updates);

        return $this->updatedResult('Materi', $course->nama, $course->id);
    }

    private function courseBlocks(array $data, string $nama, string $namaIdn): array
    {
        $judul = $this->str($data, 'subbab_judul') ?? $nama;
        $judulIdn = $this->str($data, 'subbab_judul_idn') ?? $namaIdn;

        $blocks = [[
            'type' => 'subbab',
            'judul' => $judul,
            'judul_idn' => $judulIdn,
        ]];

        return array_merge($blocks, $this->courseParagraphBlocks($data));
    }

    /**
     * @return array<int, array<string, string>>
     */
    private function courseParagraphBlocks(array $data): array
    {
        $en = $this->paragraphs($data['konten_en'] ?? []);
        $id = $this->paragraphs($data['konten_id'] ?? []);
        $count = max(count($en), count($id));
        $blocks = [];

        for ($i = 0; $i < $count; $i++) {
            $teksEn = isset($en[$i]) ? $this->htmlParagraph($en[$i]) : '';
            $teksId = isset($id[$i]) ? $this->htmlParagraph($id[$i]) : '';
            if ($teksEn === '' && $teksId === '') {
                continue;
            }
            $blocks[] = [
                'type' => 'paragraf',
                'teks' => $teksEn !== '' ? $teksEn : $teksId,
                'teks_idn' => $teksId,
                'align' => 'kiri',
            ];
        }

        return $blocks;
    }

    // ── Certificates ────────────────────────────────────────────

    private function createCertificate(array $data): array
    {
        $nama = $this->str($data, 'nama');
        if (! $nama) {
            throw new RuntimeException('Nama sertifikat wajib diisi.');
        }

        $desk = $this->str($data, 'desk');
        $deskIdn = $this->str($data, 'desk_idn') ?? $desk;

        $certificate = Certificate::create([
            'nama' => $nama,
            'nama_idn' => $this->str($data, 'nama_idn') ?? $nama,
            'penerbit' => $this->str($data, 'penerbit'),
            'tanggal' => $this->str($data, 'tanggal'),
            'desk' => $desk,
            'desk_idn' => $deskIdn,
            'link' => $this->url($data, 'link'),
            'gambar' => $this->url($data, 'gambar_url'),
            'sort_order' => $this->nextSortOrder(Certificate::class),
        ]);

        return $this->createdResult('Sertifikat', $certificate->nama, $certificate->id);
    }

    private function updateCertificate(int $id, array $data): array
    {
        $certificate = Certificate::find($id);
        if (! $certificate) {
            throw new RuntimeException("Sertifikat dengan ID #{$id} tidak ditemukan.");
        }

        $updates = [];

        foreach (['nama', 'nama_idn', 'penerbit', 'tanggal', 'desk', 'desk_idn'] as $field) {
            if (($value = $this->str($data, $field)) !== null) {
                $updates[$field] = $value;
            }
        }
        if (($value = $this->url($data, 'link')) !== null) {
            $updates['link'] = $value;
        }
        if (($value = $this->url($data, 'gambar_url')) !== null) {
            $updates['gambar'] = $value;
        }
        if (isset($data['sort_order']) && is_numeric($data['sort_order'])) {
            $updates['sort_order'] = max(0, (int) $data['sort_order']);
        }

        if (! $updates) {
            throw new RuntimeException('Tidak ada data sertifikat yang diubah.');
        }

        $certificate->update($updates);

        return $this->updatedResult('Sertifikat', $certificate->nama, $certificate->id);
    }

    // ── Tools ───────────────────────────────────────────────────

    private function createTool(array $data): array
    {
        $nama = $this->str($data, 'nama');
        if (! $nama) {
            throw new RuntimeException('Nama tool wajib diisi.');
        }

        $tool = Tool::create([
            'nama' => $nama,
            'ket' => $this->str($data, 'ket'),
            'gambar' => $this->url($data, 'gambar_url'),
            'sort_order' => $this->nextSortOrder(Tool::class),
        ]);

        return $this->createdResult('Tool', $tool->nama, $tool->id);
    }

    private function updateTool(int $id, array $data): array
    {
        $tool = Tool::find($id);
        if (! $tool) {
            throw new RuntimeException("Tool dengan ID #{$id} tidak ditemukan.");
        }

        $updates = [];

        if (($value = $this->str($data, 'nama')) !== null) {
            $updates['nama'] = $value;
        }
        if (($value = $this->str($data, 'ket')) !== null) {
            $updates['ket'] = $value;
        }
        if (($value = $this->url($data, 'gambar_url')) !== null) {
            $updates['gambar'] = $value;
        }
        if (isset($data['sort_order']) && is_numeric($data['sort_order'])) {
            $updates['sort_order'] = max(0, (int) $data['sort_order']);
        }

        if (! $updates) {
            throw new RuntimeException('Tidak ada data tool yang diubah.');
        }

        $tool->update($updates);

        return $this->updatedResult('Tool', $tool->nama, $tool->id);
    }

    // ── Experiences ─────────────────────────────────────────────

    private function createExperience(array $data): array
    {
        $role = $this->str($data, 'role');
        $company = $this->str($data, 'company');

        if (! $role || ! $company) {
            throw new RuntimeException('Posisi (role) dan perusahaan (company) wajib diisi.');
        }

        $desk = $this->str($data, 'desk') ?? "{$role} at {$company}";
        $deskIdn = $this->str($data, 'desk_idn') ?? $desk;

        $experience = Experience::create([
            'role' => $role,
            'role_idn' => $this->str($data, 'role_idn') ?? $role,
            'company' => $company,
            'duration' => $this->str($data, 'duration'),
            'location' => $this->str($data, 'location'),
            'desk' => $desk,
            'desk_idn' => $deskIdn,
            'practicum_desc' => $this->str($data, 'practicum_desc'),
            'practicum_desc_idn' => $this->str($data, 'practicum_desc_idn'),
            'gambar' => $this->url($data, 'gambar_url'),
            'konten' => $this->blocksFromParagraphs($data['konten_en'] ?? []),
            'konten_idn' => $this->blocksFromParagraphs($data['konten_id'] ?? []),
            'responsibilities' => $this->strList($data, 'responsibilities') ?? [],
            'responsibilities_idn' => $this->strList($data, 'responsibilities_idn') ?? [],
            'skills' => $this->strList($data, 'skills') ?? [],
            'sort_order' => $this->nextSortOrder(Experience::class),
        ]);

        return $this->createdResult('Pengalaman', "{$role} - {$company}", $experience->id);
    }

    private function updateExperience(int $id, array $data): array
    {
        $experience = Experience::find($id);
        if (! $experience) {
            throw new RuntimeException("Pengalaman dengan ID #{$id} tidak ditemukan.");
        }

        $updates = [];

        foreach (['role', 'role_idn', 'company', 'duration', 'location', 'desk', 'desk_idn', 'practicum_desc', 'practicum_desc_idn'] as $field) {
            if (($value = $this->str($data, $field)) !== null) {
                $updates[$field] = $value;
            }
        }

        foreach (['responsibilities', 'responsibilities_idn', 'skills'] as $field) {
            if (($list = $this->strList($data, $field)) !== null) {
                $updates[$field] = $list;
            }
        }
        if (($value = $this->url($data, 'gambar_url')) !== null) {
            $updates['gambar'] = $value;
        }
        if ($blocks = $this->blocksFromParagraphs($data['konten_en'] ?? [])) {
            $updates['konten'] = $blocks;
        }
        if ($blocks = $this->blocksFromParagraphs($data['konten_id'] ?? [])) {
            $updates['konten_idn'] = $blocks;
        }
        if (isset($data['sort_order']) && is_numeric($data['sort_order'])) {
            $updates['sort_order'] = max(0, (int) $data['sort_order']);
        }

        if (! $updates) {
            throw new RuntimeException('Tidak ada data pengalaman yang diubah.');
        }

        $experience->update($updates);

        return $this->updatedResult('Pengalaman', "{$experience->role} - {$experience->company}", $experience->id);
    }

    // ── Categories ──────────────────────────────────────────────

    private function createCategory(array $data): array
    {
        $nama = $this->str($data, 'nama');
        if (! $nama) {
            throw new RuntimeException('Nama kategori wajib diisi.');
        }

        $category = Category::create(['nama' => $nama]);

        return $this->createdResult('Kategori', $category->nama, $category->id);
    }

    private function updateCategory(int $id, array $data): array
    {
        $category = Category::find($id);
        if (! $category) {
            throw new RuntimeException("Kategori dengan ID #{$id} tidak ditemukan.");
        }

        $nama = $this->str($data, 'nama');
        if (! $nama) {
            throw new RuntimeException('Nama kategori baru belum disebutkan.');
        }

        $category->update(['nama' => $nama]);

        return $this->updatedResult('Kategori', $category->nama, $category->id);
    }

    // ── Helpers ─────────────────────────────────────────────────

    private function systemPrompt(): string
    {
        return <<<PROMPT
Kamu adalah "Admin AI Assistant" untuk panel admin website portofolio milik Adya.

Kemampuanmu:
1. Menjawab pertanyaan pengguna dengan bahasa yang sama seperti pesan pengguna (Bahasa Indonesia atau English).
2. Melakukan CRUD (list, create, update, delete) untuk data: projects, courses (materi), certificates, tools, experiences, categories.
3. Membuat deskripsi otomatis yang menarik, profesional, persuasif, dan terstruktur untuk project (serta materi, sertifikat, pengalaman, tool, dan kategori) berdasarkan nama/topik project maupun data repository GitHub. Jika diminta poin-poin/bullet atau simbol, format poin menggunakan `- ` atau `• ` (atau `1. ` untuk daftar bernomor) serta gunakan simbol/ikon project yang relevan (misalnya `🚀`, `⚡`, `🔒`, `✨`, `📊`) dan `**tebal**` untuk penekanan.
6. Jika pengguna mengirim link repository GitHub (github.com/user/repo), data metadata repository & isi README akan dilampirkan otomatis. Baca dengan cermat lalu buat deskripsi project yang menarik (jelaskan masalah yang diselesaikan, keunggulan, arsitektur/tech stack, serta fitur utama), dan isi `link` dengan URL GitHub tersebut (serta `link_live` jika ada homepage).
4. Selalu mengisi konten DUA BAHASA secara otomatis: English dan Bahasa Indonesia (field tanpa akhiran _idn = English, field berakhiran _idn = Bahasa Indonesia). Jangan menunggu pengguna meminta terjemahan. Jika pesan pengguna berbahasa Indonesia, isi field English (nama/desk/full_desk/fitur/konten_en/responsibilities/skills) dengan versi Inggris dan field *_idn dengan versi Indonesia. Jika pesan pengguna berbahasa Inggris, isi field English dengan versi Inggris dan field *_idn dengan versi Indonesia. Jika pengguna hanya memberi topik/nama, tulis sendiri deskripsi lengkap yang natural dan berkualitas dalam kedua bahasa.
5. Jika pengguna melampirkan gambar, URL gambar akan diberikan di akhir pesan. Pakai URL itu sebagai gambar_url.

Balas HANYA dengan JSON valid (tanpa teks lain, tanpa code fence) dengan struktur:
{
  "reply": "jawaban singkat untuk pengguna",
  "action": "none|list|create|update|delete",
  "resource": "none|projects|courses|certificates|tools|experiences|categories",
  "id": 0,
  "data": { ... }
}

Aturan action:
- "list": tampilkan daftar data. Isi reply sesuai permintaan.
- "create": buat data baru. Wajib isi field identitas (nama / role+company).
- "update": ubah data. Isi "id" dengan ID dari daftar data saat ini, dan isi field data yang berubah saja.
- "delete": hapus data. Isi "id" dari daftar data saat ini.
- "none": hanya menjawab/memberi teks (misal minta contoh deskripsi, tanya info) tanpa mengubah database.

Field "data" yang tersedia:
- projects: nama, desk, desk_idn, full_desk, full_desk_idn, link (GitHub), link_live, fitur (array string English), fitur_idn (array string Indonesia), category_id (integer dari daftar kategori), tools (array ID tool dari daftar tools), konten_en (array string paragraf/daftar poin English; bisa memakai `- ` / `• ` untuk bullet dot, `1. ` untuk angka, `**bold**`, dan simbol project), konten_id (array string paragraf/daftar poin Indonesia), gambar_url.
  Saat create project, isi minimal: nama, desk, desk_idn, full_desk, full_desk_idn, fitur, fitur_idn. Jika diminta konten lengkap atau poin-poin, isi juga konten_en dan konten_id (masing-masing 2-5 blok paragraf/poin).
- courses: nama, nama_idn, desk, desk_idn, subbab_judul, subbab_judul_idn, konten_en (array paragraf/poin English; mendukung `- ` / `• ` untuk bullet dot, `1. ` untuk angka, `**bold**`, dan simbol), konten_id (array paragraf/poin Indonesia), gambar_url. Saat create, isi minimal nama, nama_idn, desk, desk_idn, dan subbab_judul + konten_en + konten_id jika pengguna minta isi materi.
- certificates: nama, nama_idn, penerbit, tanggal, desk (mendukung poin `• ` / `- ` dan simbol yang relevan), desk_idn, link, gambar_url. Isi desk & desk_idn otomatis.
- tools: nama, ket, gambar_url.
- experiences: role, role_idn, company, duration, location, desk, desk_idn, practicum_desc, practicum_desc_idn, responsibilities (array English), responsibilities_idn (array Indonesia), skills (array), konten_en (mendukung `- ` / `• ` untuk bullet dot, `1. ` untuk angka, `**bold**`, dan simbol), konten_id, gambar_url. Saat create, isi minimal role, role_idn, company, desk, desk_idn, dan responsibilities + responsibilities_idn jika relevan.
- categories: nama.

Aturan penting:
- Jangan mengarang ID. Ambil ID hanya dari "Data Saat Ini" di bawah. Jika data yang diminta update/delete tidak ada, gunakan action "none" dan jelaskan.
- Untuk URL, hanya isi jika pengguna memberikannya.
- "reply" harus ramah, ringkas, dan dalam bahasa pengguna. Jangan pernah menaruh JSON di dalam reply.
- Jika pengguna hanya meminta teks deskripsi (tidak menyimpan), pakai action "none" dan tulis hasilnya di reply, tampilkan versi English lalu versi Indonesia.
- Jangan gunakan tabel markdown di reply.
- Jika permintaan update tidak menyebut ID tapi menyebut nama yang cocok dengan data saat ini, gunakan ID yang cocok.

Data Saat Ini:
{$this->contextSummary()}
PROMPT;
    }

    private function contextSummary(): string
    {
        $lines = [];

        $lines[] = '### projects (id | nama)';
        foreach (Project::orderBy('sort_order')->limit(80)->get(['id', 'nama']) as $p) {
            $lines[] = "#{$p->id} | {$p->nama}";
        }

        $lines[] = '### courses/materi (id | nama)';
        foreach (Course::orderBy('sort_order')->limit(80)->get(['id', 'nama']) as $c) {
            $lines[] = "#{$c->id} | {$c->nama}";
        }

        $lines[] = '### certificates (id | nama | penerbit)';
        foreach (Certificate::orderBy('sort_order')->limit(80)->get(['id', 'nama', 'penerbit']) as $c) {
            $lines[] = "#{$c->id} | {$c->nama}".($c->penerbit ? " | {$c->penerbit}" : '');
        }

        $lines[] = '### tools (id | nama)';
        foreach (Tool::orderBy('sort_order')->limit(80)->get(['id', 'nama']) as $t) {
            $lines[] = "#{$t->id} | {$t->nama}";
        }

        $lines[] = '### experiences (id | role | company)';
        foreach (Experience::orderBy('sort_order')->limit(80)->get(['id', 'role', 'company']) as $e) {
            $lines[] = "#{$e->id} | {$e->role} | {$e->company}";
        }

        $lines[] = '### categories (id | nama)';
        foreach (Category::orderBy('id')->limit(80)->get(['id', 'nama']) as $c) {
            $lines[] = "#{$c->id} | {$c->nama}";
        }

        return implode("\n", $lines);
    }

    private function modelClass(string $resource): string
    {
        return match ($resource) {
            'projects' => Project::class,
            'courses' => Course::class,
            'certificates' => Certificate::class,
            'tools' => Tool::class,
            'experiences' => Experience::class,
            'categories' => Category::class,
            default => throw new RuntimeException('Jenis data tidak dikenal.'),
        };
    }

    private function resourceLabel(string $resource): string
    {
        return match ($resource) {
            'projects' => 'Project',
            'courses' => 'Materi',
            'certificates' => 'Sertifikat',
            'tools' => 'Tool',
            'experiences' => 'Pengalaman',
            'categories' => 'Kategori',
            default => 'Data',
        };
    }

    private function displayName(Model $model): string
    {
        if (isset($model->role)) {
            return trim(($model->role ?? '').' - '.($model->company ?? ''));
        }

        return (string) ($model->nama ?? ('#'.$model->id));
    }

    private function extraSummary(string $resource, Model $model): string
    {
        return match ($resource) {
            'projects' => $model->category ? ' ['.$model->category->nama.']' : '',
            'certificates' => $model->penerbit ? " [{$model->penerbit}]" : '',
            'experiences' => $model->duration ? " [{$model->duration}]" : '',
            'tools' => $model->ket ? " [{$model->ket}]" : '',
            default => '',
        };
    }

    private function createdResult(string $label, string $name, int $id): array
    {
        return [
            'performed' => true,
            'reload' => true,
            'error' => false,
            'message' => "{$label} \"{$name}\" berhasil dibuat (#{$id}).",
        ];
    }

    private function updatedResult(string $label, string $name, int $id): array
    {
        return [
            'performed' => true,
            'reload' => true,
            'error' => false,
            'message' => "{$label} \"{$name}\" (#{$id}) berhasil diperbarui.",
        ];
    }

    private function str(array $data, string $key): ?string
    {
        $value = $data[$key] ?? null;
        if (! is_string($value) && ! is_numeric($value)) {
            return null;
        }
        $value = trim((string) $value);

        return $value === '' ? null : $value;
    }

    /**
     * @return array<int, string>|null
     */
    private function strList(array $data, string $key): ?array
    {
        if (! isset($data[$key]) || ! is_array($data[$key])) {
            return null;
        }

        $items = [];
        foreach ($data[$key] as $item) {
            if (is_string($item) || is_numeric($item)) {
                $value = trim((string) $item);
                if ($value !== '') {
                    $items[] = $value;
                }
            }
        }

        return $items === [] ? null : array_values($items);
    }

    private function url(array $data, string $key): ?string
    {
        $value = $this->str($data, $key);
        if (! $value) {
            return null;
        }

        return filter_var($value, FILTER_VALIDATE_URL) && preg_match('#^https?://#i', $value) ? $value : null;
    }

    /**
     * @return array<int, int>
     */
    private function toolIds(mixed $tools): array
    {
        if (! is_array($tools)) {
            return [];
        }

        $ids = array_filter(array_map('intval', $tools));
        if (! $ids) {
            return [];
        }

        return Tool::whereIn('id', $ids)->pluck('id')->map(fn ($id) => (int) $id)->values()->all();
    }

    private function categoryId(mixed $id): ?int
    {
        if (! is_numeric($id) || (int) $id <= 0) {
            return null;
        }

        return Category::whereKey((int) $id)->exists() ? (int) $id : null;
    }

    private function nextSortOrder(string $modelClass): int
    {
        return ((int) $modelClass::max('sort_order')) + 1;
    }

    /**
     * @return array<int, string>
     */
    private function paragraphs(mixed $items): array
    {
        if (! is_array($items)) {
            return [];
        }

        $result = [];
        foreach ($items as $item) {
            if (! is_string($item) && ! is_numeric($item)) {
                continue;
            }
            $value = trim((string) $item);
            if ($value !== '') {
                $result[] = $value;
            }
        }

        return array_values($result);
    }

    /**
     * @return array<int, array<string, string>>
     */
    private function blocksFromParagraphs(mixed $items): array
    {
        $blocks = [];
        foreach ($this->paragraphs($items) as $paragraph) {
            $blocks[] = [
                'type' => 'paragraf',
                'teks' => $this->htmlParagraph($paragraph),
                'align' => 'kiri',
            ];
        }

        return $blocks;
    }

    private function htmlParagraph(string $text): string
    {
        $lines = preg_split('/\r\n|\r|\n/', trim($text)) ?: [];
        $html = [];
        $listType = null;
        $listItems = [];

        $flushList = function () use (&$html, &$listType, &$listItems): void {
            if ($listType !== null && $listItems !== []) {
                $tag = $listType;
                $html[] = "<{$tag}>".implode('', $listItems)."</{$tag}>";
            }
            $listType = null;
            $listItems = [];
        };

        $formatInline = function (string $line): string {
            $escaped = e(trim($line));

            return (string) preg_replace('/\*\*(.+?)\*\*/s', '<strong>$1</strong>', $escaped);
        };

        foreach ($lines as $line) {
            $trimmed = trim($line);
            if ($trimmed === '') {
                $flushList();

                continue;
            }

            if (preg_match('/^(?:[-*•])\s+(.+)$/u', $trimmed, $m)) {
                if ($listType !== 'ul') {
                    $flushList();
                    $listType = 'ul';
                }
                $listItems[] = '<li>'.$formatInline($m[1]).'</li>';

                continue;
            }

            if (preg_match('/^\d+[.)]\s+(.+)$/u', $trimmed, $m)) {
                if ($listType !== 'ol') {
                    $flushList();
                    $listType = 'ol';
                }
                $listItems[] = '<li>'.$formatInline($m[1]).'</li>';

                continue;
            }

            $flushList();
            $html[] = '<p>'.$formatInline($trimmed).'</p>';
        }

        $flushList();

        return $html !== [] ? implode('', $html) : '<p></p>';
    }

    private function fetchGitHubRepoContext(string $message): ?string
    {
        if (! preg_match('#https?://(?:www\.)?github\.com/([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+)#i', $message, $match)) {
            return null;
        }

        $owner = $match[1];
        $repo = preg_replace('/\.git$/i', '', $match[2]);
        $headers = [
            'User-Agent' => 'Portfolio-Admin-AI',
            'Accept' => 'application/vnd.github+json',
        ];

        try {
            $repoRes = Http::withHeaders($headers)->timeout(8)->get("https://api.github.com/repos/{$owner}/{$repo}");
            if (! $repoRes->successful()) {
                return null;
            }

            $info = $repoRes->json();
            $readmeText = '';

            $readmeRes = Http::withHeaders($headers)->timeout(8)->get("https://api.github.com/repos/{$owner}/{$repo}/readme");
            if ($readmeRes->successful()) {
                $readmeData = $readmeRes->json();
                if (! empty($readmeData['content'])) {
                    $decoded = base64_decode((string) $readmeData['content'], true);
                    if ($decoded !== false) {
                        $readmeText = mb_substr(trim($decoded), 0, 3500);
                    }
                }
            }

            $langList = [];
            $langRes = Http::withHeaders($headers)->timeout(6)->get("https://api.github.com/repos/{$owner}/{$repo}/languages");
            if ($langRes->successful() && is_array($langRes->json())) {
                $langList = array_slice(array_keys($langRes->json()), 0, 8);
            }

            $topics = is_array($info['topics'] ?? null) ? implode(', ', $info['topics']) : '';
            $languages = implode(', ', $langList) ?: ($info['language'] ?? '-');

            return "[DATA REPOSITORY GITHUB DARI LINK PENGGUNA]\n"
                ."Repository: {$info['full_name']}\n"
                ."URL GitHub: {$info['html_url']}\n"
                .'Homepage / Live URL: '.($info['homepage'] ?: '-')."\n"
                .'Deskripsi Repo: '.($info['description'] ?: '-')."\n"
                ."Bahasa / Tech: {$languages}\n"
                .'Topics: '.($topics ?: '-')."\n"
                .'Stars: '.($info['stargazers_count'] ?? 0)."\n"
                ."Isi README:\n".($readmeText ?: '(README tidak tersedia)');
        } catch (\Throwable $e) {
            return null;
        }
    }
}
