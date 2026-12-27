<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Product;
use App\Models\ServiceRecord;
use App\Models\Warranty;

final class DashboardService
{
    /** @return array<string, mixed> */
    public function getSummary(int $userId): array
    {
        $products = Product::findByUser($userId, ['archived' => 'active']);
        $warranties = Warranty::findActiveProductsWarrantiesForUser($userId);
        $recentRepairs = ServiceRecord::findRecentForUser($userId, 5);
        $classified = ExpiryReminderClassifier::classify($warranties);

        $totalPurchaseValue = 0.0;
        foreach ($products as $product) {
            $totalPurchaseValue += (float) $product['purchase_price'];
        }

        return [
            'metrics' => [
                'total_products' => count($products),
                'total_purchase_value' => round($totalPurchaseValue, 2),
                'active_warranties' => $classified['counts']['active'],
                'expiring_soon_warranties' => $classified['counts']['expiring_soon'],
                'expired_warranties' => $classified['counts']['expired'],
                'due_this_week_count' => $classified['counts']['due_this_week'],
                'overdue_count' => $classified['counts']['overdue'],
            ],
            'upcoming_expiries' => array_slice($classified['upcoming'], 0, 6),
            'recent_repairs' => array_map([$this, 'formatRecentRepair'], $recentRepairs),
        ];
    }

    /** @return array{due_this_week: array<int, array<string, mixed>>, overdue: array<int, array<string, mixed>>} */
    public function getReminders(int $userId): array
    {
        $warranties = Warranty::findActiveProductsWarrantiesForUser($userId);
        $classified = ExpiryReminderClassifier::classify($warranties);

        return [
            'due_this_week' => $classified['due_this_week'],
            'overdue' => $classified['overdue'],
        ];
    }

    /**
     * @param array<string, mixed> $row
     * @return array<string, mixed>
     */
    private function formatRecentRepair(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'product_id' => (int) $row['product_id'],
            'product_name' => (string) $row['product_name'],
            'brand' => (string) $row['brand'],
            'service_date' => (string) $row['service_date'],
            'provider' => (string) $row['provider'],
            'issue_description' => (string) $row['issue_description'],
            'cost' => (float) $row['cost'],
        ];
    }
}
