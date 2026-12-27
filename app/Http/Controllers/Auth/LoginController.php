<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class LoginController extends Controller
{
    protected const MAX_ATTEMPTS = 5;

    protected const BASE_DECAY_SECONDS = 60;

    protected const MAX_DECAY_SECONDS = 1800;

    public function showLoginForm(): InertiaResponse|RedirectResponse
    {
        if (Auth::check()) {
            /** @var User|null $user */
            $user = Auth::user();

            return redirect()->route($user?->isMateriOnly() ? 'admin.courses.index' : 'admin.dashboard');
        }

        return Inertia::render('Auth/Login', [
            'seo' => ['title' => 'Login - Adya Portfolio'],
        ]);
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ], $this->validationMessages(), [
            'email' => 'Email',
            'password' => 'Password',
        ]);

        $throttleKey = $this->throttleKey($request);

        if (RateLimiter::tooManyAttempts($throttleKey, self::MAX_ATTEMPTS)) {
            $seconds = RateLimiter::availableIn($throttleKey);
            $label = $seconds >= 60 ? ceil($seconds / 60).' menit' : $seconds.' detik';

            return back()->withErrors([
                'email' => 'Terlalu banyak percobaan login. Silakan coba lagi dalam '.$label.'.',
            ])->onlyInput('email');
        }

        if (Auth::attempt($credentials, $request->boolean('remember'))) {
            RateLimiter::clear($throttleKey);

            $user = Auth::user();

            if ($user->hasTwoFactorEnabled()) {
                // Generate signed URL for 2FA verification
                $twoFaUrl = TwoFactorLoginController::generateSignedUrl($user->id);

                Auth::logout();

                return redirect($twoFaUrl);
            }

            $request->session()->regenerate();

            return redirect()->route($user->isMateriOnly() ? 'admin.courses.index' : 'admin.dashboard');
        }

        $attempts = RateLimiter::attempts($throttleKey);
        $decay = min(
            self::BASE_DECAY_SECONDS * (2 ** $attempts),
            self::MAX_DECAY_SECONDS
        );
        RateLimiter::hit($throttleKey, $decay);

        return back()->withErrors([
            'email' => 'Email atau password salah.',
        ])->onlyInput('email');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }

    private function throttleKey(Request $request): string
    {
        return 'login|'.Str::lower((string) $request->input('email')).'|'.$request->ip();
    }
}
