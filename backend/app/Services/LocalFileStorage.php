<?php

declare(strict_types=1);

namespace App\Services;

use RuntimeException;

final class LocalFileStorage
{
    public const MAX_FILE_SIZE_BYTES = 5_242_880; // 5 MB

    /** @var array<string, string> */
    private const MIME_TO_EXTENSION = [
        'application/pdf' => 'pdf',
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];

    private string $baseDirectory;

    public function __construct(?string $baseDirectory = null)
    {
        $this->baseDirectory = rtrim(
            $baseDirectory ?? dirname(__DIR__, 2) . '/storage/uploads',
            '/\\'
        );
    }

    /**
     * @param array<string, mixed> $uploadedFile
     * @return array{stored_filename: string, original_filename: string, mime_type: string, file_size: int}
     */
    public function storeUploadedFile(array $uploadedFile): array
    {
        $this->assertUploadSucceeded($uploadedFile);

        $tmpPath = (string) ($uploadedFile['tmp_name'] ?? '');
        $fileSize = (int) ($uploadedFile['size'] ?? 0);
        $originalFilename = $this->sanitizeOriginalFilename((string) ($uploadedFile['name'] ?? 'document'));

        if ($fileSize <= 0 || $fileSize > self::MAX_FILE_SIZE_BYTES) {
            throw new RuntimeException('File must be between 1 byte and 5 MB.', 422);
        }

        $mimeType = $this->detectMimeType($tmpPath);
        $extension = self::resolveExtensionForMime($mimeType);
        if ($extension === null) {
            throw new RuntimeException('Unsupported file type. Permitted formats: PDF, JPG, PNG, WEBP.', 422);
        }

        $this->ensureDirectoryExists();
        $storedFilename = bin2hex(random_bytes(16)) . '.' . $extension;
        $destinationPath = $this->resolvePath($storedFilename);

        if (!is_uploaded_file($tmpPath) || !move_uploaded_file($tmpPath, $destinationPath)) {
            throw new RuntimeException('Unable to save uploaded file.', 500);
        }

        return [
            'stored_filename' => $storedFilename,
            'original_filename' => $originalFilename,
            'mime_type' => $mimeType,
            'file_size' => $fileSize,
        ];
    }

    public function resolveExistingPath(string $storedFilename): string
    {
        $safeFilename = basename($storedFilename);
        $fullPath = $this->resolvePath($safeFilename);

        if (!is_file($fullPath)) {
            throw new RuntimeException('Stored document file is missing.', 404);
        }

        return $fullPath;
    }

    public function deleteFile(string $storedFilename): void
    {
        $safeFilename = basename($storedFilename);
        $fullPath = $this->resolvePath($safeFilename);

        if (is_file($fullPath)) {
            unlink($fullPath);
        }
    }

    public static function resolveExtensionForMime(string $mimeType): ?string
    {
        return self::MIME_TO_EXTENSION[$mimeType] ?? null;
    }

    public static function isPermittedMimeType(string $mimeType): bool
    {
        return array_key_exists($mimeType, self::MIME_TO_EXTENSION);
    }

    /** @param array<string, mixed> $uploadedFile */
    private function assertUploadSucceeded(array $uploadedFile): void
    {
        $errorCode = (int) ($uploadedFile['error'] ?? UPLOAD_ERR_NO_FILE);
        if ($errorCode === UPLOAD_ERR_OK) {
            return;
        }

        $message = match ($errorCode) {
            UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE => 'Uploaded file exceeds the maximum allowed size.',
            UPLOAD_ERR_NO_FILE => 'Please choose a file to upload.',
            default => 'File upload failed. Please try again.',
        };

        throw new RuntimeException($message, 422);
    }

    private function detectMimeType(string $filePath): string
    {
        $finfo = new \finfo(FILEINFO_MIME_TYPE);
        $detected = $finfo->file($filePath);

        if (!is_string($detected) || $detected === '') {
            throw new RuntimeException('Unable to determine uploaded file type.', 422);
        }

        return $detected;
    }

    private function sanitizeOriginalFilename(string $filename): string
    {
        $clean = basename(str_replace('\\', '/', trim($filename)));
        return $clean !== '' ? substr($clean, 0, 255) : 'document';
    }

    private function ensureDirectoryExists(): void
    {
        if (!is_dir($this->baseDirectory) && !mkdir($this->baseDirectory, 0755, true) && !is_dir($this->baseDirectory)) {
            throw new RuntimeException('Unable to initialize upload storage directory.', 500);
        }
    }

    private function resolvePath(string $safeFilename): string
    {
        return $this->baseDirectory . DIRECTORY_SEPARATOR . $safeFilename;
    }
}
