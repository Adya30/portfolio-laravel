<?php

use App\Http\Controllers\Admin\AdminAiController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\CertificateController;
use App\Http\Controllers\Admin\CourseController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ExperienceController;
use App\Http\Controllers\Admin\ProfileController;
use App\Http\Controllers\Admin\ProjectController;
use App\Http\Controllers\Admin\ToolController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\TwoFactorLoginController;
use App\Http\Controllers\LandingController;
use App\Http\Middleware\EnsureMateriRoleAccess;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Route;

Route::get('/', [LandingController::class, 'index'])->name('landing');

Route::get('/sitemap.xml', [LandingController::class, 'sitemap'])->name('sitemap');
Route::get('/robots.txt', function () {
    $content = "User-agent: *\n"
        ."Allow: /\n"
        ."Allow: /storage/\n"
        ."Disallow: /admin\n"
        ."Disallow: /login\n"
        ."Disallow: /2fa\n"
        ."Disallow: /logout\n\n"
        ."# Sitemap\n"
        .'Sitemap: '.url('/sitemap.xml')."\n";

    return response($content, 200, [
        'Content-Type' => 'text/plain',
        'Cache-Control' => 'public, max-age=86400',
    ]);
})->name('robots');

Route::get('/course', [LandingController::class, 'courseIndex'])->name('course.index');
Route::get('/course/{course}', [LandingController::class, 'showCourse'])->name('course.show');
Route::get('/course/{course}/{subbabSlug}', [LandingController::class, 'showSubbab'])->name('course.subbab');

Route::get('/project/{project}', [LandingController::class, 'showProject'])->name('project.show');
Route::get('/experience/{experience}', [LandingController::class, 'showExperience'])->name('experience.show');
Route::get('/certificate/{certificate}', [LandingController::class, 'showCertificate'])->name('certificate.show');
Route::get('/api/github-contributions/{year?}', [LandingController::class, 'githubContributions'])->name('api.github-contributions');

Route::middleware('guest')->group(function () {
    Route::get('/login', [LoginController::class, 'showLoginForm'])->name('login');
    Route::post('/login', [LoginController::class, 'login'])->middleware('throttle:login')->name('login.attempt');

    Route::get('/2fa', [TwoFactorLoginController::class, 'showForm'])->name('2fa.form');
    Route::post('/2fa', [TwoFactorLoginController::class, 'verify'])->name('2fa.verify');
});

Route::post('/logout', [LoginController::class, 'logout'])->middleware('auth')->name('logout');

Route::middleware(['auth', EnsureMateriRoleAccess::class, 'prevent-back-history', 'throttle:120,1'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

    Route::post('projects/reorder', [ProjectController::class, 'reorder'])->name('projects.reorder');
    Route::post('projects/upload-image', [ProjectController::class, 'uploadBlockImage'])->name('projects.upload-image');
    Route::post('tools/reorder', [ToolController::class, 'reorder'])->name('tools.reorder');
    Route::post('certificates/reorder', [CertificateController::class, 'reorder'])->name('certificates.reorder');
    Route::post('experiences/reorder', [ExperienceController::class, 'reorder'])->name('experiences.reorder');
    Route::post('experiences/upload-image', [ExperienceController::class, 'uploadBlockImage'])->name('experiences.upload-image');
    Route::post('courses/reorder', [CourseController::class, 'reorder'])->name('courses.reorder');
    Route::post('courses/upload-image', [CourseController::class, 'uploadBlockImage'])->name('courses.upload-image');
    Route::post('courses/{course}/subbab/reorder', [CourseController::class, 'reorderSubbab'])->name('courses.subbab.reorder');
    Route::get('courses/{course}/subbab/{blockIndex}', [CourseController::class, 'showSubbabRedirect'])->name('courses.subbab.show');
    Route::get('courses/{course}/subbab/{blockIndex}/edit', [CourseController::class, 'editSubbab'])->name('courses.subbab.edit');
    Route::put('courses/{course}/subbab/{blockIndex}', [CourseController::class, 'updateSubbab'])->name('courses.subbab.update');
    Route::post('courses/{course}/subbab', [CourseController::class, 'storeSubbab'])->name('courses.subbab.store');
    Route::delete('courses/{course}/subbab/{blockIndex}', [CourseController::class, 'destroySubbab'])->name('courses.subbab.destroy');

    Route::resource('users', UserController::class);
    Route::resource('categories', CategoryController::class);
    Route::resource('courses', CourseController::class);
    Route::resource('projects', ProjectController::class);
    Route::resource('tools', ToolController::class);
    Route::resource('certificates', CertificateController::class);
    Route::resource('experiences', ExperienceController::class);

    Route::post('ai/chat', [AdminAiController::class, 'chat'])->name('ai.chat');
    Route::post('ai/upload-image', [AdminAiController::class, 'upload'])->name('ai.upload-image');

    Route::get('profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::put('profile', [ProfileController::class, 'update'])->name('profile.update');

    Route::get('profile/2fa/setup', [ProfileController::class, 'showTwoFactorSetup'])->name('profile.2fa.setup');
    Route::post('profile/2fa/enable', [ProfileController::class, 'enableTwoFactor'])->name('profile.2fa.enable');
    Route::post('profile/2fa/disable', [ProfileController::class, 'disableTwoFactor'])->name('profile.2fa.disable');

    Route::get('clear-cache', function () {
        Artisan::call('view:clear');
        Artisan::call('cache:clear');
        Artisan::call('route:clear');
        Artisan::call('config:clear');

        return redirect()->route('admin.dashboard')->with('success', 'Semua cache (View, Route, Config) berhasil dibersihkan!');
    })->name('clear-cache');
});
