<?php

declare(strict_types=1);

namespace App\Models;

use App\Core\Database;

final class Product
{
    private const ARCHIVE_FLAG_ACTIVE = 0;
    private const ARCHIVE_FLAG_ARCHIVED = 1;

    private const BASE_SELECT_QUERY = '
        SELECT
            products.id,
            products.user_id,
            products.category_id,
            categories.name AS category_name,
            products.name,
            products.brand,
            products.model,
            products.serial_number,
            products.purchase_date,
            products.purchase_price,
            products.seller,
            products.is_archived,
            products.created_at,
            products.updated_at,
            MAX(warranties.expiry_date) AS latest_warranty_expiry,
            COUNT(DISTINCT warranties.id) AS warranty_count,
            COUNT(DISTINCT service_records.id) AS service_count
        FROM products
        INNER JOIN categories ON categories.id = products.category_id
        LEFT JOIN warranties ON warranties.product_id = products.id
        LEFT JOIN service_records ON service_records.product_id = products.id
    ';

    /**
     * @param array<string, mixed> $filters
     * @return array<int, array<string, mixed>>
     */
    public static function findByUser(int $userId, array $filters = []): array
    {
        [$whereClause, $params] = self::buildFilterConditions($userId, $filters);

        $sql = self::BASE_SELECT_QUERY . "
            WHERE {$whereClause}
            GROUP BY products.id, categories.name
            ORDER BY products.is_archived ASC, products.created_at DESC
        ";

        $stmt = Database::connection()->prepare($sql);
        $stmt->execute($params);

        return $stmt->fetchAll();
    }

    /** @return array<string, mixed>|null */
    public static function findById(int $productId): ?array
    {
        $sql = self::BASE_SELECT_QUERY . '
            WHERE products.id = :id
            GROUP BY products.id, categories.name
            LIMIT 1
        ';

        $stmt = Database::connection()->prepare($sql);
        $stmt->execute(['id' => $productId]);
        $row = $stmt->fetch();

        return $row === false ? null : $row;
    }

    /** @param array<string, mixed> $data */
    public static function create(int $userId, array $data): int
    {
        $stmt = Database::connection()->prepare(
            'INSERT INTO products
                (user_id, category_id, name, brand, model, serial_number, purchase_date, purchase_price, seller, is_archived)
             VALUES
                (:user_id, :category_id, :name, :brand, :model, :serial_number, :purchase_date, :purchase_price, :seller, :is_archived)'
        );

        $stmt->execute([
            'user_id' => $userId,
            'category_id' => $data['category_id'],
            'name' => $data['name'],
            'brand' => $data['brand'],
            'model' => $data['model'],
            'serial_number' => $data['serial_number'],
            'purchase_date' => $data['purchase_date'],
            'purchase_price' => $data['purchase_price'],
            'seller' => $data['seller'],
            'is_archived' => self::ARCHIVE_FLAG_ACTIVE,
        ]);

        return (int) Database::connection()->lastInsertId();
    }

    /** @param array<string, mixed> $data */
    public static function update(int $productId, array $data): void
    {
        $stmt = Database::connection()->prepare(
            'UPDATE products
             SET category_id = :category_id,
                 name = :name,
                 brand = :brand,
                 model = :model,
                 serial_number = :serial_number,
                 purchase_date = :purchase_date,
                 purchase_price = :purchase_price,
                 seller = :seller
             WHERE id = :id'
        );

        $stmt->execute([
            'id' => $productId,
            'category_id' => $data['category_id'],
            'name' => $data['name'],
            'brand' => $data['brand'],
            'model' => $data['model'],
            'serial_number' => $data['serial_number'],
            'purchase_date' => $data['purchase_date'],
            'purchase_price' => $data['purchase_price'],
            'seller' => $data['seller'],
        ]);
    }

    public static function setArchivedStatus(int $productId, bool $isArchived): void
    {
        $stmt = Database::connection()->prepare(
            'UPDATE products SET is_archived = :is_archived WHERE id = :id'
        );
        $stmt->execute([
            'id' => $productId,
            'is_archived' => $isArchived ? self::ARCHIVE_FLAG_ARCHIVED : self::ARCHIVE_FLAG_ACTIVE,
        ]);
    }

    /**
     * @param array<string, mixed> $filters
     * @return array{0: string, 1: array<string, mixed>}
     */
    private static function buildFilterConditions(int $userId, array $filters): array
    {
        $conditions = ['products.user_id = :user_id'];
        $params = ['user_id' => $userId];

        $archivedFilter = $filters['archived'] ?? 'active';
        if ($archivedFilter === 'active') {
            $conditions[] = 'products.is_archived = :is_archived';
            $params['is_archived'] = self::ARCHIVE_FLAG_ACTIVE;
        } elseif ($archivedFilter === 'archived') {
            $conditions[] = 'products.is_archived = :is_archived';
            $params['is_archived'] = self::ARCHIVE_FLAG_ARCHIVED;
        }

        $categoryId = $filters['category_id'] ?? null;
        if (is_numeric($categoryId) && (int) $categoryId > 0) {
            $conditions[] = 'products.category_id = :category_id';
            $params['category_id'] = (int) $categoryId;
        }

        $searchTerm = isset($filters['q']) ? trim((string) $filters['q']) : '';
        if ($searchTerm !== '') {
            $conditions[] = '(products.name LIKE :search_name OR products.brand LIKE :search_brand OR products.model LIKE :search_model)';
            $likeValue = '%' . $searchTerm . '%';
            $params['search_name'] = $likeValue;
            $params['search_brand'] = $likeValue;
            $params['search_model'] = $likeValue;
        }

        return [implode(' AND ', $conditions), $params];
    }
}
