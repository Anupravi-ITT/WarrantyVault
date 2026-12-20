<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\UsageSummary;
use App\Models\User;
use RuntimeException;

final class AdminService
{
    /** @return array<string, int> */
    public function getUsageSummary(): array
    {
        return UsageSummary::fetchMetrics();
    }

    /** @return array<int, array<string, mixed>> */
    public function listUsers(): array
    {
        return array_map(static fn (array $user): array => [
            'id' => (int) $user['id'],
            'name' => (string) $user['name'],
            'email' => (string) $user['email'],
            'role' => (string) $user['role'],
            'is_active' => (bool) $user['is_active'],
            'created_at' => $user['created_at'],
        ], User::all());
    }

    /** @return array<string, mixed> */
    public function setUserActiveStatus(int $targetUserId, int $actingAdminId, bool $isActive): array
    {
        $user = User::findById($targetUserId);
        if ($user === null) {
            throw new RuntimeException('User not found.', 404);
        }

        if ($targetUserId === $actingAdminId && !$isActive) {
            throw new RuntimeException('You cannot deactivate your own administrator account.', 400);
        }

        User::setActiveStatus($targetUserId, $isActive);
        $updated = User::findById($targetUserId);

        if ($updated === null) {
            throw new RuntimeException('Failed to reload user.', 500);
        }

        return [
            'id' => (int) $updated['id'],
            'name' => (string) $updated['name'],
            'email' => (string) $updated['email'],
            'role' => (string) $updated['role'],
            'is_active' => (bool) $updated['is_active'],
            'created_at' => $updated['created_at'],
        ];
    }
}
