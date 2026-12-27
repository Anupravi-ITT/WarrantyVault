<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/app/Core/Autoloader.php';

use App\Core\Env;
use App\Core\Request;
use App\Core\Response;
use App\Core\Router;
use App\Middleware\CorsMiddleware;

Env::load(dirname(__DIR__) . '/.env');
CorsMiddleware::handle();

set_exception_handler(static function (Throwable $exception): void {
    $isDebug = Env::get('APP_DEBUG', 'false') === 'true';
    $message = $isDebug ? $exception->getMessage() : 'An unexpected server error occurred.';
    Response::error($message, 500);
});

$router = new Router();
$registerRoutes = require dirname(__DIR__) . '/routes/api.php';
$registerRoutes($router);

$router->dispatch(new Request());
