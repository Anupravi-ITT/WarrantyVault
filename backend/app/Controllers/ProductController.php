<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Core\Session;
use App\Core\Validator;
use App\Services\ProductService;
use RuntimeException;

final class ProductController
{
    public function __construct(private readonly ProductService $productService = new ProductService())
    {
    }

    public function index(Request $request): void
    {
        $userId = Session::userId() ?? 0;
        $filters = [
            'q' => $request->queryParam('q', ''),
            'category_id' => $request->queryParam('category_id', ''),
            'warranty_status' => $request->queryParam('warranty_status', ''),
            'archived' => $request->queryParam('archived', 'active'),
        ];

        $products = $this->productService->listUserProducts($userId, $filters);
        Response::success('Products loaded.', ['products' => $products]);
    }

    public function show(Request $request): void
    {
        $productId = (int) $request->param('id', '0');
        $userId = Session::userId() ?? 0;

        try {
            $product = $this->productService->getOwnedProduct($productId, $userId);
            Response::success('Product loaded.', ['product' => $product]);
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }

    public function store(Request $request): void
    {
        $data = $request->body();
        $validator = $this->validateProductPayload($data);

        if ($validator->fails()) {
            Response::error('Validation failed.', 422, $validator->errors());
        }

        $userId = Session::userId() ?? 0;

        try {
            $product = $this->productService->createProduct($userId, $data);
            Response::success('Product created.', ['product' => $product], 201);
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }

    public function update(Request $request): void
    {
        $productId = (int) $request->param('id', '0');
        $data = $request->body();
        $validator = $this->validateProductPayload($data);

        if ($validator->fails()) {
            Response::error('Validation failed.', 422, $validator->errors());
        }

        $userId = Session::userId() ?? 0;

        try {
            $product = $this->productService->updateProduct($productId, $userId, $data);
            Response::success('Product updated.', ['product' => $product]);
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }

    public function archive(Request $request): void
    {
        $productId = (int) $request->param('id', '0');
        $data = $request->body();

        if (!array_key_exists('is_archived', $data)) {
            Response::error('is_archived field is required.', 422);
        }

        $userId = Session::userId() ?? 0;

        try {
            $product = $this->productService->setArchiveStatus(
                $productId,
                $userId,
                (bool) $data['is_archived']
            );
            Response::success('Product archive status updated.', ['product' => $product]);
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }

    /** @param array<string, mixed> $data */
    private function validateProductPayload(array $data): Validator
    {
        return (new Validator($data))
            ->required('name', 'Product name')
            ->minLength('name', 2, 'Product name')
            ->required('brand', 'Brand')
            ->positiveInt('category_id', 'Category')
            ->required('purchase_date', 'Purchase date')
            ->date('purchase_date', 'Purchase date')
            ->required('purchase_price', 'Purchase price')
            ->nonNegative('purchase_price', 'Purchase price');
    }
}
