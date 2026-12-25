<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Core\Session;
use App\Core\Validator;
use App\Services\ServiceRecordService;
use RuntimeException;

final class ServiceRecordController
{
    public function __construct(private readonly ServiceRecordService $serviceRecordService = new ServiceRecordService())
    {
    }

    public function indexByProduct(Request $request): void
    {
        $productId = (int) $request->param('productId', '0');
        $userId = Session::userId() ?? 0;

        try {
            $result = $this->serviceRecordService->listForProduct($productId, $userId);
            Response::success('Service history loaded.', $result);
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }

    public function store(Request $request): void
    {
        $productId = (int) $request->param('productId', '0');
        $data = $request->body();
        $validator = $this->validateServicePayload($data);

        if ($validator->fails()) {
            Response::error('Validation failed.', 422, $validator->errors());
        }

        $userId = Session::userId() ?? 0;

        try {
            $record = $this->serviceRecordService->createForProduct($productId, $userId, $data);
            Response::success('Service record added.', ['record' => $record], 201);
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }

    public function update(Request $request): void
    {
        $recordId = (int) $request->param('id', '0');
        $data = $request->body();
        $validator = $this->validateServicePayload($data);

        if ($validator->fails()) {
            Response::error('Validation failed.', 422, $validator->errors());
        }

        $userId = Session::userId() ?? 0;

        try {
            $record = $this->serviceRecordService->updateRecord($recordId, $userId, $data);
            Response::success('Service record updated.', ['record' => $record]);
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }

    public function destroy(Request $request): void
    {
        $recordId = (int) $request->param('id', '0');
        $userId = Session::userId() ?? 0;

        try {
            $this->serviceRecordService->deleteRecord($recordId, $userId);
            Response::success('Service record deleted.');
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }

    /** @param array<string, mixed> $data */
    private function validateServicePayload(array $data): Validator
    {
        return (new Validator($data))
            ->required('service_date', 'Service date')
            ->date('service_date', 'Service date')
            ->required('provider', 'Service provider')
            ->required('issue_description', 'Issue description')
            ->required('work_performed', 'Work performed')
            ->required('cost', 'Service cost')
            ->nonNegative('cost', 'Service cost');
    }
}
