<?php

use App\Http\Controllers\Admin\AdminAiController;
use App\Models\Project;
use App\Models\User;
use App\Services\AdminAiAssistant;
use App\Services\GeminiService;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;

test('admin can upload an image for AI chat', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $fakeUrl = 'https://res.cloudinary.com/test-cloud/image/upload/ai/sample.webp';

    $controller = Mockery::mock(AdminAiController::class)->makePartial()->shouldAllowMockingProtectedMethods();
    $controller->shouldReceive('uploadImage')->once()->andReturn($fakeUrl);
    $this->app->instance(AdminAiController::class, $controller);

    $webp = base64_decode('UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoBAAEAAwA0JaQAA3AA/vuUAAA=');

    $this->actingAs($admin)
        ->post(route('admin.ai.upload-image'), [
            'gambar' => UploadedFile::fake()->createWithContent('photo.webp', $webp),
        ], ['Accept' => 'application/json'])
        ->assertOk()
        ->assertJson(['url' => $fakeUrl]);
});

test('admin can send AI chat message with uploaded image_url', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    $assistant = Mockery::mock(AdminAiAssistant::class);
    $assistant->shouldReceive('handle')
        ->once()
        ->with('Buatkan project baru dari foto ini', [], 'https://res.cloudinary.com/test-cloud/image/upload/ai/sample.webp')
        ->andReturn([
            'performed' => true,
            'reload' => true,
            'reply' => 'Project berhasil dibuat!',
            'message' => 'Project berhasil dibuat!',
            'error' => false,
        ]);
    $this->app->instance(AdminAiAssistant::class, $assistant);

    $this->actingAs($admin)
        ->postJson(route('admin.ai.chat'), [
            'message' => 'Buatkan project baru dari foto ini',
            'image_url' => 'https://res.cloudinary.com/test-cloud/image/upload/ai/sample.webp',
            'history' => [],
        ])
        ->assertOk()
        ->assertJson([
            'performed' => true,
            'reload' => true,
            'reply' => 'Project berhasil dibuat!',
        ]);
});

test('admin AI assistant reads GitHub repository link and README to generate project description', function () {
    Http::fake([
        'api.github.com/repos/Adya30/demo-app' => Http::response([
            'full_name' => 'Adya30/demo-app',
            'html_url' => 'https://github.com/Adya30/demo-app',
            'homepage' => 'https://demo.adya.my.id',
            'description' => 'Smart portfolio CMS built with Laravel and React.',
            'language' => 'PHP',
            'topics' => ['laravel', 'react', 'inertia'],
            'stargazers_count' => 12,
        ]),
        'api.github.com/repos/Adya30/demo-app/readme' => Http::response([
            'content' => base64_encode("# Demo App\nA modular web platform with AI assistant and SEO."),
        ]),
        'api.github.com/repos/Adya30/demo-app/languages' => Http::response([
            'PHP' => 50000,
            'JavaScript' => 30000,
        ]),
    ]);

    $gemini = Mockery::mock(GeminiService::class);
    $gemini->shouldReceive('generateJson')
        ->once()
        ->withArgs(function (string $system, string $userPrompt) {
            return str_contains($userPrompt, 'Adya30/demo-app')
                && str_contains($userPrompt, 'Smart portfolio CMS built with Laravel and React.')
                && str_contains($userPrompt, 'A modular web platform with AI assistant and SEO.')
                && str_contains($userPrompt, 'PHP, JavaScript');
        })
        ->andReturn([
            'reply' => 'Deskripsi menarik berhasil dibuat dari repo GitHub!',
            'action' => 'none',
            'resource' => 'none',
            'data' => [],
        ]);
    $gemini->shouldReceive('lastModel')->andReturn('gemini-2.5-flash');

    $assistant = new AdminAiAssistant($gemini);
    $result = $assistant->handle('Buatkan deskripsi menarik dari https://github.com/Adya30/demo-app');

    expect($result['reply'])->toBe('Deskripsi menarik berhasil dibuat dari repo GitHub!');
});

it('formats bullet dots, numbered lists, bold text, and symbols into rich HTML blocks for projects, courses, and experiences', function () {
    $project = Project::create([
        'nama' => 'Agris',
        'slug' => 'agris',
        'desk' => 'Smart agriculture',
        'desk_idn' => 'Pertanian pintar',
    ]);

    $gemini = Mockery::mock(GeminiService::class);
    $gemini->shouldReceive('generateJson')
        ->once()
        ->andReturn([
            'reply' => 'Deskripsi Agris diperbarui dengan poin-poin.',
            'action' => 'update',
            'resource' => 'projects',
            'id' => $project->id,
            'data' => [
                'konten_en' => [
                    "🚀 **Key Highlights**\n- Real-time crop monitoring\n• Automated irrigation alerts",
                ],
                'konten_id' => [
                    "🚀 **Fitur Unggulan**\n1. Pemantauan tanaman real-time\n2. Peringatan irigasi otomatis",
                ],
            ],
        ]);
    $gemini->shouldReceive('lastModel')->andReturn('gemini-2.5-flash');

    $assistant = new AdminAiAssistant($gemini);
    $result = $assistant->handle('Buat poin fitur unggulan untuk agris');

    $project->refresh();

    expect($result['result']['performed'])->toBeTrue()
        ->and($project->konten[0]['teks'])->toContain('<p>🚀 <strong>Key Highlights</strong></p>')
        ->and($project->konten[0]['teks'])->toContain('<ul><li>Real-time crop monitoring</li><li>Automated irrigation alerts</li></ul>')
        ->and($project->konten_idn[0]['teks'])->toContain('<ol><li>Pemantauan tanaman real-time</li><li>Peringatan irigasi otomatis</li></ol>');
});
