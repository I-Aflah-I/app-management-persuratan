<?php

namespace App\Libraries;

use CodeIgniter\HTTP\Files\UploadedFile;

/**
 * Local object bucket for organization logos.
 *
 * Files are stored outside the web root, in writable/uploads/organization,
 * and served through PublicSite::logo(). The bucket name is part of the URL
 * so a replaced logo always busts the browser cache.
 */
class LogoBucket
{
    public const MAX_BYTES = 2 * 1024 * 1024;

    /** @var array<string, string> */
    public const MIME_EXTENSIONS = [
        'image/jpeg' => 'jpg',
        'image/png'  => 'png',
        'image/webp' => 'webp',
    ];

    public function directory(): string
    {
        return WRITEPATH . 'uploads' . DIRECTORY_SEPARATOR . 'organization';
    }

    public function ensureDirectory(): bool
    {
        $directory = $this->directory();

        return is_dir($directory) || mkdir($directory, 0750, true) || is_dir($directory);
    }

    /**
     * Move an already validated upload into the bucket.
     *
     * @return string|null Stored filename, or null when the move failed.
     */
    public function store(UploadedFile $file, string $extension): ?string
    {
        if (! $this->ensureDirectory()) {
            return null;
        }

        $filename = bin2hex(random_bytes(20)) . '.' . $extension;
        $file->move($this->directory(), $filename);

        if (! $file->hasMoved() || ! is_file($this->directory() . DIRECTORY_SEPARATOR . $filename)) {
            return null;
        }

        return $filename;
    }

    public function delete(?string $filename): void
    {
        $path = $this->path($filename);
        if ($path !== null) {
            @unlink($path);
        }
    }

    public function path(?string $filename): ?string
    {
        if (! $this->isValidName($filename)) {
            return null;
        }

        $path = $this->directory() . DIRECTORY_SEPARATOR . $filename;

        return is_file($path) ? $path : null;
    }

    public function mime(?string $filename): ?string
    {
        if (! $this->isValidName($filename)) {
            return null;
        }

        return match (pathinfo((string) $filename, PATHINFO_EXTENSION)) {
            'jpg'  => 'image/jpeg',
            'png'  => 'image/png',
            'webp' => 'image/webp',
            default => null,
        };
    }

    /**
     * Public URL for the current bucket object, versioned by filename.
     */
    public function url(?string $filename): ?string
    {
        if (! $this->isValidName($filename) || $this->path($filename) === null) {
            return null;
        }

        return site_url('public/logo') . '?v=' . substr(hash('sha256', (string) $filename), 0, 12);
    }

    private function isValidName(?string $filename): bool
    {
        return $filename !== null && preg_match('/^[a-f0-9]{40}\.(jpg|png|webp)$/', $filename) === 1;
    }
}
