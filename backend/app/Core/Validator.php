<?php

declare(strict_types=1);

namespace App\Core;

final class Validator
{
    /** @var array<string, string> */
    private array $errors = [];

    /** @param array<string, mixed> $data */
    public function __construct(private readonly array $data)
    {
    }

    public function required(string $field, string $label): self
    {
        $value = $this->data[$field] ?? null;
        if ($value === null || (is_string($value) && trim($value) === '')) {
            $this->errors[$field] = "{$label} is required.";
        }

        return $this;
    }

    public function email(string $field, string $label = 'Email'): self
    {
        $value = $this->data[$field] ?? null;
        if (is_string($value) && trim($value) !== '' && !filter_var($value, FILTER_VALIDATE_EMAIL)) {
            $this->errors[$field] = "{$label} must be a valid email address.";
        }

        return $this;
    }

    public function minLength(string $field, int $min, string $label): self
    {
        $value = $this->data[$field] ?? null;
        if (is_string($value) && strlen($value) < $min) {
            $this->errors[$field] = "{$label} must be at least {$min} characters.";
        }

        return $this;
    }

    public function numeric(string $field, string $label): self
    {
        $value = $this->data[$field] ?? null;
        if ($value !== null && $value !== '' && !is_numeric($value)) {
            $this->errors[$field] = "{$label} must be a valid number.";
        }

        return $this;
    }

    public function nonNegative(string $field, string $label): self
    {
        $value = $this->data[$field] ?? null;
        if ($value !== null && $value !== '' && (!is_numeric($value) || (float) $value < 0)) {
            $this->errors[$field] = "{$label} must be zero or greater.";
        }

        return $this;
    }

    public function positiveInt(string $field, string $label): self
    {
        $value = $this->data[$field] ?? null;
        if ($value === null || $value === '' || filter_var($value, FILTER_VALIDATE_INT) === false || (int) $value <= 0) {
            $this->errors[$field] = "{$label} must be a valid selection.";
        }

        return $this;
    }

    public function date(string $field, string $label): self
    {
        $value = $this->data[$field] ?? null;
        if (is_string($value) && trim($value) !== '') {
            $parsed = \DateTimeImmutable::createFromFormat('Y-m-d', $value);
            if ($parsed === false || $parsed->format('Y-m-d') !== $value) {
                $this->errors[$field] = "{$label} must be a valid date (YYYY-MM-DD).";
            }
        }

        return $this;
    }

    public function fails(): bool
    {
        return $this->errors !== [];
    }

    /** @return array<string, string> */
    public function errors(): array
    {
        return $this->errors;
    }
}
