<?php

declare(strict_types=1);

namespace App\Services;

final class OwnershipCostCalculator
{
    /**
     * @param array<int, array<string, mixed>> $serviceRecords
     * @return array{total_repairs: int, total_service_cost: float, purchase_price: float, total_ownership_cost: float}
     */
    public static function summarize(float $purchasePrice, array $serviceRecords): array
    {
        $totalServiceCost = 0.0;

        foreach ($serviceRecords as $record) {
            $totalServiceCost += (float) ($record['cost'] ?? 0.0);
        }

        $roundedPurchase = round($purchasePrice, 2);
        $roundedService = round($totalServiceCost, 2);

        return [
            'total_repairs' => count($serviceRecords),
            'total_service_cost' => $roundedService,
            'purchase_price' => $roundedPurchase,
            'total_ownership_cost' => round($roundedPurchase + $roundedService, 2),
        ];
    }
}
