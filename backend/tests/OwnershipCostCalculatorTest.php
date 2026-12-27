<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/app/Core/Autoloader.php';

use App\Services\OwnershipCostCalculator;

function assertCostValue(mixed $expected, mixed $actual, string $testName): void
{
    if ($expected !== $actual) {
        fwrite(STDERR, "FAIL [{$testName}]: expected " . var_export($expected, true) . ', got ' . var_export($actual, true) . "\n");
        exit(1);
    }
    echo "PASS [{$testName}]\n";
}

$noRepairs = OwnershipCostCalculator::summarize(1200.00, []);
assertCostValue(0, $noRepairs['total_repairs'], 'zero repairs count');
assertCostValue(0.0, $noRepairs['total_service_cost'], 'zero service cost');
assertCostValue(1200.0, $noRepairs['total_ownership_cost'], 'ownership cost equals purchase when no repairs');

$withRepairs = OwnershipCostCalculator::summarize(999.99, [
    ['cost' => 0.00],
    ['cost' => 45.50],
    ['cost' => 120.25],
]);
assertCostValue(3, $withRepairs['total_repairs'], 'three repairs counted');
assertCostValue(165.75, $withRepairs['total_service_cost'], 'service cost summed accurately');
assertCostValue(1165.74, $withRepairs['total_ownership_cost'], 'total ownership cost includes purchase and service');
