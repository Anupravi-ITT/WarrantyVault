<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Core\Env;
use App\Core\Response;

final class CorsMiddleware
{
    public static function handle(): void
    {
        $allowedOrigin = Env::get('FRONTEND_URL', 'http://localhost:5173');

        header("Access-Control-Allow-Origin: {$allowedOrigin}");
        header('Access-Control-Allow-Credentials: true');
        header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization');

        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
            Response::noContent();
        }
    }
}
