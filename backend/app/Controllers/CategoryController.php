<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Core\Validator;
use App\Services\CategoryService;
use RuntimeException;

final class CategoryController
{
    public function __construct(private readonly CategoryService $categoryService = new CategoryService())
    {
    }

    public function index(): void
    {
        $categories = $this->categoryService->listActiveCategories();
        Response::success('Active categories loaded.', ['categories' => $categories]);
    }

    public function adminIndex(): void
    {
        $categories = $this->categoryService->listAllCategories();
        Response::success('All categories loaded.', ['categories' => $categories]);
    }

    public function store(Request $request): void
    {
        $data = $request->body();
        $validator = (new Validator($data))
            ->required('name', 'Category name')
            ->minLength('name', 2, 'Category name');

        if ($validator->fails()) {
            Response::error('Validation failed.', 422, $validator->errors());
        }

        try {
            $category = $this->categoryService->createCategory(
                (string) $data['name'],
                isset($data['description']) ? (string) $data['description'] : null
            );
            Response::success('Category created.', ['category' => $category], 201);
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }

    public function update(Request $request): void
    {
        $categoryId = (int) $request->param('id', '0');
        $data = $request->body();

        $validator = (new Validator($data))
            ->required('name', 'Category name')
            ->minLength('name', 2, 'Category name');

        if ($validator->fails()) {
            Response::error('Validation failed.', 422, $validator->errors());
        }

        try {
            $category = $this->categoryService->updateCategory(
                $categoryId,
                (string) $data['name'],
                isset($data['description']) ? (string) $data['description'] : null
            );
            Response::success('Category updated.', ['category' => $category]);
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }

    public function toggleStatus(Request $request): void
    {
        $categoryId = (int) $request->param('id', '0');
        $data = $request->body();

        if (!array_key_exists('is_active', $data)) {
            Response::error('is_active field is required.', 422);
        }

        try {
            $category = $this->categoryService->setCategoryStatus($categoryId, (bool) $data['is_active']);
            Response::success('Category status updated.', ['category' => $category]);
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }
}
