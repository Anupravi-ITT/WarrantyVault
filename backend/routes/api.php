<?php

declare(strict_types=1);

use App\Controllers\AuthController;
use App\Core\Response;
use App\Core\Router;
use App\Middleware\AuthMiddleware;

return static function (Router $router): void {
    $router->get('/api/health', static function (): void {
        Response::success('Backend is running', [
            'application' => 'WarrantyVault',
            'status' => 'healthy',
        ]);
    });

    $authController = new AuthController();
    $router->post('/api/auth/register', [$authController, 'register']);
    $router->post('/api/auth/login', [$authController, 'login']);
    $router->post('/api/auth/logout', [$authController, 'logout']);
    $router->get('/api/auth/me', [$authController, 'me'], [
        static fn () => AuthMiddleware::handle(),
    ]);
};
