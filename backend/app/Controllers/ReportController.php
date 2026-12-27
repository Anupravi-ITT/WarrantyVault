<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Core\Session;
use App\Services\ClaimPackService;
use App\Services\CostAnalysisService;
use RuntimeException;

final class ReportController
{
    public function __construct(
        private readonly CostAnalysisService $costAnalysisService = new CostAnalysisService(),
        private readonly ClaimPackService $claimPackService = new ClaimPackService()
    ) {
    }

    public function costAnalysis(): void
    {
        $userId = Session::userId() ?? 0;
        $analysis = $this->costAnalysisService->getForUser($userId);
        Response::success('Cost analysis loaded.', $analysis);
    }

    public function claimPack(Request $request): void
    {
        $productId = (int) $request->param('productId', '0');
        $userId = Session::userId() ?? 0;

        try {
            $pdf = $this->claimPackService->buildForProduct($productId, $userId);
            header('Content-Type: application/pdf');
            header('Content-Disposition: attachment; filename="' . $pdf['filename'] . '"');
            header('Content-Length: ' . (string) strlen($pdf['content']));
            header('X-Content-Type-Options: nosniff');
            echo $pdf['content'];
            exit;
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }
}
