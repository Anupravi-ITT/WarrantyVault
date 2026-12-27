<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/app/Core/Autoloader.php';

use App\Services\ExpiryReminderClassifier;

function assertReminderCheck(mixed $expected, mixed $actual, string $testName): void
{
    if ($expected !== $actual) {
        fwrite(STDERR, "FAIL [{$testName}]: expected " . var_export($expected, true) . ', got ' . var_export($actual, true) . "\n");
        exit(1);
    }
    echo "PASS [{$testName}]\n";
}

$today = new DateTimeImmutable('2026-12-26');
$sampleWarranties = [
    [
        'id' => 1,
        'product_id' => 10,
        'product_name' => 'Washer',
        'brand' => 'LG',
        'category_name' => 'Home Appliances',
        'warranty_type' => 'Manufacturer',
        'provider' => 'LG',
        'start_date' => '2025-12-26',
        'expiry_date' => '2027-01-02', // +7 days -> due this week & expiring soon
    ],
    [
        'id' => 2,
        'product_id' => 11,
        'product_name' => 'Camera',
        'brand' => 'Sony',
        'category_name' => 'Electronics',
        'warranty_type' => 'Extended',
        'provider' => 'Sony',
        'start_date' => '2025-12-26',
        'expiry_date' => '2027-01-03', // +8 days -> expiring soon, NOT due this week
    ],
    [
        'id' => 3,
        'product_id' => 12,
        'product_name' => 'Chair',
        'brand' => 'Herman Miller',
        'category_name' => 'Furniture',
        'warranty_type' => 'Store Plan',
        'provider' => 'Allstate',
        'start_date' => '2025-01-01',
        'expiry_date' => '2026-12-16', // -10 days -> overdue
    ],
    [
        'id' => 4,
        'product_id' => 13,
        'product_name' => 'Laptop',
        'brand' => 'Apple',
        'category_name' => 'Electronics',
        'warranty_type' => 'Extended',
        'provider' => 'AppleCare+',
        'start_date' => '2026-06-01',
        'expiry_date' => '2027-08-01', // active
    ],
];

$result = ExpiryReminderClassifier::classify($sampleWarranties, $today);

assertReminderCheck(1, $result['counts']['due_this_week'], 'only 0..7 days counted in due_this_week');
assertReminderCheck(2, $result['counts']['expiring_soon'], 'both 7 and 8 days counted in expiring_soon');
assertReminderCheck(1, $result['counts']['overdue'], 'negative days counted in overdue');
assertReminderCheck(1, $result['counts']['active'], 'far expiry counted in active');
assertReminderCheck(10, $result['due_this_week'][0]['product_id'], 'due_this_week contains 7-day warranty');
assertReminderCheck(12, $result['overdue'][0]['product_id'], 'overdue contains expired warranty');
