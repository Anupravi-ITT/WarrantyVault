<?php

declare(strict_types=1);

namespace App\Services;

use DateTimeImmutable;

final class WarrantyStatusResolver
{
    public const EXPIRING_SOON_DAYS = 30;

    /** @return array{status: string, days_remaining: ?int} */
    public static function resolveForDate(?string $expiryDate, ?DateTimeImmutable $referenceDate = null): array
    {
        if ($expiryDate === null || trim($expiryDate) === '') {
            return [
                'status' => 'none',
                'days_remaining' => null,
            ];
        }

        $today = ($referenceDate ?? new DateTimeImmutable('today'))->setTime(0, 0);
        $expiry = (new DateTimeImmutable($expiryDate))->setTime(0, 0);
        $daysRemaining = (int) $today->diff($expiry)->format('%r%a');

        return [
            'status' => self::classifyDaysRemaining($daysRemaining),
            'days_remaining' => $daysRemaining,
        ];
    }

    public static function isValidDateRange(string $startDate, string $expiryDate): bool
    {
        $start = new DateTimeImmutable($startDate);
        $expiry = new DateTimeImmutable($expiryDate);

        return $expiry >= $start;
    }

    private static function classifyDaysRemaining(int $daysRemaining): string
    {
        if ($daysRemaining < 0) {
            return 'expired';
        }

        if ($daysRemaining <= self::EXPIRING_SOON_DAYS) {
            return 'expiring_soon';
        }

        return 'active';
    }
}
