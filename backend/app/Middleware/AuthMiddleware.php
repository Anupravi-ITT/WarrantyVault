<?php

declare(strict_types=1);

namespace App\Middleware;

use App\Core\Response;
use App\Core\Session;
use App\Models\User;

final class AuthMiddleware
{
    public static function handle(): void
    {
        $userId = Session::userId();
        if ($userId === null) {
            Response::error('Authentication required.', 401);
        }

        $user = User::findById($userId);
        if ($user === null || (int) $user['is_active'] !== 1) {
            Session::destroy();
            Response::error('Account is inactive or no longer exists.', 401);
        }
    }
}
