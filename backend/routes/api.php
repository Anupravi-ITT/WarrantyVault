<?php

declare(strict_types=1);

use App\Controllers\AdminController;
use App\Controllers\AuthController;
use App\Controllers\CategoryController;
use App\Controllers\DashboardController;
use App\Controllers\DocumentController;
use App\Controllers\ProductController;
use App\Controllers\ReportController;
use App\Controllers\ServiceRecordController;
use App\Controllers\WarrantyController;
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

    $dashboardController = new DashboardController();
    $router->get('/api/dashboard', [$dashboardController, 'summary'], [$authGuard]);
    $router->get('/api/reminders', [$dashboardController, 'reminders'], [$authGuard]);

    $categoryController = new CategoryController();
    $router->get('/api/categories', [$categoryController, 'index'], [$authGuard]);
    $router->get('/api/admin/categories', [$categoryController, 'adminIndex'], [$adminGuard]);
    $router->post('/api/admin/categories', [$categoryController, 'store'], [$adminGuard]);
    $router->put('/api/admin/categories/{id}', [$categoryController, 'update'], [$adminGuard]);
    $router->patch('/api/admin/categories/{id}/status', [$categoryController, 'toggleStatus'], [$adminGuard]);

    $productController = new ProductController();
    $router->get('/api/products', [$productController, 'index'], [$authGuard]);
    $router->get('/api/products/{id}', [$productController, 'show'], [$authGuard]);
    $router->post('/api/products', [$productController, 'store'], [$authGuard]);
    $router->put('/api/products/{id}', [$productController, 'update'], [$authGuard]);
    $router->patch('/api/products/{id}/archive', [$productController, 'archive'], [$authGuard]);

    $warrantyController = new WarrantyController();
    $router->get('/api/products/{productId}/warranties', [$warrantyController, 'indexByProduct'], [$authGuard]);
    $router->post('/api/products/{productId}/warranties', [$warrantyController, 'store'], [$authGuard]);
    $router->put('/api/warranties/{id}', [$warrantyController, 'update'], [$authGuard]);
    $router->delete('/api/warranties/{id}', [$warrantyController, 'destroy'], [$authGuard]);

    $documentController = new DocumentController();
    $router->get('/api/products/{productId}/documents', [$documentController, 'indexByProduct'], [$authGuard]);
    $router->post('/api/products/{productId}/documents', [$documentController, 'store'], [$authGuard]);
    $router->get('/api/documents/{id}/file', [$documentController, 'serveFile'], [$authGuard]);
    $router->delete('/api/documents/{id}', [$documentController, 'destroy'], [$authGuard]);

    $serviceController = new ServiceRecordController();
    $router->get('/api/products/{productId}/service-records', [$serviceController, 'indexByProduct'], [$authGuard]);
    $router->post('/api/products/{productId}/service-records', [$serviceController, 'store'], [$authGuard]);
    $router->put('/api/service-records/{id}', [$serviceController, 'update'], [$authGuard]);
    $router->delete('/api/service-records/{id}', [$serviceController, 'destroy'], [$authGuard]);

    $reportController = new ReportController();
    $router->get('/api/reports/cost-analysis', [$reportController, 'costAnalysis'], [$authGuard]);
    $router->get('/api/products/{productId}/claim-pack', [$reportController, 'claimPack'], [$authGuard]);

    $adminController = new AdminController();
    $router->get('/api/admin/summary', [$adminController, 'summary'], [$adminGuard]);
    $router->get('/api/admin/users', [$adminController, 'users'], [$adminGuard]);
    $router->patch('/api/admin/users/{id}/status', [$adminController, 'toggleUserStatus'], [$adminGuard]);
};
