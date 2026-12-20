<?php

declare(strict_types=1);

namespace App\Models;

use App\Core\Database;

final class Category
{
    /** @return array<int, array<string, mixed>> */
    public static function allActive(): array
    {
        $stmt = Database::connection()->query(
            'SELECT id, name, description, is_active, created_at, updated_at FROM categories WHERE is_active = 1 ORDER BY name ASC'
        );

        return $stmt->fetchAll();
    }

    /** @return array<int, array<string, mixed>> */
    public static function all(): array
    {
        $stmt = Database::connection()->query(
            'SELECT id, name, description, is_active, created_at, updated_at FROM categories ORDER BY name ASC'
        );

        return $stmt->fetchAll();
    }

    /** @return array<string, mixed>|null */
    public static function findById(int $id): ?array
    {
        $stmt = Database::connection()->prepare(
            'SELECT id, name, description, is_active, created_at, updated_at FROM categories WHERE id = :id LIMIT 1'
        );
        $stmt->execute(['id' => $id]);
        $row = $stmt->fetch();

        return $row === false ? null : $row;
    }

    /** @return array<string, mixed>|null */
    public static function findByName(string $name): ?array
    {
        $stmt = Database::connection()->prepare(
            'SELECT id, name, description, is_active FROM categories WHERE LOWER(name) = LOWER(:name) LIMIT 1'
        );
        $stmt->execute(['name' => $name]);
        $row = $stmt->fetch();

        return $row === false ? null : $row;
    }

    public static function create(string $name, ?string $description): int
    {
        $stmt = Database::connection()->prepare(
            'INSERT INTO categories (name, description, is_active) VALUES (:name, :description, 1)'
        );
        $stmt->execute([
            'name' => $name,
            'description' => $description,
        ]);

        return (int) Database::connection()->lastInsertId();
    }

    public static function update(int $id, string $name, ?string $description): void
    {
        $stmt = Database::connection()->prepare(
            'UPDATE categories SET name = :name, description = :description WHERE id = :id'
        );
        $stmt->execute([
            'id' => $id,
            'name' => $name,
            'description' => $description,
        ]);
    }

    public static function setActiveStatus(int $id, bool $isActive): void
    {
        $stmt = Database::connection()->prepare(
            'UPDATE categories SET is_active = :is_active WHERE id = :id'
        );
        $stmt->execute([
            'id' => $id,
            'is_active' => $isActive ? 1 : 0,
        ]);
    }
}
