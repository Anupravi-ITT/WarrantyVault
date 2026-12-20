<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Category;
use RuntimeException;

final class CategoryService
{
    /** @return array<int, array<string, mixed>> */
    public function listActiveCategories(): array
    {
        return array_map([$this, 'formatCategory'], Category::allActive());
    }

    /** @return array<int, array<string, mixed>> */
    public function listAllCategories(): array
    {
        return array_map([$this, 'formatCategory'], Category::all());
    }

    /** @return array<string, mixed> */
    public function createCategory(string $name, ?string $description): array
    {
        $normalizedName = trim($name);
        if (Category::findByName($normalizedName) !== null) {
            throw new RuntimeException('A category with this name already exists.', 409);
        }

        $cleanDescription = $this->normalizeDescription($description);
        $categoryId = Category::create($normalizedName, $cleanDescription);
        $created = Category::findById($categoryId);

        if ($created === null) {
            throw new RuntimeException('Failed to load newly created category.', 500);
        }

        return $this->formatCategory($created);
    }

    /** @return array<string, mixed> */
    public function updateCategory(int $categoryId, string $name, ?string $description): array
    {
        $existing = Category::findById($categoryId);
        if ($existing === null) {
            throw new RuntimeException('Category not found.', 404);
        }

        $normalizedName = trim($name);
        $duplicate = Category::findByName($normalizedName);
        if ($duplicate !== null && (int) $duplicate['id'] !== $categoryId) {
            throw new RuntimeException('Another category already uses this name.', 409);
        }

        Category::update($categoryId, $normalizedName, $this->normalizeDescription($description));
        $updated = Category::findById($categoryId);

        if ($updated === null) {
            throw new RuntimeException('Failed to reload category.', 500);
        }

        return $this->formatCategory($updated);
    }

    /** @return array<string, mixed> */
    public function setCategoryStatus(int $categoryId, bool $isActive): array
    {
        $existing = Category::findById($categoryId);
        if ($existing === null) {
            throw new RuntimeException('Category not found.', 404);
        }

        Category::setActiveStatus($categoryId, $isActive);
        $updated = Category::findById($categoryId);

        if ($updated === null) {
            throw new RuntimeException('Failed to reload category.', 500);
        }

        return $this->formatCategory($updated);
    }

    private function normalizeDescription(?string $description): ?string
    {
        if ($description === null) {
            return null;
        }

        $trimmed = trim($description);
        return $trimmed === '' ? null : $trimmed;
    }

    /**
     * @param array<string, mixed> $category
     * @return array<string, mixed>
     */
    private function formatCategory(array $category): array
    {
        return [
            'id' => (int) $category['id'],
            'name' => (string) $category['name'],
            'description' => $category['description'] !== null ? (string) $category['description'] : '',
            'is_active' => (bool) $category['is_active'],
            'created_at' => $category['created_at'],
            'updated_at' => $category['updated_at'],
        ];
    }
}
