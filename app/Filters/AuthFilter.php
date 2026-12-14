<?php

namespace App\Filters;

use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use App\Models\UserModel;

class AuthFilter implements FilterInterface
{
    public function before(RequestInterface $request, $arguments = null)
    {
        $identity = session()->get('auth_user');
        if (! is_array($identity) || ! isset($identity['id'])) {
            return redirect()->to(site_url('login'));
        }

        $user = (new UserModel())->find((int) $identity['id']);
        if (! $user || ! (bool) $user['is_active']) {
            session()->destroy();
            if (str_starts_with(trim($request->getUri()->getPath(), '/'), 'api/')) {
                return service('response')->setStatusCode(401)->setJSON(['error' => 'Akun tidak aktif. Silakan masuk kembali.']);
            }

            return redirect()->to(site_url('login'));
        }

        session()->set('auth_user', [
            'id' => (int) $user['id'],
            'username' => $user['username'],
            'full_name' => $user['full_name'],
            'role' => $user['role'],
        ]);

        return null;
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
        return $response->setHeader('Cache-Control', 'no-store, private')->setHeader('Pragma', 'no-cache');
    }
}
