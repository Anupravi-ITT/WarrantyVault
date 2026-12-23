<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Document;
use App\Models\Warranty;
use RuntimeException;
use Throwable;

final class DocumentService
{
    /** @var array<int, string> */
    public const PERMITTED_TYPES = [
        'invoice',
        'warranty_certificate',
        'service_receipt',
        'other',
    ];

    public function __construct(private readonly LocalFileStorage $storage = new LocalFileStorage())
    {
    }

    /** @return array<int, array<string, mixed>> */
    public function listForProduct(int $productId, int $userId): array
    {
        ProductOwnership::requireOwnedProduct($productId, $userId);
        return array_map([$this, 'formatDocument'], Document::findByProductId($productId));
    }

    /**
     * @param array<string, mixed> $input
     * @param array<string, mixed> $uploadedFile
     * @return array<string, mixed>
     */
    public function uploadForProduct(int $productId, int $userId, array $input, array $uploadedFile): array
    {
        ProductOwnership::requireOwnedProduct($productId, $userId);

        $documentType = trim((string) ($input['document_type'] ?? ''));
        if (!self::isPermittedDocumentType($documentType)) {
            throw new RuntimeException('Invalid document type selected.', 422);
        }

        $warrantyId = $this->resolveOptionalWarrantyId($input['warranty_id'] ?? null, $productId);
        $storedFile = $this->storage->storeUploadedFile($uploadedFile);

        try {
            $documentId = Document::create([
                'user_id' => $userId,
                'product_id' => $productId,
                'warranty_id' => $warrantyId,
                'service_record_id' => null,
                'document_type' => $documentType,
                'stored_filename' => $storedFile['stored_filename'],
                'original_filename' => $storedFile['original_filename'],
                'mime_type' => $storedFile['mime_type'],
                'file_size' => $storedFile['file_size'],
            ]);
        } catch (Throwable $exception) {
            $this->storage->deleteFile($storedFile['stored_filename']);
            throw $exception;
        }

        $created = Document::findById($documentId);
        if ($created === null) {
            throw new RuntimeException('Failed to load newly uploaded document.', 500);
        }

        return $this->formatDocument($created);
    }

    /** @return array{document: array<string, mixed>, file_path: string} */
    public function getOwnedDocumentFile(int $documentId, int $userId): array
    {
        $document = $this->requireOwnedDocumentRow($documentId, $userId);
        $filePath = $this->storage->resolveExistingPath((string) $document['stored_filename']);

        return [
            'document' => $this->formatDocument($document),
            'file_path' => $filePath,
        ];
    }

    public function deleteDocument(int $documentId, int $userId): void
    {
        $document = $this->requireOwnedDocumentRow($documentId, $userId);
        Document::delete($documentId);
        $this->storage->deleteFile((string) $document['stored_filename']);
    }

    public static function isPermittedDocumentType(string $documentType): bool
    {
        return in_array($documentType, self::PERMITTED_TYPES, true);
    }

    /** @return array<string, mixed> */
    private function requireOwnedDocumentRow(int $documentId, int $userId): array
    {
        $document = Document::findById($documentId);
        if ($document === null) {
            throw new RuntimeException('Document not found.', 404);
        }

        if ((int) $document['user_id'] !== $userId) {
            throw new RuntimeException('You do not have permission to access this document.', 403);
        }

        return $document;
    }

    private function resolveOptionalWarrantyId(mixed $rawWarrantyId, int $productId): ?int
    {
        if ($rawWarrantyId === null || $rawWarrantyId === '') {
            return null;
        }

        if (filter_var($rawWarrantyId, FILTER_VALIDATE_INT) === false || (int) $rawWarrantyId <= 0) {
            throw new RuntimeException('Invalid warranty reference.', 422);
        }

        $warrantyId = (int) $rawWarrantyId;
        $warranty = Warranty::findById($warrantyId);
        if ($warranty === null || (int) $warranty['product_id'] !== $productId) {
            throw new RuntimeException('Selected warranty does not belong to this product.', 422);
        }

        return $warrantyId;
    }

    /**
     * @param array<string, mixed> $row
     * @return array<string, mixed>
     */
    private function formatDocument(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'product_id' => (int) $row['product_id'],
            'warranty_id' => $row['warranty_id'] !== null ? (int) $row['warranty_id'] : null,
            'warranty_type' => $row['warranty_type'] !== null ? (string) $row['warranty_type'] : null,
            'service_record_id' => $row['service_record_id'] !== null ? (int) $row['service_record_id'] : null,
            'document_type' => (string) $row['document_type'],
            'original_filename' => (string) $row['original_filename'],
            'mime_type' => (string) $row['mime_type'],
            'file_size' => (int) $row['file_size'],
            'uploaded_at' => $row['uploaded_at'],
        ];
    }
}
