<?php

use App\Models\Profile;
use Illuminate\Support\Str;
use League\CommonMark\Environment\Environment;
use League\CommonMark\Extension\CommonMark\CommonMarkCoreExtension;
use League\CommonMark\Extension\Table\TableExtension;
use League\CommonMark\MarkdownConverter;

if (! function_exists('render_markdown')) {
    function render_markdown(?string $text): string
    {
        if ($text === null || $text === '') {
            return '';
        }

        if (str_contains($text, '<') && (str_contains($text, 'data-list=') || str_contains($text, 'ql-ui'))) {
            $text = preg_replace('/<span class="ql-ui"[^>]*><\/span>/i', '', $text);

            $text = preg_replace_callback('/<ol[^>]*>([\s\S]*?)<\/ol>/i', function ($matches) {
                $inner = $matches[1];

                if (preg_match('/data-list=["\']bullet["\']/i', $inner)) {
                    $inner = preg_replace('/\s*data-list=["\']bullet["\']/i', '', $inner);

                    return '<ul>'.$inner.'</ul>';
                }

                $inner = preg_replace('/\s*data-list=["\']ordered["\']/i', '', $inner);

                return '<ol>'.$inner.'</ol>';
            }, $text);
        }

        $converter = once(function () {
            $env = new Environment([
                'html_input' => 'allow',
                'allow_unsafe_links' => false,
                'max_nesting_level' => 10,
            ]);
            $env->addExtension(new CommonMarkCoreExtension);
            $env->addExtension(new TableExtension);

            return new MarkdownConverter($env);
        });

        $html = $converter->convert($text)->getContent();

        $allowed = '<p><br><strong><em><u><s><del><ul><ol><li><blockquote><code><pre><a><hr><h1><h2><h3><h4><h5><h6><table><thead><tbody><tr><th><td><span><mark><div>';

        $html = strip_tags($html, $allowed);

        $usedSlugs = [];
        $html = preg_replace_callback('/<h([1-6])>(.*?)<\/h\1>/', function ($m) use (&$usedSlugs) {
            $level = $m[1];
            $inner = $m[2];
            $baseSlug = Str::slug(strip_tags($inner));
            if ($baseSlug === '') {
                $baseSlug = 'heading';
            }
            $slug = $baseSlug;
            $count = 1;
            while (isset($usedSlugs[$slug])) {
                $slug = $baseSlug.'-'.$count;
                $count++;
            }
            $usedSlugs[$slug] = true;

            return '<h'.$level.' id="'.$slug.'">'.$inner.'</h'.$level.'>';
        }, $html);

        return $html;
    }
}

if (! function_exists('profile')) {
    function profile(): ?Profile
    {
        return once(fn () => Profile::first(), 'app.profile');
    }
}

if (! function_exists('img_url')) {
    function img_url(?string $path): string
    {
        if (! $path) {
            return '';
        }

        if (Str::startsWith($path, ['http://', 'https://', '//', '/'])) {
            return $path;
        }

        return asset($path);
    }
}

if (! function_exists('og_image_url')) {
    /**
     * Resolve and optimize image URL specifically for OpenGraph and social media link previews (WhatsApp, Twitter, FB, Telegram, etc.)
     * Converts Cloudinary WebP into high-quality JPEG (1200x630) which is universally required by WhatsApp and social crawlers.
     */
    function og_image_url(?string $path): string
    {
        if (! $path) {
            return '';
        }

        $url = img_url($path);
        if (str_starts_with($url, '//')) {
            $url = 'https:'.$url;
        } elseif (! str_starts_with($url, 'http://') && ! str_starts_with($url, 'https://')) {
            $url = url($url);
        }

        // WhatsApp, Facebook, LinkedIn, Twitter crawlers do NOT support WebP for link previews.
        // For Cloudinary URLs, transform to high-quality JPEG with standard 1200x630 dimensions.
        if (str_contains($url, 'res.cloudinary.com') && str_contains($url, '/image/upload/')) {
            if (! str_contains($url, 'f_jpg') && ! str_contains($url, 'f_jpeg')) {
                $url = preg_replace(
                    '#/image/upload/#',
                    '/image/upload/f_jpg,q_auto,w_1200,h_630,c_fill/',
                    $url
                );
                // Ensure extension is .jpg for maximum social media crawler compatibility
                $url = preg_replace('/\.[a-zA-Z0-9]+$/', '.jpg', $url);
            }
        }

        return $url;
    }
}

if (! function_exists('og_image_mime')) {
    function og_image_mime(?string $url): string
    {
        if (! $url) {
            return 'image/jpeg';
        }

        $path = strtolower((string) parse_url($url, PHP_URL_PATH));
        if (str_ends_with($path, '.png')) {
            return 'image/png';
        }
        if (str_ends_with($path, '.gif')) {
            return 'image/gif';
        }
        if (str_ends_with($path, '.webp')) {
            return 'image/webp';
        }
        if (str_ends_with($path, '.svg')) {
            return 'image/svg+xml';
        }

        return 'image/jpeg';
    }
}

if (! function_exists('tool_icon_url')) {
    function tool_icon_url(?string $nama, ?string $gambar = null): string
    {
        if ($gambar) {
            return img_url($gambar);
        }

        if (! $nama) {
            return '';
        }

        $letter = strtoupper(substr($nama, 0, 1));

        return 'data:image/svg+xml;utf8,'.rawurlencode(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">'
            .'<rect width="100%" height="100%" rx="10" fill="#3b82f6" fill-opacity="0.15"/>'
            .'<text x="50%" y="58%" font-family="sans-serif" font-size="20" font-weight="bold" fill="#3b82f6" text-anchor="middle" dominant-baseline="middle">'
            .$letter
            .'</text></svg>'
        );
    }
}
