<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Certificate;
use App\Models\Course;
use App\Models\Experience;
use App\Models\Project;
use App\Models\Tool;
use App\Models\Visit;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class DashboardController extends Controller
{
    public function index(): InertiaResponse|RedirectResponse
    {
        if (auth()->user()?->isMateriOnly()) {
            return redirect()->route('admin.courses.index');
        }

        $today = now()->startOfDay();
        $startDate = now()->subDays(29)->startOfDay();

        $visitsLast30 = Visit::where('visited_at', '>=', $startDate)->get(['visited_at', 'path']);

        $dailyCounts = [];
        $pageCounts = [];
        foreach ($visitsLast30 as $visit) {
            $key = $visit->visited_at->format('Y-m-d');
            $dailyCounts[$key] = ($dailyCounts[$key] ?? 0) + 1;
            $pageCounts[$visit->path] = ($pageCounts[$visit->path] ?? 0) + 1;
        }

        $trafficChart = [];
        for ($i = 29; $i >= 0; $i--) {
            $day = now()->subDays($i)->startOfDay();
            $key = $day->format('Y-m-d');
            $count = $dailyCounts[$key] ?? 0;
            $trafficChart[] = [
                'date' => $key,
                'label' => $day->format('d/m'),
                'tooltip' => $day->locale('id')->translatedFormat('l, d F Y').': '.$count.' kunjungan',
                'count' => $count,
            ];
        }

        arsort($pageCounts);

        return Inertia::render('Admin/Dashboard', [
            'projectsCount' => Project::count(),
            'toolsCount' => Tool::count(),
            'certificatesCount' => Certificate::count(),
            'experiencesCount' => Experience::count(),
            'coursesCount' => Course::count(),
            'recentProjects' => Project::orderByDesc('id')->limit(5)->get()->map(fn ($p) => [
                'id' => $p->id,
                'nama' => $p->nama,
                'desk' => $p->desk,
                'gambar' => $p->gambar ? img_url($p->gambar) : null,
                'edit_url' => route('admin.projects.edit', $p),
            ]),
            'trafficTotal' => Visit::count(),
            'trafficUnique' => Visit::distinct('visitor_hash')->count('visitor_hash'),
            'trafficToday' => Visit::where('visited_at', '>=', $today)->count(),
            'trafficTodayUnique' => Visit::where('visited_at', '>=', $today)->distinct('visitor_hash')->count('visitor_hash'),
            'trafficChart' => $trafficChart,
            'trafficMax' => max(1, (int) max(array_column($trafficChart, 'count') ?: [0])),
            'trafficTotal30' => array_sum($dailyCounts),
            'topPages' => array_slice($pageCounts, 0, 5, true),
        ]);
    }
}
