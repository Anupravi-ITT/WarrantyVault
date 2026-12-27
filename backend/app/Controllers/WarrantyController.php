<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Core\Session;
use App\Core\Validator;
use App\Services\WarrantyService;
use RuntimeException;

final class WarrantyController
{
    public function __construct(private readonly WarrantyService $warrantyService = new WarrantyService())
    {
    }

    public function indexByProduct(Request $request): void
    {
        $productId = (int) $request->param('productId', '0');
        $userId = Session::userId() ?? 0;

        try {
            $warranties = $this->warrantyService->listForProduct($productId, $userId);
            Response::success('Warranties loaded.', ['warranties' => $warranties]);
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }

    public function store(Request $request): void
    {
        $productId = (int) $request->param('productId', '0');
        $data = $request->body();
        $validator = $this->validateWarrantyPayload($data);

        if ($validator->fails()) {
            Response::error('Validation failed.', 422, $validator->errors());
        }

        $userId = Session::userId() ?? 0;

        try {
            $warranty = $this->warrantyService->createForProduct($productId, $userId, $data);
            Response::success('Warranty added.', ['warranty' => $warranty], 201);
        } catch (RuntimeException $exception) {
            $code = $exception->getCode() ?: 400;
            $errors = $code === 422 ? ['expiry_date' => $exception->getMessage()] : [];
            Response::error($exception->getMessage(), $code, $errors);
        }
    }

    public function update(Request $request): void
    {
        $warrantyId = (int) $request->param('id', '0');
        $data = $request->body();
        $validator = $this->validateWarrantyPayload($data);

        if ($validator->fails()) {
            Response::error('Validation failed.', 422, $validator->errors());
        }

        $userId = Session::userId() ?? 0;

        try {
            $warranty = $this->warrantyService->updateWarranty($warrantyId, $userId, $data);
            Response::success('Warranty updated.', ['warranty' => $warranty]);
        } catch (RuntimeException $exception) {
            $code = $exception->getCode() ?: 400;
            $errors = $code === 422 ? ['expiry_date' => $exception->getMessage()] : [];
            Response::error($exception->getMessage(), $code, $errors);
        }
    }

    public function destroy(Request $request): void
    {
        $warrantyId = (int) $request->param('id', '0');
        $userId = Session::userId() ?? 0;

        try {
            $this->warrantyService->deleteWarranty($warrantyId, $userId);
            Response::success('Warranty deleted.');
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }

    /** @param array<string, mixed> $data */
    private function validateWarrantyPayload(array $data): Validator
    {
        return (new Validator($data))
            ->required('warranty_type', 'Warranty type')
            ->required('provider', 'Warranty provider')
            ->required('start_date', 'Start date')
            ->date('start_date', 'Start date')
            ->required('expiry_date', 'Expiry date')
            ->date('expiry_date', 'Expiry date');
    }
}
