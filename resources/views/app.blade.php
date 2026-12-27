<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#e2e8f0">
    <meta name="csrf-token" content="{{ csrf_token() }}">

    @php
        $seo = $page['props']['seo'] ?? ($seo ?? []);
        $isAdminOrAuth = request()->is('admin*') || request()->is('login') || request()->is('2fa');

        $seoTitle = trim(preg_replace('/\s+/', ' ', strip_tags($seo['title'] ?? 'Adya Handika Putra AP | Web Developer & UI Designer Portfolio')));
        $rawDescription = $seo['description']
            ?? 'Portfolio resmi Adya Handika Putra AP — Full Stack Web Developer & UI Designer. Menampilkan karya proyek web modern, sertifikasi, tech stack, dan course materi pemrograman.';
        $seoDescription = \Illuminate\Support\Str::limit(trim(preg_replace('/\s+/', ' ', strip_tags($rawDescription))), 200, '...');
        $seoKeywords = $seo['keywords']
            ?? 'adya, adya handika, portfolio, portfolio adya, adya komputer, Adya Handika Putra AP, Adya AP, Web Developer, Full Stack Developer, UI UX Designer, Portfolio Laravel, Tailwind CSS, JavaScript, Programmer Jember, Pemrograman Web';
        $seoType = $seo['type'] ?? 'website';
        $seoUrl = $seo['url'] ?? url()->current();

        $seoRawImage = ! empty($seo['image']) ? $seo['image'] : (profile()?->hero_image ?? null);
        $seoImage = $seoRawImage ? og_image_url($seoRawImage) : null;
        $seoImageType = $seoImage ? og_image_mime($seoImage) : 'image/jpeg';

        $seoJsonLd = $seo['jsonld'] ?? [];
    @endphp

    <title inertia>{{ $seoTitle }}</title>
    <meta name="description" content="{{ $seoDescription }}">
    <meta name="keywords" content="{{ $seoKeywords }}">
    <meta name="author" content="Adya Handika Putra AP">
    <meta name="robots" content="{{ $isAdminOrAuth ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' }}">
    @if (! $isAdminOrAuth && config('services.google.site_verification'))
        <meta name="google-site-verification" content="{{ config('services.google.site_verification') }}">
    @endif
    <link rel="canonical" href="{{ $seoUrl }}">

    <link rel="icon" href="{{ asset('favicon.ico') }}" sizes="any">
    <link rel="apple-touch-icon" href="{{ asset('favicon.ico') }}">

    @if (! $isAdminOrAuth)
        <!-- Open Graph / Facebook / WhatsApp / LinkedIn -->
        <meta property="og:site_name" content="Adya Handika Putra AP | Portfolio">
        <meta property="og:title" content="{{ $seoTitle }}">
        <meta property="og:description" content="{{ $seoDescription }}">
        <meta property="og:type" content="{{ $seoType }}">
        <meta property="og:url" content="{{ $seoUrl }}">
        <meta property="og:locale" content="id_ID">
        <meta property="og:locale:alternate" content="en_US">
        @if ($seoImage)
            <meta property="og:image" content="{{ $seoImage }}">
            <meta property="og:image:secure_url" content="{{ $seoImage }}">
            <meta property="og:image:type" content="{{ $seoImageType }}">
            <meta property="og:image:alt" content="{{ $seoTitle }}">
            <meta itemprop="image" content="{{ $seoImage }}">
            <link rel="image_src" href="{{ $seoImage }}">

            <!-- Twitter Card -->
            <meta name="twitter:card" content="summary_large_image">
            <meta name="twitter:title" content="{{ $seoTitle }}">
            <meta name="twitter:description" content="{{ $seoDescription }}">
            <meta name="twitter:image" content="{{ $seoImage }}">
            <meta name="twitter:image:alt" content="{{ $seoTitle }}">
        @else
            <meta name="twitter:card" content="summary">
            <meta name="twitter:title" content="{{ $seoTitle }}">
            <meta name="twitter:description" content="{{ $seoDescription }}">
        @endif

        <link rel="alternate" hreflang="en" href="{{ $seoUrl }}">
        <link rel="alternate" hreflang="id" href="{{ $seoUrl }}">
        <link rel="alternate" hreflang="x-default" href="{{ $seoUrl }}">

        @if ($seoJsonLd)
            <script type="application/ld+json">{!! json_encode($seoJsonLd, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_AMP | JSON_HEX_QUOT) !!}</script>
        @endif
    @endif

    <script>
        (function () {
            try {
                var t = localStorage.getItem('theme');
                var dark = t === 'dark';
                document.documentElement.classList.toggle('dark', dark);

                var themeColor = document.querySelector('meta[name="theme-color"]');
                if (themeColor) themeColor.setAttribute('content', dark ? '#050508' : '#e2e8f0');

                var lang = localStorage.getItem('lang') || 'en';
                document.documentElement.setAttribute('lang', lang);
                document.documentElement.setAttribute('data-lang', lang);

                if (window.location.pathname.startsWith('/admin')) {
                    var c = localStorage.getItem('admin_sidebar_collapsed');
                    if (c === null) {
                        var match = document.cookie.match(new RegExp('(^| )admin_sidebar_collapsed=([^;]+)'));
                        if (match) c = match[2];
                    }
                    if (c === 'true') {
                        document.documentElement.classList.add('sidebar-collapsed');
                    }
                }
            } catch (e) {}
        })();
    </script>

    <link rel="preconnect" href="https://res.cloudinary.com" crossorigin>

    <style>
        @media (hover: hover) and (pointer: fine) {
            :root {
                --cursor-default: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAM9SURBVFhHxZdLaBNBGMd3k9RkNwpGNiGLJkXwoCdBFFHUoAhaPfgsCIq1Up8XJQe9KVrxcVFR8FURETz0oCIqCNpWfNCiUkFoNU2b1narlbY22Hbb7iYzft/s9kVrm8Zk/cOf2Z2dxy/fzM5+4Xiej+XYbIXc/xLPcwNQJMFbWIXVEp18y8ndrg67jSNwu9WotVZKvMLb87B4BoVrjMQ2VmuhlNpXskrbZtPbYXcP3CNEPntikZTacn8v7cilpFFOlIRFhIBo2C2LhAHwM0gTzUFKYnKyJOzuhXrcnOtYiyzLAGgLUi0WMCAgErfCbhWe9YPXs1ZZ1CgAtG5G4sYREfeDBs5jLbOkMQBDkWiQyZXDIkYCITay1lnQuABaowkRk/VLh0TcEzpnt2cFYnwA02YkEiYEbsyVrFcGNSHAUCQA4vJBthzd4FWsZ4Y0MQB6BMTFA6IOfTAaIdY7A5ocAG1C0KhMLxQJCeiHEKvZCP+o1ADQg5GI+hNn9gi4HCpszDXGMOkrdQD0IES9Xzch+jjOscIYKj1NDQANEMlhCADg4uAlbLQ01FxTNkUA9PBy6MUFAp6Y6UE8uyc19tYFSKJpnEkm8yBExE9O7BIwoUGIpWzgVFVR6o2p9QGi/wUgCfW0K5fSOBjLX6Y7we2m4Zo0yeR0gYAfr26Hw7HMGD01fRuzBPDLsKQK/LqWQOL6WY92tdhDb56fpZdek+ijEqnv6V2p//UDn1b52KdWP/fT6DtZbS+XtKI8J+QTfI/L5Vhujj+pRm/CJigjcyip9FHy2TewdxNbXwX8AlwGrgZXgb+CI+A6cCe4VRT4ft9M228eEhpIdpuhLiUNA+DkUZj8jURJlZTct8GJX0GcfC5rOUKhUMgBhRMsgCWwF4zt5uXkcIugXAhOSQYArKVWD5O/9VLyXtLC+QImqd85btp8o1n2BEkpAPwI0iRO/kFKHtvBNlMHeAFrkWUptS8B4BOs+UdJP1UoYti7wIvZUwukfLnvUUmNl5zbL+Kphp9byyZHKfEnnu47x6djsoFne0a+cCnL7eJbj2534XrjSbaWVVopeF8xwcB3fTOrsFrw97zBZrPtNG8tFsf9AZKe/ut982c1AAAAAElFTkSuQmCC') 3 2, auto;
                --cursor-pointer: var(--cursor-default);
            }

            html:not(.admin-page) body,
            html:not(.admin-page) div, html:not(.admin-page) section, html:not(.admin-page) article,
            html:not(.admin-page) header, html:not(.admin-page) nav, html:not(.admin-page) footer,
            html:not(.admin-page) main, html:not(.admin-page) p, html:not(.admin-page) span,
            html:not(.admin-page) h1, html:not(.admin-page) h2, html:not(.admin-page) h3,
            html:not(.admin-page) h4, html:not(.admin-page) h5, html:not(.admin-page) h6,
            html:not(.admin-page) ul, html:not(.admin-page) li, html:not(.admin-page) img,
            html:not(.admin-page) aside, html:not(.admin-page) figure, html:not(.admin-page) table,
            html:not(.admin-page) tr, html:not(.admin-page) td, html:not(.admin-page) th {
                cursor: var(--cursor-default) !important;
            }

            html:not(.admin-page) a, html:not(.admin-page) button, html:not(.admin-page) [role="button"],
            html:not(.admin-page) input[type="submit"], html:not(.admin-page) input[type="button"],
            html:not(.admin-page) select, html:not(.admin-page) label[for], html:not(.admin-page) summary,
            html:not(.admin-page) .cursor-pointer {
                cursor: var(--cursor-pointer) !important;
            }

            html:not(.admin-page) input[type="text"], html:not(.admin-page) input[type="email"],
            html:not(.admin-page) input[type="password"], html:not(.admin-page) input[type="number"],
            html:not(.admin-page) input[type="search"], html:not(.admin-page) textarea,
            html:not(.admin-page) [contenteditable="true"] {
                cursor: text !important;
            }

            html:not(.admin-page) [disabled], html:not(.admin-page) .cursor-not-allowed {
                cursor: not-allowed !important;
            }
        }
    </style>

    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    @inertiaHead
</head>
<body class="bg-canvas dark:bg-canvas-dark text-slate-800 dark:text-white transition-colors duration-300 antialiased">
    @inertia
</body>
</html>
