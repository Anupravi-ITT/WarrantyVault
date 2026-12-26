<?php

declare(strict_types=1);

namespace App\Models;

use App\Core\Database;

final class ServiceRecord
{
    /** @return array<int, array<string, mixed>> */
    public static function findByProductId(int $productId): array
    {
        $stmt = Database::connection()->prepare(
            'SELECT
                service_records.id,
                service_records.product_id,
                service_records.service_date,
                service_records.provider,
                service_records.issue_description,
                service_records.work_performed,
                service_records.cost,
                service_records.document_id,
                service_records.created_at,
                service_records.updated_at,
                documents.original_filename AS receipt_filename
             FROM service_records
             LEFT JOIN documents ON documents.id = service_records.document_id
             WHERE service_records.product_id = :product_id
             ORDER BY service_records.service_date DESC, service_records.id DESC'
        );
        $stmt->execute(['product_id' => $productId]);

        return $stmt->fetchAll();
    }

    /** @return array<string, mixed>|null */
    public static function findById(int $recordId): ?array
    {
        $stmt = Database::connection()->prepare(
            'SELECT
                service_records.id,
                service_records.product_id,
                service_records.service_date,
                service_records.provider,
                service_records.issue_description,
                service_records.work_performed,
                service_records.cost,
                service_records.document_id,
                service_records.created_at,
                service_records.updated_at,
                products.user_id AS product_owner_id,
                documents.original_filename AS receipt_filename
             FROM service_records
             INNER JOIN products ON products.id = service_records.product_id
             LEFT JOIN documents ON documents.id = service_records.document_id
             WHERE service_records.id = :id
             LIMIT 1'
        );
        $stmt->execute(['id' => $recordId]);
        $row = $stmt->fetch();

        return $row === false ? null : $row;
    }

    /** @param array<string, mixed> $data */
    public static function create(int $productId, array $data): int
    {
        $stmt = Database::connection()->prepare(
            'INSERT INTO service_records
                (product_id, service_date, provider, issue_description, work_performed, cost, document_id)
             VALUES
                (:product_id, :service_date, :provider, :issue_description, :work_performed, :cost, :document_id)'
        );

        $stmt->execute([
            'product_id' => $productId,
            'service_date' => $data['service_date'],
            'provider' => $data['provider'],
            'issue_description' => $data['issue_description'],
            'work_performed' => $data['work_performed'],
            'cost' => $data['cost'],
            'document_id' => $data['document_id'],
        ]);

        return (int) Database::connection()->lastInsertId();
    }

    /** @param array<string, mixed> $data */
    public static function update(int $recordId, array $data): void
    {
        $stmt = Database::connection()->prepare(
            'UPDATE service_records
             SET service_date = :service_date,
                 provider = :provider,
                 issue_description = :issue_description,
                 work_performed = :work_performed,
                 cost = :cost,
                 document_id = :document_id
             WHERE id = :id'
        );

        $stmt->execute([
            'id' => $recordId,
            'service_date' => $data['service_date'],
            'provider' => $data['provider'],
            'issue_description' => $data['issue_description'],
            'work_performed' => $data['work_performed'],
            'cost' => $data['cost'],
            'document_id' => $data['document_id'],
        ]);
    }

    public static function delete(int $recordId): void
    {
        $stmt = Database::connection()->prepare('DELETE FROM service_records WHERE id = :id');
        $stmt->execute(['id' => $recordId]);
    }

    /** @return array<int, array<string, mixed>> */
    public static function findRecentForUser(int $userId, int $limit = 5): array
    {
        $safeLimit = max(1, min(20, $limit));
        $stmt = Database::connection()->prepare(
            "SELECT
                service_records.id,
                service_records.product_id,
                service_records.service_date,
                service_records.provider,
                service_records.issue_description,
                service_records.cost,
                products.name AS product_name,
                products.brand
             FROM service_records
             INNER JOIN products ON products.id = service_records.product_id
             WHERE products.user_id = :user_id
               AND products.is_archived = 0
             ORDER BY service_records.service_date DESC, service_records.id DESC
             LIMIT {$safeLimit}"
        );
        $stmt->execute(['user_id' => $userId]);

        return $stmt->fetchAll();
    }

    /** @return array<int, array<string, mixed>> */
    public static function findAllForUser(int $userId): array
    {
        $stmt = Database::connection()->prepare(
            'SELECT
                service_records.id,
                service_records.product_id,
                service_records.service_date,
                service_records.provider,
                service_records.cost
             FROM service_records
             INNER JOIN products ON products.id = service_records.product_id
             WHERE products.user_id = :user_id
               AND products.is_archived = 0
             ORDER BY service_records.service_date DESC'
        );
        $stmt->execute(['user_id' => $userId]);

        return $stmt->fetchAll();
    }
}
