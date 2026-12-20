<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\Session;
use App\Models\User;
use RuntimeException;

final class AuthService
{
    /** @return array<string, mixed> */
    public function register(string $name, string $email, string $password): array
    {
        $normalizedEmail = strtolower(trim($email));
        if (User::findByEmail($normalizedEmail) !== null) {
            throw new RuntimeException('An account with this email already exists.', 409);
        }

        $passwordHash = password_hash($password, PASSWORD_DEFAULT);
        $userId = User::create(trim($name), $normalizedEmail, $passwordHash, 'user');
        $user = User::findById($userId);

        if ($user === null) {
            throw new RuntimeException('Failed to load newly created user.', 500);
        }

        $this->establishSession($user);
        return $this->sanitizeUser($user);
    }

    /** @return array<string, mixed> */
    public function login(string $email, string $password): array
    {
        $user = User::findByEmail(strtolower(trim($email)));
        if ($user === null || !password_verify($password, (string) $user['password_hash'])) {
            throw new RuntimeException('Invalid email or password.', 401);
        }

        if ((int) $user['is_active'] !== 1) {
            throw new RuntimeException('Your account has been deactivated. Please contact an administrator.', 403);
        }

        $this->establishSession($user);
        return $this->sanitizeUser($user);
    }

    public function logout(): void
    {
        Session::destroy();
    }

    /** @return array<string, mixed>|null */
    public function currentUser(): ?array
    {
        $userId = Session::userId();
        if ($userId === null) {
            return null;
        }

        $user = User::findById($userId);
        if ($user === null || (int) $user['is_active'] !== 1) {
            Session::destroy();
            return null;
        }

        return $this->sanitizeUser($user);
    }

    /** @param array<string, mixed> $user */
    private function establishSession(array $user): void
    {
        Session::start();
        session_regenerate_id(true);
        Session::set('user_id', (int) $user['id']);
        Session::set('user_role', (string) $user['role']);
    }

    /**
     * @param array<string, mixed> $user
     * @return array<string, mixed>
     */
    private function sanitizeUser(array $user): array
    {
        return [
            'id' => (int) $user['id'],
            'name' => (string) $user['name'],
            'email' => (string) $user['email'],
            'role' => (string) $user['role'],
            'is_active' => (bool) $user['is_active'],
            'created_at' => $user['created_at'],
        ];
    }
}

