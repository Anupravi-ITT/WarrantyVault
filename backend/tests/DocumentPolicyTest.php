<?php

declare(strict_types=1);

require_once dirname(__DIR__) . '/app/Core/Autoloader.php';

use App\Services\DocumentService;
use App\Services\LocalFileStorage;

function assertDocumentCheck(mixed $expected, mixed $actual, string $testName): void
{
    if ($expected !== $actual) {
        fwrite(STDERR, "FAIL [{$testName}]: expected " . var_export($expected, true) . ', got ' . var_export($actual, true) . "\n");
        exit(1);
    }
    echo "PASS [{$testName}]\n";
}

assertDocumentCheck(true, DocumentService::isPermittedDocumentType('invoice'), 'invoice type allowed');
assertDocumentCheck(true, DocumentService::isPermittedDocumentType('warranty_certificate'), 'warranty_certificate allowed');
assertDocumentCheck(true, DocumentService::isPermittedDocumentType('service_receipt'), 'service_receipt allowed');
assertDocumentCheck(false, DocumentService::isPermittedDocumentType('executable'), 'unknown type rejected');

assertDocumentCheck('pdf', LocalFileStorage::resolveExtensionForMime('application/pdf'), 'pdf mime maps to pdf');
assertDocumentCheck('jpg', LocalFileStorage::resolveExtensionForMime('image/jpeg'), 'jpeg mime maps to jpg');
assertDocumentCheck('png', LocalFileStorage::resolveExtensionForMime('image/png'), 'png mime maps to png');
assertDocumentCheck('webp', LocalFileStorage::resolveExtensionForMime('image/webp'), 'webp mime maps to webp');
assertDocumentCheck(null, LocalFileStorage::resolveExtensionForMime('text/html'), 'html mime rejected');
assertDocumentCheck(false, LocalFileStorage::isPermittedMimeType('application/x-msdownload'), 'exe mime rejected');
