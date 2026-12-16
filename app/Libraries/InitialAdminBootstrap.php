<?php

namespace App\Libraries;

use App\Models\UserModel;
use RuntimeException;

class InitialAdminBootstrap
{
    public function ensureAdminExists(): bool
    {
        $users = new UserModel();
        if ($users->where('role', 'admin')->countAllResults() > 0) {
            return false;
        }

        $username = trim((string) getenv('INITIAL_ADMIN_USERNAME'));
        $fullName = trim((string) (getenv('INITIAL_ADMIN_NAME') ?: 'Administrator'));
        $password = (string) getenv('INITIAL_ADMIN_PASSWORD');

        if ($username === '' || strlen($password) < 14 || strlen($password) > 72) {
            throw new RuntimeException('Set INITIAL_ADMIN_USERNAME and an INITIAL_ADMIN_PASSWORD between 14 and 72 bytes before startup.');
        }

        if ($users->where('username', $username)->first()) {
            throw new RuntimeException('The bootstrap username is already assigned to a non-admin account.');
        }

        $users->insert([
            'id'            => Uuid::v4(),
            'username'      => $username,
            'full_name'     => $fullName !== '' ? $fullName : 'Administrator',
            'password_hash' => password_hash($password, PASSWORD_DEFAULT),
            'role'          => 'admin',
            'is_active'     => 1,
        ]);

        return true;
    }
}
