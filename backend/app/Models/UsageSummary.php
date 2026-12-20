<?php

declare(strict_types=1);

namespace App\Models;

use App\Core\Database;

final class UsageSummary
{
    /** @return array<string, int> */
    public static function fetchMetrics(): array
    {
        $pdo = Database::connection();

        return [
            'total_users' => self::countRows($pdo, 'SELECT COUNT(*) FROM users'),
            'active_users' => self::countRows($pdo, 'SELECT COUNT(*) FROM users WHERE is_active = 1'),
            'total_categories' => self::countRows($pdo, 'SELECT COUNT(*) FROM categories'),
            'active_categories' => self::countRows($pdo, 'SELECT COUNT(*) FROM categories WHERE is_active = 1'),
            'total_products' => self::countRows($pdo, 'SELECT COUNT(*) FROM products'),
            'total_warranties' => self::countRows($pdo, 'SELECT COUNT(*) FROM warranties'),
            'total_service_records' => self::countRows($pdo, 'SELECT COUNT(*) FROM service_records'),
            'total_documents' => self::countRows($pdo, 'SELECT COUNT(*) FROM documents'),
        ];
    }

    private static function countRows(\PDO $pdo, string $sql): int
    {
        $stmt = $pdo->query($sql);
        return (int) $stmt->fetchColumn();
    }
}
