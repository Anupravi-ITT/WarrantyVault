<?php

declare(strict_types=1);

use App\Core\Response;
use App\Core\Router;

return static function (Router $router): void {
    $router->get('/api/health', static function (): void {
        Response::success('Backend is running', [
            'application' => 'WarrantyVault',
            'status' => 'healthy',
        ]);
    });
};
