<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Document;
use App\Models\ServiceRecord;
use RuntimeException;

final class ServiceRecordService
{
    /** @return array{records: array<int, array<string, mixed>>, summary: array<string, float|int>} */
    public function listForProduct(int $productId, int $userId): array
    {
        $product = ProductOwnership::requireOwnedProduct($productId, $userId);
        $records = array_map([$this, 'formatRecord'], ServiceRecord::findByProductId($productId));
        $summary = OwnershipCostCalculator::summarize((float) $product['purchase_price'], $records);

        return [
            'records' => $records,
            'summary' => $summary,
        ];
    }

    /**
     * @param array<string, mixed> $input
     * @return array<string, mixed>
     */
    public function createForProduct(int $productId, int $userId, array $input): array
    {
        ProductOwnership::requireOwnedProduct($productId, $userId);
        $normalized = $this->normalizePayload($input, $productId);

        $recordId = ServiceRecord::create($productId, $normalized);
        $created = ServiceRecord::findById($recordId);

        if ($created === null) {
            throw new RuntimeException('Failed to load newly created service record.', 500);
        }

        return $this->formatRecord($created);
    }

    /**
     * @param array<string, mixed> $input
     * @return array<string, mixed>
     */
    public function updateRecord(int $recordId, int $userId, array $input): array
    {
        $existing = $this->requireOwnedRecordRow($recordId, $userId);
        $normalized = $this->normalizePayload($input, (int) $existing['product_id']);

        ServiceRecord::update($recordId, $normalized);
        $updated = ServiceRecord::findById($recordId);

        if ($updated === null) {
            throw new RuntimeException('Failed to reload service record.', 500);
        }

        return $this->formatRecord($updated);
    }

    public function deleteRecord(int $recordId, int $userId): void
    {
        $this->requireOwnedRecordRow($recordId, $userId);
        ServiceRecord::delete($recordId);
    }

    /** @return array<string, mixed> */
    private function requireOwnedRecordRow(int $recordId, int $userId): array
    {
        $record = ServiceRecord::findById($recordId);
        if ($record === null) {
            throw new RuntimeException('Service record not found.', 404);
        }

        if ((int) $record['product_owner_id'] !== $userId) {
            throw new RuntimeException('You do not have permission to modify this service record.', 403);
        }

        return $record;
    }

    /**
     * @param array<string, mixed> $input
     * @return array<string, mixed>
     */
    private function normalizePayload(array $input, int $productId): array
    {
        $documentId = $this->resolveOptionalDocumentId($input['document_id'] ?? null, $productId);

        return [
            'service_date' => trim((string) $input['service_date']),
            'provider' => trim((string) $input['provider']),
            'issue_description' => trim((string) $input['issue_description']),
            'work_performed' => trim((string) $input['work_performed']),
            'cost' => number_format((float) ($input['cost'] ?? 0), 2, '.', ''),
            'document_id' => $documentId,
        ];
    }

    private function resolveOptionalDocumentId(mixed $rawDocumentId, int $productId): ?int
    {
        if ($rawDocumentId === null || $rawDocumentId === '') {
            return null;
        }

        if (filter_var($rawDocumentId, FILTER_VALIDATE_INT) === false || (int) $rawDocumentId <= 0) {
            throw new RuntimeException('Invalid receipt document selection.', 422);
        }

        $documentId = (int) $rawDocumentId;
        $document = Document::findById($documentId);
        if ($document === null || (int) $document['product_id'] !== $productId) {
            throw new RuntimeException('Selected receipt does not belong to this product.', 422);
        }

        return $documentId;
    }

    /**
     * @param array<string, mixed> $row
     * @return array<string, mixed>
     */
    private function formatRecord(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'product_id' => (int) $row['product_id'],
            'service_date' => (string) $row['service_date'],
            'provider' => (string) $row['provider'],
            'issue_description' => (string) $row['issue_description'],
            'work_performed' => (string) $row['work_performed'],
            'cost' => (float) $row['cost'],
            'document_id' => $row['document_id'] !== null ? (int) $row['document_id'] : null,
            'receipt_filename' => $row['receipt_filename'] !== null ? (string) $row['receipt_filename'] : null,
            'created_at' => $row['created_at'],
            'updated_at' => $row['updated_at'],
        ];
    }
}
