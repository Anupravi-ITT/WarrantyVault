<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Response;
use App\Core\Session;
use App\Services\DashboardService;

final class DashboardController
{
    public function __construct(private readonly DashboardService $dashboardService = new DashboardService())
    {
    }

    public function summary(): void
    {
        $userId = Session::userId() ?? 0;
        $summary = $this->dashboardService->getSummary($userId);
        Response::success('Dashboard loaded.', $summary);
    }

    public function reminders(): void
    {
        $userId = Session::userId() ?? 0;
        $reminders = $this->dashboardService->getReminders($userId);
        Response::success('Reminders loaded.', $reminders);
    }
}
