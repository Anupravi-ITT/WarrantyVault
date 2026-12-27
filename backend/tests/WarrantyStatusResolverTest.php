<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/app/Core/Autoloader.php';

use App\Services\WarrantyStatusResolver;

function assertSameValue(mixed $expected, mixed $actual, string $testName): void
{
    if ($expected !== $actual) {
        fwrite(STDERR, "FAIL [{$testName}]: expected " . var_export($expected, true) . ', got ' . var_export($actual, true) . "\n");
        exit(1);
    }
    echo "PASS [{$testName}]\n";
}

$today = new DateTimeImmutable('2026-12-21');

$missing = WarrantyStatusResolver::resolveForDate(null, $today);
assertSameValue('none', $missing['status'], 'missing expiry returns none');
assertSameValue(null, $missing['days_remaining'], 'missing expiry has null days_remaining');

$expired = WarrantyStatusResolver::resolveForDate('2026-12-10', $today);
assertSameValue('expired', $expired['status'], 'past date is expired');
assertSameValue(-11, $expired['days_remaining'], 'past date days_remaining is negative');

$dueToday = WarrantyStatusResolver::resolveForDate('2026-12-21', $today);
assertSameValue('expiring_soon', $dueToday['status'], 'today expiry is expiring_soon');
assertSameValue(0, $dueToday['days_remaining'], 'today expiry has 0 days_remaining');

$boundaryThirty = WarrantyStatusResolver::resolveForDate('2027-01-20', $today);
assertSameValue('expiring_soon', $boundaryThirty['status'], '30 days remaining is expiring_soon');
assertSameValue(30, $boundaryThirty['days_remaining'], '30 days boundary exact count');

$activeThirtyOne = WarrantyStatusResolver::resolveForDate('2027-01-21', $today);
assertSameValue('active', $activeThirtyOne['status'], '31 days remaining is active');
assertSameValue(31, $activeThirtyOne['days_remaining'], '31 days count');

assertSameValue(true, WarrantyStatusResolver::isValidDateRange('2026-01-01', '2026-12-31'), 'expiry after start is valid');
assertSameValue(true, WarrantyStatusResolver::isValidDateRange('2026-01-01', '2026-01-01'), 'same-day expiry is valid');
assertSameValue(false, WarrantyStatusResolver::isValidDateRange('2026-05-10', '2026-05-09'), 'expiry before start is invalid');
