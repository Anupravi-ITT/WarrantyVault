<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Product;
use RuntimeException;

final class ProductOwnership
{
    /** @return array<string, mixed> */
    public static function requireOwnedProduct(int $productId, int $userId): array
    {
        $product = Product::findById($productId);
        if ($product === null) {
            throw new RuntimeException('Product not found.', 404);
        }

        if ((int) $product['user_id'] !== $userId) {
            throw new RuntimeException('You do not have permission to access this product.', 403);
        }

        return $product;
    }
}
