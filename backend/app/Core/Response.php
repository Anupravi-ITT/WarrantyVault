<?php

declare(strict_types=1);

namespace App\Core;

final class Response
{
    /** @param array<string, mixed> $payload */
    public static function json(array $payload, int $statusCode = 200): void
    {
        http_response_code($statusCode);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($payload, JSON_UNESCAPED_UNICODE);
        exit;
    }

    /** @param array<string, mixed> $data */
    public static function success(string $message, array $data = [], int $statusCode = 200): void
    {
        $payload = [
            'success' => true,
            'message' => $message,
        ];

        if ($data !== []) {
            $payload['data'] = $data;
        }

        self::json($payload, $statusCode);
    }

    /** @param array<string, string> $errors */
    public static function error(string $message, int $statusCode = 400, array $errors = []): void
    {
        $payload = [
            'success' => false,
            'message' => $message,
        ];

        if ($errors !== []) {
            $payload['errors'] = $errors;
        }

        self::json($payload, $statusCode);
    }

    public static function noContent(): void
    {
        http_response_code(204);
        exit;
    }
}
