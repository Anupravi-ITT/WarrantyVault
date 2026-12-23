<?php

declare(strict_types=1);

namespace App\Models;

use App\Core\Database;

final class Document
{
    /** @return array<int, array<string, mixed>> */
    public static function findByProductId(int $productId): array
    {
        $stmt = Database::connection()->prepare(
            'SELECT
                documents.id,
                documents.user_id,
                documents.product_id,
                documents.warranty_id,
                documents.service_record_id,
                documents.document_type,
                documents.stored_filename,
                documents.original_filename,
                documents.mime_type,
                documents.file_size,
                documents.uploaded_at,
                warranties.warranty_type AS warranty_type
             FROM documents
             LEFT JOIN warranties ON warranties.id = documents.warranty_id
             WHERE documents.product_id = :product_id
             ORDER BY documents.uploaded_at DESC, documents.id DESC'
        );
        $stmt->execute(['product_id' => $productId]);

        return $stmt->fetchAll();
    }

    /** @return array<string, mixed>|null */
    public static function findById(int $documentId): ?array
    {
        $stmt = Database::connection()->prepare(
            'SELECT
                documents.id,
                documents.user_id,
                documents.product_id,
                documents.warranty_id,
                documents.service_record_id,
                documents.document_type,
                documents.stored_filename,
                documents.original_filename,
                documents.mime_type,
                documents.file_size,
                documents.uploaded_at,
                warranties.warranty_type AS warranty_type
             FROM documents
             LEFT JOIN warranties ON warranties.id = documents.warranty_id
             WHERE documents.id = :id
             LIMIT 1'
        );
        $stmt->execute(['id' => $documentId]);
        $row = $stmt->fetch();

        return $row === false ? null : $row;
    }

    /** @param array<string, mixed> $data */
    public static function create(array $data): int
    {
        $stmt = Database::connection()->prepare(
            'INSERT INTO documents
                (user_id, product_id, warranty_id, service_record_id, document_type, stored_filename, original_filename, mime_type, file_size)
             VALUES
                (:user_id, :product_id, :warranty_id, :service_record_id, :document_type, :stored_filename, :original_filename, :mime_type, :file_size)'
        );

        $stmt->execute([
            'user_id' => $data['user_id'],
            'product_id' => $data['product_id'],
            'warranty_id' => $data['warranty_id'],
            'service_record_id' => $data['service_record_id'],
            'document_type' => $data['document_type'],
            'stored_filename' => $data['stored_filename'],
            'original_filename' => $data['original_filename'],
            'mime_type' => $data['mime_type'],
            'file_size' => $data['file_size'],
        ]);

        return (int) Database::connection()->lastInsertId();
    }

    public static function delete(int $documentId): void
    {
        $stmt = Database::connection()->prepare('DELETE FROM documents WHERE id = :id');
        $stmt->execute(['id' => $documentId]);
    }
}
