<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Category;
use App\Models\Product;
use App\Models\ServiceRecord;
use App\Models\Warranty;
use DateTimeImmutable;
use RuntimeException;

final class DemoSeederService
{
    /** @return array{created_products: int, skipped_products: int} */
    public function seedForUser(int $userId, ?DateTimeImmutable $referenceDate = null): array
    {
        $today = ($referenceDate ?? new DateTimeImmutable('today'))->setTime(0, 0);
        $categoryMap = $this->resolveCategoryIds();
        $existingKeys = $this->existingProductKeys($userId);

        $createdCount = 0;
        $skippedCount = 0;

        foreach ($this->buildDemoCatalog($today, $categoryMap) as $item) {
            $key = strtolower($item['product']['name'] . '|' . $item['product']['brand']);
            if (isset($existingKeys[$key])) {
                $skippedCount++;
                continue;
            }

            $productId = Product::create($userId, $item['product']);
            Warranty::create($productId, $item['warranty']);

            if ($item['service'] !== null) {
                ServiceRecord::create($productId, $item['service']);
            }

            $createdCount++;
        }

        return [
            'created_products' => $createdCount,
            'skipped_products' => $skippedCount,
        ];
    }

    /** @return array<string, int> */
    private function resolveCategoryIds(): array
    {
        $categories = Category::allActive();
        if ($categories === []) {
            throw new RuntimeException('No active categories available for demo seeding.', 422);
        }

        $map = [];
        foreach ($categories as $category) {
            $map[strtolower((string) $category['name'])] = (int) $category['id'];
        }

        $fallbackId = (int) $categories[0]['id'];
        return [
            'electronics' => $map['electronics'] ?? $fallbackId,
            'home_appliances' => $map['home appliances'] ?? $fallbackId,
            'furniture' => $map['furniture'] ?? $fallbackId,
        ];
    }

    /** @return array<string, true> */
    private function existingProductKeys(int $userId): array
    {
        $keys = [];
        foreach (Product::findByUser($userId, ['archived' => 'all']) as $product) {
            $key = strtolower((string) $product['name'] . '|' . (string) $product['brand']);
            $keys[$key] = true;
        }
        return $keys;
    }

    /**
     * @param array<string, int> $categoryMap
     * @return array<int, array{product: array<string, mixed>, warranty: array<string, mixed>, service: ?array<string, mixed>}>
     */
    private function buildDemoCatalog(DateTimeImmutable $today, array $categoryMap): array
    {
        return [
            [
                'product' => [
                    'category_id' => $categoryMap['electronics'],
                    'name' => 'MacBook Pro 14 (Demo)',
                    'brand' => 'Apple',
                    'model' => 'M3 Pro',
                    'serial_number' => 'DEMO-MBP-2026',
                    'purchase_date' => $today->modify('-180 days')->format('Y-m-d'),
                    'purchase_price' => '1999.00',
                    'seller' => 'Apple Store',
                ],
                'warranty' => [
                    'warranty_type' => 'Extended Warranty',
                    'provider' => 'AppleCare+',
                    'coverage_description' => 'Hardware defects, battery service, and accidental damage protection.',
                    'start_date' => $today->modify('-180 days')->format('Y-m-d'),
                    'expiry_date' => $today->modify('+185 days')->format('Y-m-d'),
                ],
                'service' => null,
            ],
            [
                'product' => [
                    'category_id' => $categoryMap['home_appliances'],
                    'name' => 'Smart Inverter Washer (Demo)',
                    'brand' => 'LG',
                    'model' => 'WM4000HWA',
                    'serial_number' => 'DEMO-LG-8841',
                    'purchase_date' => $today->modify('-361 days')->format('Y-m-d'),
                    'purchase_price' => '899.00',
                    'seller' => 'Best Buy',
                ],
                'warranty' => [
                    'warranty_type' => 'Manufacturer Warranty',
                    'provider' => 'LG Electronics',
                    'coverage_description' => 'Parts and labor coverage for motor and drum assembly.',
                    'start_date' => $today->modify('-361 days')->format('Y-m-d'),
                    'expiry_date' => $today->modify('+4 days')->format('Y-m-d'),
                ],
                'service' => null,
            ],
            [
                'product' => [
                    'category_id' => $categoryMap['furniture'],
                    'name' => 'Ergonomic Mesh Chair (Demo)',
                    'brand' => 'Herman Miller',
                    'model' => 'Aeron',
                    'serial_number' => 'DEMO-HM-3109',
                    'purchase_date' => $today->modify('-400 days')->format('Y-m-d'),
                    'purchase_price' => '649.00',
                    'seller' => 'Office Depot',
                ],
                'warranty' => [
                    'warranty_type' => 'Store Protection Plan',
                    'provider' => 'Allstate Protection',
                    'coverage_description' => 'Pneumatic cylinder, armrests, and caster replacement.',
                    'start_date' => $today->modify('-400 days')->format('Y-m-d'),
                    'expiry_date' => $today->modify('-14 days')->format('Y-m-d'),
                ],
                'service' => null,
            ],
            [
                'product' => [
                    'category_id' => $categoryMap['electronics'],
                    'name' => 'OLED 55-Inch TV (Demo)',
                    'brand' => 'Sony',
                    'model' => 'XR-55A80L',
                    'serial_number' => 'DEMO-SONY-7720',
                    'purchase_date' => $today->modify('-240 days')->format('Y-m-d'),
                    'purchase_price' => '1399.00',
                    'seller' => 'Amazon',
                ],
                'warranty' => [
                    'warranty_type' => 'Manufacturer Warranty',
                    'provider' => 'Sony Care',
                    'coverage_description' => 'Panel, power board, and HDMI port repair coverage.',
                    'start_date' => $today->modify('-240 days')->format('Y-m-d'),
                    'expiry_date' => $today->modify('+125 days')->format('Y-m-d'),
                ],
                'service' => [
                    'service_date' => $today->modify('-6 days')->format('Y-m-d'),
                    'provider' => 'Sony Authorized Service Center',
                    'issue_description' => 'Intermittent HDMI ARC audio dropout on port 3.',
                    'work_performed' => 'Replaced main HDMI interface board and updated firmware.',
                    'cost' => '85.00',
                    'document_id' => null,
                ],
            ],
        ];
    }
}
