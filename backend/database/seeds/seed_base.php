<?php

declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/app/Core/Autoloader.php';

use App\Core\Database;
use App\Core\Env;

Env::load(dirname(__DIR__, 2) . '/.env');

$pdo = Database::connection();

$defaultCategories = [
    ['Electronics', 'Laptops, smartphones, tablets, cameras, audio gear, and peripherals.'],
    ['Home Appliances', 'Refrigerators, washing machines, microwaves, air conditioners, and kitchen appliances.'],
    ['Furniture', 'Desks, chairs, sofas, beds, tables, and storage units.'],
    ['Other', 'Tools, fitness equipment, accessories, and miscellaneous items.'],
];

$categoryStmt = $pdo->prepare(
    'INSERT IGNORE INTO categories (name, description, is_active) VALUES (:name, :description, 1)'
);

foreach ($defaultCategories as [$name, $description]) {
    $categoryStmt->execute([
        'name' => $name,
        'description' => $description,
    ]);
}

$adminEmail = 'admin@warrantyvault.local';
$checkAdmin = $pdo->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
$checkAdmin->execute(['email' => $adminEmail]);

if ($checkAdmin->fetch() === false) {
    $adminStmt = $pdo->prepare(
        'INSERT INTO users (name, email, password_hash, role, is_active) VALUES (:name, :email, :password_hash, :role, 1)'
    );
    $adminStmt->execute([
        'name' => 'System Administrator',
        'email' => $adminEmail,
        'password_hash' => password_hash('Admin@123', PASSWORD_DEFAULT),
        'role' => 'admin',
    ]);
    echo "Seeded default admin: {$adminEmail} / Admin@123\n";
} else {
    echo "Default admin already exists: {$adminEmail}\n";
}

echo "Default categories ensured.\n";
