<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/app/Core/Autoloader.php';

use App\Services\SimplePdfBuilder;

function assertPdfCheck(bool $condition, string $testName): void
{
    if (!$condition) {
        fwrite(STDERR, "FAIL [{$testName}]\n");
        exit(1);
    }
    echo "PASS [{$testName}]\n";
}

$builder = new SimplePdfBuilder('WarrantyVault Claim Pack | Test');
$builder->addHeaderBanner(
    'WarrantyVault | Claim Pack',
    'XPS (15-inch) \\ Pro',
    ['label' => 'WARRANTY ACTIVE', 'rgb' => [0.086, 0.639, 0.290]]
);
$builder->addKpiRow([
    ['label' => 'Purchase Price', 'value' => 'Rs. 1,299.00'],
    ['label' => 'Total Ownership', 'value' => 'Rs. 1,384.00', 'highlight' => true],
]);
$builder->addSectionBanner('1. Product Details', 'Purchase summary');
$builder->addDetailGrid([
    ['label' => 'Model', 'value' => 'XPS (15-inch) \\ Pro'],
    ['label' => 'Brand', 'value' => 'Dell'],
]);

$rows = [];
for ($i = 0; $i < 35; $i++) {
    $rows[] = ["2026-12-{$i}", 'Provider', 'Long issue description wrapping nicely across columns', 'Fixed', 'Rs. 45.00'];
}
$builder->addTable(
    [
        ['label' => 'Date', 'width' => 74.0],
        ['label' => 'Provider', 'width' => 112.0],
        ['label' => 'Issue', 'width' => 142.0],
        ['label' => 'Resolution', 'width' => 142.0],
        ['label' => 'Cost', 'width' => 62.0],
    ],
    $rows
);

$pdf = $builder->render();

assertPdfCheck(str_starts_with($pdf, "%PDF-1.4\n"), 'starts with PDF 1.4 header');
assertPdfCheck(str_ends_with($pdf, "%%EOF"), 'ends with EOF marker');
assertPdfCheck(preg_match('/\/Count [2-9]/', $pdf) === 1, 'paginates cleanly across multiple pages');
assertPdfCheck(str_contains($pdf, 'Page 2 of '), 'includes page numbering footer');
assertPdfCheck(str_contains($pdf, 'XPS \\(15-inch\\) \\\\ Pro'), 'escapes parentheses and backslashes');
