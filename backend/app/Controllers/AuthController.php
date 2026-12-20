<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Core\Validator;
use App\Services\AuthService;
use RuntimeException;

final class AuthController
{
    public function __construct(private readonly AuthService $authService = new AuthService())
    {
    }

    public function register(Request $request): void
    {
        $data = $request->body();
        $validator = (new Validator($data))
            ->required('name', 'Name')
            ->required('email', 'Email')
            ->email('email', 'Email')
            ->required('password', 'Password')
            ->minLength('password', 6, 'Password');

        if ($validator->fails()) {
            Response::error('Validation failed.', 422, $validator->errors());
        }

        try {
            $user = $this->authService->register(
                (string) $data['name'],
                (string) $data['email'],
                (string) $data['password']
            );
            Response::success('Registration successful.', ['user' => $user], 201);
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 400);
        }
    }

    public function login(Request $request): void
    {
        $data = $request->body();
        $validator = (new Validator($data))
            ->required('email', 'Email')
            ->email('email', 'Email')
            ->required('password', 'Password');

        if ($validator->fails()) {
            Response::error('Validation failed.', 422, $validator->errors());
        }

        try {
            $user = $this->authService->login(
                (string) $data['email'],
                (string) $data['password']
            );
            Response::success('Login successful.', ['user' => $user]);
        } catch (RuntimeException $exception) {
            Response::error($exception->getMessage(), $exception->getCode() ?: 401);
        }
    }

    public function logout(): void
    {
        $this->authService->logout();
        Response::success('Logged out successfully.');
    }

    public function me(): void
    {
        $user = $this->authService->currentUser();
        if ($user === null) {
            Response::error('Not authenticated.', 401);
        }

        Response::success('Authenticated user.', ['user' => $user]);
    }
}

