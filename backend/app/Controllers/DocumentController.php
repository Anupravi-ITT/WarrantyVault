<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Core\Session;
use App\Services\DocumentService;
use RuntimeException;

final class DocumentController
{
    public function __construct(private readonly DocumentService $documentService = new DocumentService())
    {
    }

    public function indexByProduct(Request $request): void
    {
        $productId = (int) $request->param('productId', '0');
        $userId = Session::userId() ?? 0;

        try {
            $documents = $this->documentService->listForProduct($productId, $userId);
            Response::success('Documents loaded.', ['documents' => $documents]);
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }

    public function store(Request $request): void
    {
        $productId = (int) $request->param('productId', '0');
        $userId = Session::userId() ?? 0;
        $uploadedFile = $_FILES['file'] ?? [];

        try {
            $document = $this->documentService->uploadForProduct(
                $productId,
                $userId,
                $request->body(),
                is_array($uploadedFile) ? $uploadedFile : []
            );
            Response::success('Document uploaded.', ['document' => $document], 201);
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }

    public function serveFile(Request $request): void
    {
        $documentId = (int) $request->param('id', '0');
        $userId = Session::userId() ?? 0;
        $forceDownload = $request->queryParam('download') === '1';

        try {
            $result = $this->documentService->getOwnedDocumentFile($documentId, $userId);
            $document = $result['document'];
            $filePath = $result['file_path'];

            $disposition = $forceDownload ? 'attachment' : 'inline';
            $safeName = str_replace('"', '', $document['original_filename']);

            header('Content-Type: ' . $document['mime_type']);
            header("Content-Disposition: {$disposition}; filename=\"{$safeName}\"");
            header('Content-Length: ' . (string) filesize($filePath));
            header('X-Content-Type-Options: nosniff');

            readfile($filePath);
            exit;
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }

    public function destroy(Request $request): void
    {
        $documentId = (int) $request->param('id', '0');
        $userId = Session::userId() ?? 0;

        try {
            $this->documentService->deleteDocument($documentId, $userId);
            Response::success('Document deleted.');
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }
}
