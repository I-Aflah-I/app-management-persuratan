<?php

namespace App\Database\Seeds;

use CodeIgniter\Database\Seeder;
use RuntimeException;

class AdminSeed extends Seeder
{
    public function run()
    {
        $password = env('INITIAL_ADMIN_PASSWORD');

        if (! is_string($password) || $password === '') {
            throw new RuntimeException('INITIAL_ADMIN_PASSWORD must be set in .env');
        }

        $user = [
            'username'  => env('INITIAL_ADMIN_USERNAME', 'admin'),
            'full_name' => env('INITIAL_ADMIN_NAME', 'Administrator'),
            'password'  => password_hash($password, PASSWORD_DEFAULT),
        ];

        $this->db->table('users')->insert($user);
    }
}
