<?php

declare(strict_types=1);

namespace App\Models;

use App\Core\Database;

final class Warranty
{
    /** @return array<int, array<string, mixed>> */
    public static function findByProductId(int $productId): array
    {
        $stmt = Database::connection()->prepare(
            'SELECT
                warranties.id,
                warranties.product_id,
                warranties.warranty_type,
                warranties.provider,
                warranties.coverage_description,
                warranties.start_date,
                warranties.expiry_date,
                warranties.document_id,
                warranties.created_at,
                warranties.updated_at
             FROM warranties
             WHERE warranties.product_id = :product_id
             ORDER BY warranties.expiry_date DESC, warranties.id DESC'
        );
        $stmt->execute(['product_id' => $productId]);

        return $stmt->fetchAll();
    }

    /** @return array<string, mixed>|null */
    public static function findById(int $warrantyId): ?array
    {
        $stmt = Database::connection()->prepare(
            'SELECT
                warranties.id,
                warranties.product_id,
                warranties.warranty_type,
                warranties.provider,
                warranties.coverage_description,
                warranties.start_date,
                warranties.expiry_date,
                warranties.document_id,
                warranties.created_at,
                warranties.updated_at,
                products.user_id AS product_owner_id
             FROM warranties
             INNER JOIN products ON products.id = warranties.product_id
             WHERE warranties.id = :id
             LIMIT 1'
        );
        $stmt->execute(['id' => $warrantyId]);
        $row = $stmt->fetch();

        return $row === false ? null : $row;
    }

    /** @param array<string, mixed> $data */
    public static function create(int $productId, array $data): int
    {
        $stmt = Database::connection()->prepare(
            'INSERT INTO warranties
                (product_id, warranty_type, provider, coverage_description, start_date, expiry_date)
             VALUES
                (:product_id, :warranty_type, :provider, :coverage_description, :start_date, :expiry_date)'
        );

        $stmt->execute([
            'product_id' => $productId,
            'warranty_type' => $data['warranty_type'],
            'provider' => $data['provider'],
            'coverage_description' => $data['coverage_description'],
            'start_date' => $data['start_date'],
            'expiry_date' => $data['expiry_date'],
        ]);

        return (int) Database::connection()->lastInsertId();
    }

    /** @param array<string, mixed> $data */
    public static function update(int $warrantyId, array $data): void
    {
        $stmt = Database::connection()->prepare(
            'UPDATE warranties
             SET warranty_type = :warranty_type,
                 provider = :provider,
                 coverage_description = :coverage_description,
                 start_date = :start_date,
                 expiry_date = :expiry_date
             WHERE id = :id'
        );

        $stmt->execute([
            'id' => $warrantyId,
            'warranty_type' => $data['warranty_type'],
            'provider' => $data['provider'],
            'coverage_description' => $data['coverage_description'],
            'start_date' => $data['start_date'],
            'expiry_date' => $data['expiry_date'],
        ]);
    }

    public static function delete(int $warrantyId): void
    {
        $stmt = Database::connection()->prepare('DELETE FROM warranties WHERE id = :id');
        $stmt->execute(['id' => $warrantyId]);
    }

    /** @return array<int, array<string, mixed>> */
    public static function findActiveProductsWarrantiesForUser(int $userId): array
    {
        $stmt = Database::connection()->prepare(
            'SELECT
                warranties.id,
                warranties.product_id,
                warranties.warranty_type,
                warranties.provider,
                warranties.start_date,
                warranties.expiry_date,
                products.name AS product_name,
                products.brand,
                categories.name AS category_name
             FROM warranties
             INNER JOIN products ON products.id = warranties.product_id
             INNER JOIN categories ON categories.id = products.category_id
             WHERE products.user_id = :user_id
               AND products.is_archived = 0
             ORDER BY warranties.expiry_date ASC'
        );
        $stmt->execute(['user_id' => $userId]);

        return $stmt->fetchAll();
    }
}
