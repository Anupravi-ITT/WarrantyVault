<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Core\Response;
use App\Core\Session;

final class AdminMiddleware
{
    public static function handle(): void
    {
        AuthMiddleware::handle();

        if (Session::userRole() !== 'admin') {
            Response::error('Administrator access required.', 403);
        }
    }
}

