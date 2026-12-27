<?php

declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/app/Core/Autoloader.php';

use App\Core\Env;
use App\Models\User;
use App\Services\DemoSeederService;

Env::load(dirname(__DIR__, 2) . '/.env');

$demoEmail = 'demo@warrantyvault.local';
$existingUser = User::findByEmail($demoEmail);

if ($existingUser === null) {
    $userId = User::create(
        'Demo User',
        $demoEmail,
        password_hash('Demo@123', PASSWORD_DEFAULT),
        'user'
    );
    echo "Created demo user: {$demoEmail} / Demo@123\n";
} else {
    $userId = (int) $existingUser['id'];
    echo "Using existing demo user: {$demoEmail}\n";
}

$seeder = new DemoSeederService();
$result = $seeder->seedForUser($userId);
echo "Demo seed complete: {$result['created_products']} created, {$result['skipped_products']} already present.\n";
