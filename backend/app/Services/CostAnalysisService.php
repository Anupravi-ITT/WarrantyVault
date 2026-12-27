<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Product;
use App\Models\ServiceRecord;

final class CostAnalysisService
{
    /** @return array<string, mixed> */
    public function getForUser(int $userId): array
    {
        $products = Product::findByUser($userId, ['archived' => 'active']);
        $serviceRecords = ServiceRecord::findAllForUser($userId);

        return CostAnalysisCalculator::analyze($products, $serviceRecords);
    }
}
