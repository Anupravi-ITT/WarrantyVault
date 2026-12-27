<?php

declare(strict_types=1);

namespace App\Services;

use DateTimeImmutable;

final class ExpiryReminderClassifier
{
    public const DUE_THIS_WEEK_MAX_DAYS = 7;

    /**
     * @param array<int, array<string, mixed>> $warrantyRows
     * @return array{
     *   due_this_week: array<int, array<string, mixed>>,
     *   overdue: array<int, array<string, mixed>>,
     *   upcoming: array<int, array<string, mixed>>,
     *   counts: array{active: int, expiring_soon: int, expired: int, due_this_week: int, overdue: int}
     * }
     */
    public static function classify(array $warrantyRows, ?DateTimeImmutable $referenceDate = null): array
    {
        $dueThisWeek = [];
        $overdue = [];
        $upcoming = [];
        $counts = [
            'active' => 0,
            'expiring_soon' => 0,
            'expired' => 0,
            'due_this_week' => 0,
            'overdue' => 0,
        ];

        foreach ($warrantyRows as $row) {
            $resolved = WarrantyStatusResolver::resolveForDate(
                (string) $row['expiry_date'],
                $referenceDate
            );
            $enriched = self::buildReminderEntry($row, $resolved['status'], $resolved['days_remaining']);
            $days = $resolved['days_remaining'];

            if ($resolved['status'] === 'active') {
                $counts['active']++;
            } elseif ($resolved['status'] === 'expiring_soon') {
                $counts['expiring_soon']++;
                $upcoming[] = $enriched;
            } elseif ($resolved['status'] === 'expired') {
                $counts['expired']++;
            }

            if ($days !== null && $days >= 0 && $days <= self::DUE_THIS_WEEK_MAX_DAYS) {
                $dueThisWeek[] = $enriched;
                $counts['due_this_week']++;
            } elseif ($days !== null && $days < 0) {
                $overdue[] = $enriched;
                $counts['overdue']++;
            }
        }

        usort($dueThisWeek, static fn (array $a, array $b): int => $a['days_remaining'] <=> $b['days_remaining']);
        usort($upcoming, static fn (array $a, array $b): int => $a['days_remaining'] <=> $b['days_remaining']);
        usort($overdue, static fn (array $a, array $b): int => $b['days_remaining'] <=> $a['days_remaining']);

        return [
            'due_this_week' => $dueThisWeek,
            'overdue' => $overdue,
            'upcoming' => $upcoming,
            'counts' => $counts,
        ];
    }

    /**
     * @param array<string, mixed> $row
     * @return array<string, mixed>
     */
    private static function buildReminderEntry(array $row, string $status, ?int $daysRemaining): array
    {
        return [
            'warranty_id' => (int) $row['id'],
            'product_id' => (int) $row['product_id'],
            'product_name' => (string) ($row['product_name'] ?? ''),
            'brand' => (string) ($row['brand'] ?? ''),
            'category_name' => (string) ($row['category_name'] ?? ''),
            'warranty_type' => (string) $row['warranty_type'],
            'provider' => (string) $row['provider'],
            'start_date' => (string) $row['start_date'],
            'expiry_date' => (string) $row['expiry_date'],
            'status' => $status,
            'days_remaining' => $daysRemaining,
        ];
    }
}
