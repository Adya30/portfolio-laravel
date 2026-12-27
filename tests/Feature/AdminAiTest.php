<?php

use App\Http\Controllers\Admin\AdminAiController;
use App\Models\User;
use App\Services\AdminAiAssistant;
use Illuminate\Http\UploadedFile;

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
