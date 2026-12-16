<?php

namespace App\Models;

use App\Libraries\Uuid;
use CodeIgniter\Model;

class UserModel extends Model
{
    protected $table            = 'users';
    protected $primaryKey       = 'id';
    protected $returnType       = 'array';
    protected $useAutoIncrement = false;
    protected $beforeInsert = ['generateUuid'];
    protected $allowedFields    = [
        'id',
        'username',
        'full_name',
        'password_hash',
        'role',
        'is_active',
        'last_login_at',
    ];
    protected $useTimestamps = true;
    protected $createdField  = 'created_at';
    protected $updatedField  = 'updated_at';

    protected function generateUuid(array $data): array
    {
        $data['data']['id'] ??= Uuid::v4();

        return $data;
    }
}
