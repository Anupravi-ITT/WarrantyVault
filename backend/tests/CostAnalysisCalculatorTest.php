<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/app/Core/Autoloader.php';

use App\Services\CostAnalysisCalculator;

function assertAnalysisCheck(mixed $expected, mixed $actual, string $testName): void
{
    if ($expected !== $actual) {
        fwrite(STDERR, "FAIL [{$testName}]: expected " . var_export($expected, true) . ', got ' . var_export($actual, true) . "\n");
        exit(1);
    }
    echo "PASS [{$testName}]\n";
}

$products = [
    [
        'id' => 1,
        'category_id' => 10,
        'category_name' => 'Electronics',
        'name' => 'TV',
        'brand' => 'Sony',
        'purchase_price' => '1000.00',
    ],
    [
        'id' => 2,
        'category_id' => 20,
        'category_name' => 'Home Appliances',
        'name' => 'Washer',
        'brand' => 'LG',
        'purchase_price' => '500.00',
    ],
];

$services = [
    ['product_id' => 1, 'cost' => '100.00'],
    ['product_id' => 1, 'cost' => '50.00'],
];

$result = CostAnalysisCalculator::analyze($products, $services);

assertAnalysisCheck(2, $result['totals']['product_count'], 'counts two products');
assertAnalysisCheck(1500.0, $result['totals']['total_purchase_spend'], 'sums purchase spend');
assertAnalysisCheck(150.0, $result['totals']['total_repair_spend'], 'sums repair spend');
assertAnalysisCheck(1650.0, $result['totals']['total_ownership_cost'], 'sums ownership cost');
assertAnalysisCheck(10.0, $result['totals']['repair_to_purchase_percent'], 'calculates 10% repair ratio');

assertAnalysisCheck('Electronics', $result['by_category'][0]['category_name'], 'highest spending category first');
assertAnalysisCheck(66.7, $result['by_category'][0]['share_percent'], 'calculates category share percent');

assertAnalysisCheck(15.0, $result['by_product'][0]['repair_ratio_percent'], 'calculates TV 15% repair vs purchase');
assertAnalysisCheck(0.0, $result['by_product'][1]['repair_ratio_percent'], 'calculates Washer 0% repair vs purchase');
