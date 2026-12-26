<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Document;
use App\Models\ServiceRecord;
use App\Models\Warranty;

final class ClaimPackService
{
    /** @return array{filename: string, content: string} */
    public function buildForProduct(int $productId, int $userId): array
    {
        $product = ProductOwnership::requireOwnedProduct($productId, $userId);
        $warranties = Warranty::findByProductId($productId);
        $documents = Document::findByProductId($productId);
        $serviceRecords = ServiceRecord::findByProductId($productId);
        $costSummary = OwnershipCostCalculator::summarize((float) $product['purchase_price'], $serviceRecords);

        $productBadge = $this->resolveBannerBadge(
            $product['latest_warranty_expiry'] !== null ? (string) $product['latest_warranty_expiry'] : null
        );

        $pdf = new SimplePdfBuilder('WarrantyVault Claim Pack  |  Product #' . $productId . '  |  Generated ' . date('Y-m-d'));
        $pdf->addHeaderBanner(
            'WarrantyVault  |  Claim Pack',
            (string) $product['name'] . ' (' . (string) $product['brand'] . ')  -  Generated ' . date('M j, Y'),
            $productBadge
        );

        $pdf->addKpiRow([
            ['label' => 'Purchase Price', 'value' => 'Rs. ' . number_format($costSummary['purchase_price'], 2)],
            ['label' => 'Service Spend', 'value' => 'Rs. ' . number_format($costSummary['total_service_cost'], 2)],
            ['label' => 'Total Ownership', 'value' => 'Rs. ' . number_format($costSummary['total_ownership_cost'], 2), 'highlight' => true],
            ['label' => 'Repairs Logged', 'value' => $costSummary['total_repairs'] . ($costSummary['total_repairs'] === 1 ? ' record' : ' records')],
        ]);

        $this->appendProductSection($pdf, $product);
        $this->appendDocumentsSection($pdf, $documents);
        $this->appendWarrantiesSection($pdf, $warranties);
        $this->appendServiceHistorySection($pdf, $serviceRecords);

        $slug = preg_replace('/[^a-z0-9]+/i', '-', strtolower((string) $product['name']));
        $safeSlug = trim(is_string($slug) ? $slug : 'product', '-') ?: 'product';

        return [
            'filename' => "claim-pack-{$safeSlug}-{$productId}.pdf",
            'content' => $pdf->render(),
        ];
    }

    /** @param array<string, mixed> $product */
    private function appendProductSection(SimplePdfBuilder $pdf, array $product): void
    {
        $pdf->addSectionBanner('1. Product & Purchase Details', 'Official ownership and purchase identification summary.');

        $brandModel = trim((string) $product['brand'] . (($product['model'] ?? '') !== '' ? ' · ' . (string) $product['model'] : ''));

        $pdf->addDetailGrid([
            ['label' => 'Product Name', 'value' => (string) $product['name']],
            ['label' => 'Brand / Model', 'value' => $brandModel],
            ['label' => 'Category', 'value' => (string) $product['category_name']],
            ['label' => 'Serial Number', 'value' => ($product['serial_number'] ?? '') !== '' ? (string) $product['serial_number'] : 'Not provided'],
            ['label' => 'Purchase Date', 'value' => (string) $product['purchase_date']],
            ['label' => 'Purchase Price', 'value' => 'Rs. ' . number_format((float) $product['purchase_price'], 2)],
            ['label' => 'Seller / Store', 'value' => ($product['seller'] ?? '') !== '' ? (string) $product['seller'] : 'Not provided'],
            ['label' => 'Vault Record ID', 'value' => '#' . (string) $product['id']],
        ]);
    }

    /** @param array<int, array<string, mixed>> $documents */
    private function appendDocumentsSection(SimplePdfBuilder $pdf, array $documents): void
    {
        $pdf->addSectionBanner('2. Purchase Invoice & Supporting Documents', 'Uploaded proof of purchase, certificates, and service receipts.');

        if ($documents === []) {
            $pdf->addNoticeBox('No purchase invoice, certificate, or receipt has been uploaded for this product yet.');
            return;
        }

        $invoices = array_values(array_filter(
            $documents,
            static fn (array $doc): bool => $doc['document_type'] === 'invoice'
        ));

        $pdf->addNoticeBox(
            $invoices !== []
                ? 'Purchase Invoice Available: ' . count($invoices) . ' purchase invoice file(s) attached in WarrantyVault.'
                : 'No purchase invoice file attached; supporting document(s) listed below.',
            $invoices !== []
        );

        $rows = [];
        foreach ($documents as $index => $doc) {
            $rows[] = [
                (string) ($index + 1),
                $this->formatDocumentType((string) $doc['document_type']),
                (string) $doc['original_filename'],
                number_format(((int) $doc['file_size']) / 1024, 1) . ' KB',
                substr((string) $doc['uploaded_at'], 0, 10),
            ];
        }

        $pdf->addTable(
            [
                ['label' => '#', 'width' => 28.0],
                ['label' => 'Type', 'width' => 114.0],
                ['label' => 'File Name', 'width' => 240.0],
                ['label' => 'Size', 'width' => 68.0],
                ['label' => 'Uploaded', 'width' => 82.0],
            ],
            $rows
        );
    }

    /** @param array<int, array<string, mixed>> $warranties */
    private function appendWarrantiesSection(SimplePdfBuilder $pdf, array $warranties): void
    {
        $pdf->addSectionBanner('3. Warranty Coverage', 'Active, expiring, and historical coverage records for this product.');

        if ($warranties === []) {
            $pdf->addNoticeBox('No warranty coverage records have been added for this product.');
            return;
        }

        foreach ($warranties as $warranty) {
            $resolved = WarrantyStatusResolver::resolveForDate((string) $warranty['expiry_date']);
            $daysText = $this->formatDaysText($resolved['days_remaining']);
            $meta = "Provider: {$warranty['provider']}  |  Valid: {$warranty['start_date']} to {$warranty['expiry_date']}  ({$daysText})";
            $coverage = ($warranty['coverage_description'] ?? '') !== ''
                ? 'Coverage: ' . (string) $warranty['coverage_description']
                : '';

            $pdf->addCard(
                (string) $warranty['warranty_type'],
                $meta,
                $coverage,
                $this->resolveCardBadge($resolved['status'])
            );
        }
    }

    /** @param array<int, array<string, mixed>> $serviceRecords */
    private function appendServiceHistorySection(SimplePdfBuilder $pdf, array $serviceRecords): void
    {
        $pdf->addSectionBanner('4. Service & Repair History', 'Chronological maintenance, diagnostics, and repair cost log.');

        if ($serviceRecords === []) {
            $pdf->addNoticeBox('No service or repair records have been logged for this product.');
            return;
        }

        $rows = [];
        foreach ($serviceRecords as $record) {
            $rows[] = [
                (string) $record['service_date'],
                (string) $record['provider'],
                (string) $record['issue_description'],
                (string) $record['work_performed'],
                'Rs. ' . number_format((float) $record['cost'], 2),
            ];
        }

        $pdf->addTable(
            [
                ['label' => 'Date', 'width' => 74.0],
                ['label' => 'Provider', 'width' => 112.0],
                ['label' => 'Issue', 'width' => 142.0],
                ['label' => 'Resolution', 'width' => 142.0],
                ['label' => 'Cost', 'width' => 62.0],
            ],
            $rows
        );
    }

    /** @return array{label: string, rgb: array{0: float, 1: float, 2: float}} */
    private function resolveBannerBadge(?string $expiryDate): array
    {
        $resolved = WarrantyStatusResolver::resolveForDate($expiryDate);

        return match ($resolved['status']) {
            'active' => ['label' => 'WARRANTY ACTIVE', 'rgb' => [0.086, 0.639, 0.290]],
            'expiring_soon' => ['label' => 'EXPIRING SOON', 'rgb' => [0.851, 0.467, 0.024]],
            'expired' => ['label' => 'WARRANTY EXPIRED', 'rgb' => [0.863, 0.149, 0.149]],
            default => ['label' => 'NO WARRANTY', 'rgb' => [0.392, 0.455, 0.545]],
        };
    }

    /** @return array{label: string, fillRgb: array{0: float, 1: float, 2: float}, textRgb: array{0: float, 1: float, 2: float}} */
    private function resolveCardBadge(string $status): array
    {
        return match ($status) {
            'active' => [
                'label' => 'ACTIVE',
                'fillRgb' => [0.863, 0.988, 0.906],
                'textRgb' => [0.086, 0.396, 0.204],
            ],
            'expiring_soon' => [
                'label' => 'EXPIRING SOON',
                'fillRgb' => [0.996, 0.953, 0.780],
                'textRgb' => [0.573, 0.251, 0.055],
            ],
            default => [
                'label' => 'EXPIRED',
                'fillRgb' => [0.996, 0.886, 0.886],
                'textRgb' => [0.600, 0.106, 0.106],
            ],
        };
    }

    private function formatDocumentType(string $documentType): string
    {
        return match ($documentType) {
            'invoice' => 'Purchase Invoice',
            'warranty_certificate' => 'Warranty Certificate',
            'service_receipt' => 'Service Receipt',
            default => 'Other Document',
        };
    }

    private function formatDaysText(?int $daysRemaining): string
    {
        if ($daysRemaining === null) {
            return 'unknown expiry';
        }
        if ($daysRemaining === 0) {
            return 'expires today';
        }
        if ($daysRemaining > 0) {
            return "{$daysRemaining} days left";
        }

        return 'expired ' . abs($daysRemaining) . ' days ago';
    }
}
