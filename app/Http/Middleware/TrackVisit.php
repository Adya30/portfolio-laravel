<?php

namespace App\Http\Middleware;

use App\Models\Visit;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class TrackVisit
{
    /**
     * Catat kunjungan halaman publik (bukan admin, bukan aset, bukan bot).
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        try {
            if (! $request->isMethod('GET')) {
                return $response;
            }

            if ($request->is(
                'admin', 'admin/*',
                'login', '2fa', 'logout',
                'api/*', 'up',
                'sitemap.xml', 'robots.txt',
                'build/*', 'storage/*', 'images/*', 'uploads/*', 'js/*',
                'favicon.ico'
            )) {
                return $response;
            }

            if ($request->ajax() || $request->expectsJson() || auth()->check()) {
                return $response;
            }

            if ($response->getStatusCode() !== 200) {
                return $response;
            }

            $userAgent = (string) $request->userAgent();
            $lowerAgent = strtolower($userAgent);

            if ($lowerAgent === '' || preg_match('/bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|discordbot|headless|curl|wget|python-requests/i', $lowerAgent)) {
                return $response;
            }

            Visit::create([
                'path' => '/'.ltrim($request->path(), '/'),
                'visitor_hash' => hash('sha256', $request->ip().'|'.$userAgent),
                'user_agent' => Str::limit($userAgent, 255, ''),
                'referer' => Str::limit((string) $request->headers->get('referer'), 255, ''),
                'visited_at' => now(),
            ]);
        } catch (\Throwable $e) {
            // Jangan ganggu halaman pengunjung bila pencatatan gagal.
        }

        return $response;
    }
}
