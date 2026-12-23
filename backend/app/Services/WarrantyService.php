<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Product;
use App\Models\Warranty;
use RuntimeException;

final class WarrantyService
{
    /** @return array<int, array<string, mixed>> */
    public function listForProduct(int $productId, int $userId): array
    {
        $this->ensureProductOwnedByUser($productId, $userId);

        $rows = Warranty::findByProductId($productId);
        return array_map([$this, 'formatWarranty'], $rows);
    }

    /**
     * @param array<string, mixed> $input
     * @return array<string, mixed>
     */
    public function createForProduct(int $productId, int $userId, array $input): array
    {
        $this->ensureProductOwnedByUser($productId, $userId);
        $normalized = $this->normalizeWarrantyPayload($input);
        $this->assertValidDateRange($normalized['start_date'], $normalized['expiry_date']);

        $warrantyId = Warranty::create($productId, $normalized);
        $created = Warranty::findById($warrantyId);

        if ($created === null) {
            throw new RuntimeException('Failed to load newly created warranty.', 500);
        }

        return $this->formatWarranty($created);
    }

    /**
     * @param array<string, mixed> $input
     * @return array<string, mixed>
     */
    public function updateWarranty(int $warrantyId, int $userId, array $input): array
    {
        $this->requireOwnedWarrantyRow($warrantyId, $userId);
        $normalized = $this->normalizeWarrantyPayload($input);
        $this->assertValidDateRange($normalized['start_date'], $normalized['expiry_date']);

        Warranty::update($warrantyId, $normalized);
        $updated = Warranty::findById($warrantyId);

        if ($updated === null) {
            throw new RuntimeException('Failed to reload warranty.', 500);
        }

        return $this->formatWarranty($updated);
    }

    public function deleteWarranty(int $warrantyId, int $userId): void
    {
        $this->requireOwnedWarrantyRow($warrantyId, $userId);
        Warranty::delete($warrantyId);
    }

    private function ensureProductOwnedByUser(int $productId, int $userId): void
    {
        $product = Product::findById($productId);
        if ($product === null) {
            throw new RuntimeException('Product not found.', 404);
        }

        if ((int) $product['user_id'] !== $userId) {
            throw new RuntimeException('You do not have permission to access this product.', 403);
        }
    }

    /** @return array<string, mixed> */
    private function requireOwnedWarrantyRow(int $warrantyId, int $userId): array
    {
        $warranty = Warranty::findById($warrantyId);
        if ($warranty === null) {
            throw new RuntimeException('Warranty record not found.', 404);
        }

        if ((int) $warranty['product_owner_id'] !== $userId) {
            throw new RuntimeException('You do not have permission to modify this warranty.', 403);
        }

        return $warranty;
    }

    private function assertValidDateRange(string $startDate, string $expiryDate): void
    {
        if (!WarrantyStatusResolver::isValidDateRange($startDate, $expiryDate)) {
            throw new RuntimeException('Expiry date must be on or after the start date.', 422);
        }
    }

    /**
     * @param array<string, mixed> $input
     * @return array<string, mixed>
     */
    private function normalizeWarrantyPayload(array $input): array
    {
        $coverage = isset($input['coverage_description']) && is_string($input['coverage_description'])
            ? trim($input['coverage_description'])
            : '';

        return [
            'warranty_type' => trim((string) $input['warranty_type']),
            'provider' => trim((string) $input['provider']),
            'coverage_description' => $coverage === '' ? null : $coverage,
            'start_date' => trim((string) $input['start_date']),
            'expiry_date' => trim((string) $input['expiry_date']),
        ];
    }

    /**
     * @param array<string, mixed> $row
     * @return array<string, mixed>
     */
    private function formatWarranty(array $row): array
    {
        $status = WarrantyStatusResolver::resolveForDate((string) $row['expiry_date']);

        return [
            'id' => (int) $row['id'],
            'product_id' => (int) $row['product_id'],
            'warranty_type' => (string) $row['warranty_type'],
            'provider' => (string) $row['provider'],
            'coverage_description' => $row['coverage_description'] !== null ? (string) $row['coverage_description'] : '',
            'start_date' => (string) $row['start_date'],
            'expiry_date' => (string) $row['expiry_date'],
            'document_id' => $row['document_id'] !== null ? (int) $row['document_id'] : null,
            'status' => $status['status'],
            'days_remaining' => $status['days_remaining'],
            'created_at' => $row['created_at'],
            'updated_at' => $row['updated_at'],
        ];
    }
}
