<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Category;
use App\Models\Product;
use RuntimeException;

final class ProductService
{
    /**
     * @param array<string, mixed> $filters
     * @return array<int, array<string, mixed>>
     */
    public function listUserProducts(int $userId, array $filters = []): array
    {
        $rows = Product::findByUser($userId, $filters);
        $formatted = array_map([$this, 'formatProduct'], $rows);

        $statusFilter = isset($filters['warranty_status']) ? trim((string) $filters['warranty_status']) : '';
        if ($statusFilter === '' || $statusFilter === 'all') {
            return $formatted;
        }

        return array_values(array_filter(
            $formatted,
            static fn (array $product): bool => $product['warranty_status'] === $statusFilter
        ));
    }

    /** @return array<string, mixed> */
    public function getOwnedProduct(int $productId, int $userId): array
    {
        $product = $this->requireOwnedProductRow($productId, $userId);
        return $this->formatProduct($product);
    }

    /**
     * @param array<string, mixed> $input
     * @return array<string, mixed>
     */
    public function createProduct(int $userId, array $input): array
    {
        $categoryId = (int) $input['category_id'];
        $this->ensureActiveCategoryExists($categoryId);

        $normalized = $this->normalizeProductPayload($input);
        $productId = Product::create($userId, $normalized);

        $created = Product::findById($productId);
        if ($created === null) {
            throw new RuntimeException('Failed to load newly created product.', 500);
        }

        return $this->formatProduct($created);
    }

    /**
     * @param array<string, mixed> $input
     * @return array<string, mixed>
     */
    public function updateProduct(int $productId, int $userId, array $input): array
    {
        $existing = $this->requireOwnedProductRow($productId, $userId);
        $categoryId = (int) $input['category_id'];

        if ($categoryId !== (int) $existing['category_id']) {
            $this->ensureActiveCategoryExists($categoryId);
        }

        Product::update($productId, $this->normalizeProductPayload($input));

        $updated = Product::findById($productId);
        if ($updated === null) {
            throw new RuntimeException('Failed to reload product.', 500);
        }

        return $this->formatProduct($updated);
    }

    /** @return array<string, mixed> */
    public function setArchiveStatus(int $productId, int $userId, bool $isArchived): array
    {
        $this->requireOwnedProductRow($productId, $userId);
        Product::setArchivedStatus($productId, $isArchived);

        $updated = Product::findById($productId);
        if ($updated === null) {
            throw new RuntimeException('Failed to reload product.', 500);
        }

        return $this->formatProduct($updated);
    }

    /** @return array<string, mixed> */
    private function requireOwnedProductRow(int $productId, int $userId): array
    {
        $product = Product::findById($productId);
        if ($product === null) {
            throw new RuntimeException('Product not found.', 404);
        }

        if ((int) $product['user_id'] !== $userId) {
            throw new RuntimeException('You do not have permission to access this product.', 403);
        }

        return $product;
    }

    private function ensureActiveCategoryExists(int $categoryId): void
    {
        $category = Category::findById($categoryId);
        if ($category === null || (int) $category['is_active'] !== 1) {
            throw new RuntimeException('Selected category is unavailable.', 422);
        }
    }

    /**
     * @param array<string, mixed> $input
     * @return array<string, mixed>
     */
    private function normalizeProductPayload(array $input): array
    {
        return [
            'category_id' => (int) $input['category_id'],
            'name' => trim((string) $input['name']),
            'brand' => trim((string) $input['brand']),
            'model' => $this->nullableTrimmed($input['model'] ?? null),
            'serial_number' => $this->nullableTrimmed($input['serial_number'] ?? null),
            'purchase_date' => trim((string) $input['purchase_date']),
            'purchase_price' => number_format((float) $input['purchase_price'], 2, '.', ''),
            'seller' => $this->nullableTrimmed($input['seller'] ?? null),
        ];
    }

    private function nullableTrimmed(mixed $value): ?string
    {
        if (!is_string($value)) {
            return null;
        }

        $trimmed = trim($value);
        return $trimmed === '' ? null : $trimmed;
    }

    /**
     * @param array<string, mixed> $row
     * @return array<string, mixed>
     */
    private function formatProduct(array $row): array
    {
        $warrantyState = WarrantyStatusResolver::resolveForDate(
            $row['latest_warranty_expiry'] !== null ? (string) $row['latest_warranty_expiry'] : null
        );

        return [
            'id' => (int) $row['id'],
            'user_id' => (int) $row['user_id'],
            'category_id' => (int) $row['category_id'],
            'category_name' => (string) $row['category_name'],
            'name' => (string) $row['name'],
            'brand' => (string) $row['brand'],
            'model' => $row['model'] !== null ? (string) $row['model'] : '',
            'serial_number' => $row['serial_number'] !== null ? (string) $row['serial_number'] : '',
            'purchase_date' => (string) $row['purchase_date'],
            'purchase_price' => (float) $row['purchase_price'],
            'seller' => $row['seller'] !== null ? (string) $row['seller'] : '',
            'is_archived' => (bool) $row['is_archived'],
            'warranty_status' => $warrantyState['status'],
            'warranty_days_remaining' => $warrantyState['days_remaining'],
            'latest_warranty_expiry' => $row['latest_warranty_expiry'],
            'warranty_count' => (int) $row['warranty_count'],
            'service_count' => (int) $row['service_count'],
            'created_at' => $row['created_at'],
            'updated_at' => $row['updated_at'],
        ];
    }
}
