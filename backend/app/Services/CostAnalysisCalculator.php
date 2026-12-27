<?php

declare(strict_types=1);

namespace App\Services;

final class CostAnalysisCalculator
{
    /**
     * @param array<int, array<string, mixed>> $products
     * @param array<int, array<string, mixed>> $serviceRecords
     * @return array{
     *   totals: array<string, float|int>,
     *   by_category: array<int, array<string, mixed>>,
     *   by_product: array<int, array<string, mixed>>
     * }
     */
    public static function analyze(array $products, array $serviceRecords): array
    {
        $recordsByProduct = self::groupRecordsByProduct($serviceRecords);
        $categoryBuckets = [];
        $productRows = [];

        $totalPurchaseSpend = 0.0;
        $totalRepairSpend = 0.0;

        foreach ($products as $product) {
            $productId = (int) $product['id'];
            $purchasePrice = (float) $product['purchase_price'];
            $productRecords = $recordsByProduct[$productId] ?? [];
            $costSummary = OwnershipCostCalculator::summarize($purchasePrice, $productRecords);

            $totalPurchaseSpend += $costSummary['purchase_price'];
            $totalRepairSpend += $costSummary['total_service_cost'];

            $categoryId = (int) $product['category_id'];
            $categoryName = (string) $product['category_name'];
            if (!isset($categoryBuckets[$categoryId])) {
                $categoryBuckets[$categoryId] = [
                    'category_id' => $categoryId,
                    'category_name' => $categoryName,
                    'product_count' => 0,
                    'total_purchase_spend' => 0.0,
                    'total_repair_spend' => 0.0,
                ];
            }

            $categoryBuckets[$categoryId]['product_count']++;
            $categoryBuckets[$categoryId]['total_purchase_spend'] += $costSummary['purchase_price'];
            $categoryBuckets[$categoryId]['total_repair_spend'] += $costSummary['total_service_cost'];

            $productRows[] = [
                'product_id' => $productId,
                'name' => (string) $product['name'],
                'brand' => (string) $product['brand'],
                'category_name' => $categoryName,
                'purchase_price' => $costSummary['purchase_price'],
                'repair_count' => $costSummary['total_repairs'],
                'total_repair_cost' => $costSummary['total_service_cost'],
                'total_ownership_cost' => $costSummary['total_ownership_cost'],
                'repair_ratio_percent' => self::calculatePercent(
                    $costSummary['total_service_cost'],
                    $costSummary['purchase_price']
                ),
            ];
        }

        $roundedPurchase = round($totalPurchaseSpend, 2);
        $roundedRepair = round($totalRepairSpend, 2);

        $categories = array_map(static function (array $bucket) use ($roundedPurchase): array {
            $bucketPurchase = round($bucket['total_purchase_spend'], 2);
            return [
                'category_id' => $bucket['category_id'],
                'category_name' => $bucket['category_name'],
                'product_count' => $bucket['product_count'],
                'total_purchase_spend' => $bucketPurchase,
                'total_repair_spend' => round($bucket['total_repair_spend'], 2),
                'share_percent' => self::calculatePercent($bucketPurchase, $roundedPurchase),
            ];
        }, array_values($categoryBuckets));

        usort($categories, static fn (array $a, array $b): int => $b['total_purchase_spend'] <=> $a['total_purchase_spend']);
        usort($productRows, static function (array $a, array $b): int {
            $repairCompare = $b['total_repair_cost'] <=> $a['total_repair_cost'];
            return $repairCompare !== 0 ? $repairCompare : ($b['purchase_price'] <=> $a['purchase_price']);
        });

        return [
            'totals' => [
                'product_count' => count($products),
                'total_purchase_spend' => $roundedPurchase,
                'total_repair_spend' => $roundedRepair,
                'total_ownership_cost' => round($roundedPurchase + $roundedRepair, 2),
                'repair_to_purchase_percent' => self::calculatePercent($roundedRepair, $roundedPurchase),
            ],
            'by_category' => $categories,
            'by_product' => $productRows,
        ];
    }

    /**
     * @param array<int, array<string, mixed>> $serviceRecords
     * @return array<int, array<int, array<string, mixed>>>
     */
    private static function groupRecordsByProduct(array $serviceRecords): array
    {
        $grouped = [];
        foreach ($serviceRecords as $record) {
            $productId = (int) $record['product_id'];
            $grouped[$productId][] = $record;
        }
        return $grouped;
    }

    private static function calculatePercent(float $numerator, float $denominator): float
    {
        if ($denominator <= 0.0) {
            return 0.0;
        }

        return round(($numerator / $denominator) * 100, 1);
    }
}
