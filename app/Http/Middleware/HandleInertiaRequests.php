<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $prof = profile();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'is_admin' => $user->isAdmin(),
                    'is_materi_only' => $user->isMateriOnly(),
                    'has_two_factor' => $user->hasTwoFactorEnabled(),
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
            'profile' => fn () => $prof ? [
                'name' => $prof->name,
                'role_title' => $prof->role_title,
                'role_title_idn' => $prof->role_title_idn,
                'tagline' => $prof->tagline,
                'tagline_idn' => $prof->tagline_idn,
                'about_1' => $prof->about_1,
                'about_1_idn' => $prof->about_1_idn,
                'about_2' => $prof->about_2,
                'about_2_idn' => $prof->about_2_idn,
                'hero_quote' => $prof->hero_quote,
                'hero_quote_idn' => $prof->hero_quote_idn,
                'hero_image' => $prof->hero_image ? img_url($prof->hero_image) : null,
                'email' => $prof->email,
                'cv_url' => $prof->cv_url,
                'github' => $prof->github,
                'instagram' => $prof->instagram,
                'youtube' => $prof->youtube,
                'linkedin' => $prof->linkedin,
            ] : null,
            'urls' => [
                'landing' => route('landing'),
                'courseIndex' => route('course.index'),
                'login' => route('login'),
                'logout' => route('logout'),
                'adminDashboard' => route('admin.dashboard'),
                'clearCache' => route('admin.clear-cache'),
                'favicon' => asset('favicon.ico'),
                'calendarIcon' => asset('images/icons/calendar.png'),
            ],
            'csrfToken' => csrf_token(),
        ];
    }
}
