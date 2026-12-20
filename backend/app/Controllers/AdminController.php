<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Core\Session;
use App\Services\AdminService;
use RuntimeException;

final class AdminController
{
    public function __construct(private readonly AdminService $adminService = new AdminService())
    {
    }

    public function summary(): void
    {
        $summary = $this->adminService->getUsageSummary();
        Response::success('Application usage summary loaded.', ['summary' => $summary]);
    }

    public function users(): void
    {
        $users = $this->adminService->listUsers();
        Response::success('Users loaded.', ['users' => $users]);
    }

    public function toggleUserStatus(Request $request): void
    {
        $targetUserId = (int) $request->param('id', '0');
        $actingAdminId = Session::userId() ?? 0;
        $data = $request->body();

        if (!array_key_exists('is_active', $data)) {
            Response::error('is_active field is required.', 422);
        }

        try {
            $user = $this->adminService->setUserActiveStatus(
                $targetUserId,
                $actingAdminId,
                (bool) $data['is_active']
            );
            Response::success('User account status updated.', ['user' => $user]);
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }
}
