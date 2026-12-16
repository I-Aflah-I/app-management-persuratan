<?php

namespace App\Controllers;

use App\Libraries\LogoBucket;
use App\Libraries\Organization;
use App\Models\UserModel;
use CodeIgniter\HTTP\ResponseInterface;

class AdminApi extends BaseController
{
    public function settings(): ResponseInterface
    {
        if ($error = $this->requireAdmin()) {
            return $error;
        }

        return $this->response->setJSON($this->settingsRow());
    }

    public function updateSettings(): ResponseInterface
    {
        if ($error = $this->requireAdmin()) {
            return $error;
        }

        $input = $this->request->getJSON(true) ?? [];
        $name = trim((string) ($input['organization_name'] ?? ''));
        $address = trim((string) ($input['address'] ?? ''));
        $contact = trim((string) ($input['contact'] ?? ''));
        $enabled = $input['public_enabled'] ?? null;

        if ($name === '' || $this->textLength($name) > 180) {
            return $this->error('Nama instansi wajib diisi dan maksimal 180 karakter.');
        }
        if ($this->textLength($address) > 5000 || $this->textLength($contact) > 255 || ! is_bool($enabled)) {
            return $this->error('Nilai pengaturan tidak valid.');
        }

        db_connect()->table('application_settings')->where('id', '00000000-0000-4000-8000-000000000001')->update([
            'organization_name' => $name,
            'address' => $address ?: null,
            'contact' => $contact ?: null,
            'public_enabled' => $enabled ? 1 : 0,
            'updated_at' => date('Y-m-d H:i:s'),
        ]);

        return $this->response->setJSON($this->settingsRow());
    }

    public function uploadLogo(): ResponseInterface
    {
        if ($error = $this->requireAdmin()) {
            return $error;
        }

        $file = $this->request->getFile('logo');
        if (! $file || ! $file->isValid() || $file->hasMoved()) {
            return $this->error('Pilih berkas logo yang valid.');
        }
        if ($file->getSize() > LogoBucket::MAX_BYTES) {
            return $this->error('Ukuran logo maksimal 2 MB.');
        }

        $mime = $file->getMimeType();
        if (! isset(LogoBucket::MIME_EXTENSIONS[$mime])) {
            return $this->error('Logo harus berupa gambar JPEG, PNG, atau WebP.');
        }

        $organization = new Organization();
        $bucket = $organization->bucket();
        $filename = $bucket->store($file, LogoBucket::MIME_EXTENSIONS[$mime]);
        if ($filename === null) {
            return $this->error('Logo tidak dapat disimpan. Periksa izin folder bucket.', 500);
        }

        $previous = $organization->settings()['logo_path'];
        db_connect()->table('application_settings')->where('id', '00000000-0000-4000-8000-000000000001')->update([
            'logo_path'  => $filename,
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
        if ($previous !== $filename) {
            $bucket->delete($previous);
        }

        return $this->response->setJSON($this->settingsRow());
    }

    public function deleteLogo(): ResponseInterface
    {
        if ($error = $this->requireAdmin()) {
            return $error;
        }

        $organization = new Organization();
        $previous = $organization->settings()['logo_path'];
        db_connect()->table('application_settings')->where('id', '00000000-0000-4000-8000-000000000001')->update([
            'logo_path'  => null,
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
        $organization->bucket()->delete($previous);

        return $this->response->setJSON($this->settingsRow());
    }

    public function users(): ResponseInterface
    {
        if ($error = $this->requireAdmin()) {
            return $error;
        }

        $rows = (new UserModel())
            ->select('id, username, full_name, role, is_active, last_login_at, created_at')
            ->orderBy('full_name')
            ->findAll();

        return $this->response->setJSON($rows);
    }

    public function createUser(): ResponseInterface
    {
        if ($error = $this->requireAdmin()) {
            return $error;
        }

        $input = $this->request->getJSON(true) ?? [];
        $fields = $this->validatedUserFields($input, true);
        if (isset($fields['error'])) {
            return $this->error($fields['error']);
        }

        $users = new UserModel();
        if ($users->where('username', $fields['username'])->first()) {
            return $this->error('Username sudah digunakan.');
        }

        $id = \App\Libraries\Uuid::v4();
        $users->insert([
            'id' => $id,
            'username' => $fields['username'],
            'full_name' => $fields['full_name'],
            'password_hash' => password_hash($fields['password'], PASSWORD_DEFAULT),
            'role' => $fields['role'],
            'is_active' => 1,
        ]);

        return $this->response->setStatusCode(201)->setJSON(['id' => $id]);
    }

    public function updateUser(string $id): ResponseInterface
    {
        if ($error = $this->requireAdmin()) {
            return $error;
        }

        $input = $this->request->getJSON(true) ?? [];
        $fields = $this->validatedUserFields($input, false);
        if (isset($fields['error'])) {
            return $this->error($fields['error']);
        }

        $users = new UserModel();
        $existing = $users->find($id);
        if (! $existing) {
            return $this->error('Akun tidak ditemukan.', 404);
        }
        $duplicate = $users->where('username', $fields['username'])->where('id !=', $id)->first();
        if ($duplicate) {
            return $this->error('Username sudah digunakan.');
        }

        $isActive = $fields['is_active'];
        $role = $fields['role'];
        $currentIdentity = session()->get('auth_user') ?? [];
        $currentUserId = (string) ($currentIdentity['id'] ?? '');
        if ($id === $currentUserId && (! $isActive || $role !== 'admin')) {
            return $this->error('Anda tidak dapat menonaktifkan atau mengubah peran akun sendiri.');
        }
        if ($existing['role'] === 'admin' && (int) $existing['is_active'] === 1 && (! $isActive || $role !== 'admin')) {
            $activeAdmins = $users->where('role', 'admin')->where('is_active', 1)->countAllResults();
            if ($activeAdmins <= 1) {
                return $this->error('Aplikasi harus memiliki setidaknya satu administrator aktif.');
            }
        }

        $update = [
            'username' => $fields['username'],
            'full_name' => $fields['full_name'],
            'role' => $role,
            'is_active' => $isActive ? 1 : 0,
        ];
        if ($fields['password'] !== '') {
            $update['password_hash'] = password_hash($fields['password'], PASSWORD_DEFAULT);
        }
        $users->update($id, $update);

        return $this->response->setJSON(['updated' => true]);
    }

    private function validatedUserFields(array $input, bool $creating): array
    {
        $username = trim((string) ($input['username'] ?? ''));
        $fullName = trim((string) ($input['full_name'] ?? ''));
        $password = (string) ($input['password'] ?? '');
        $role = (string) ($input['role'] ?? 'operator');
        $isActive = $input['is_active'] ?? true;

        if (! preg_match('/^[A-Za-z0-9._-]{3,80}$/', $username)) {
            return ['error' => 'Username harus 3–80 karakter: huruf, angka, titik, garis bawah, atau tanda hubung.'];
        }
        if ($fullName === '' || $this->textLength($fullName) > 160) {
            return ['error' => 'Nama lengkap wajib diisi dan maksimal 160 karakter.'];
        }
        if (! in_array($role, ['admin', 'operator'], true)) {
            return ['error' => 'Peran akun tidak valid.'];
        }
        if (($creating || $password !== '') && (strlen($password) < 14 || strlen($password) > 72)) {
            return ['error' => 'Kata sandi harus 14–72 byte agar tidak terpotong oleh algoritma hash.'];
        }
        if (! is_bool($isActive)) {
            return ['error' => 'Status akun tidak valid.'];
        }

        return [
            'username' => $username,
            'full_name' => $fullName,
            'password' => $password,
            'role' => $role,
            'is_active' => $isActive,
        ];
    }

    private function textLength(string $value): int
    {
        return preg_match_all('/./us', $value) ?: 0;
    }

    private function settingsRow(): array
    {
        return (new Organization())->settings();
    }

    private function requireAdmin(): ?ResponseInterface
    {
        if ((session()->get('auth_user')['role'] ?? '') !== 'admin') {
            return $this->error('Akses hanya untuk administrator.', 403);
        }

        return null;
    }

    private function error(string $message, int $status = 422): ResponseInterface
    {
        return $this->response->setStatusCode($status)->setJSON(['error' => $message]);
    }
}
