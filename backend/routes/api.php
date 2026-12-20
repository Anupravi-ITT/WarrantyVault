<?php

declare(strict_types=1);

use App\Controllers\AdminController;
use App\Controllers\AuthController;
use App\Controllers\CategoryController;
use App\Core\Response;
use App\Core\Router;
use App\Middleware\AdminMiddleware;
use App\Middleware\AuthMiddleware;

return static function (Router $router): void {
    $authGuard = static fn () => AuthMiddleware::handle();
    $adminGuard = static fn () => AdminMiddleware::handle();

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
    $router->get('/api/auth/me', [$authController, 'me'], [$authGuard]);

    $categoryController = new CategoryController();
    $router->get('/api/categories', [$categoryController, 'index'], [$authGuard]);
    $router->get('/api/admin/categories', [$categoryController, 'adminIndex'], [$adminGuard]);
    $router->post('/api/admin/categories', [$categoryController, 'store'], [$adminGuard]);
    $router->put('/api/admin/categories/{id}', [$categoryController, 'update'], [$adminGuard]);
    $router->patch('/api/admin/categories/{id}/status', [$categoryController, 'toggleStatus'], [$adminGuard]);

    $adminController = new AdminController();
    $router->get('/api/admin/summary', [$adminController, 'summary'], [$adminGuard]);
    $router->get('/api/admin/users', [$adminController, 'users'], [$adminGuard]);
    $router->patch('/api/admin/users/{id}/status', [$adminController, 'toggleUserStatus'], [$adminGuard]);
};
