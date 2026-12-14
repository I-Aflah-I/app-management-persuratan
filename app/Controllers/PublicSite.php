<?php

namespace App\Controllers;

use App\Libraries\Organization;
use CodeIgniter\HTTP\ResponseInterface;

class PublicSite extends BaseController
{
    public function home(): string|ResponseInterface
    {
        if ($response = $this->ensurePublicEnabled()) {
            return $response;
        }

        $year = (int) date('Y');
        $incoming = $this->publicIncoming();
        $outgoing = $this->publicOutgoing();
        $months = [1 => 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        $monthly = [];
        for ($month = 1; $month <= 12; $month++) {
            $monthly[] = [
                'label' => $months[$month],
                'incoming' => count(array_filter($incoming, static fn (array $row): bool => (int) date('n', strtotime($row['received_date'])) === $month && (int) date('Y', strtotime($row['received_date'])) === $year)),
                'outgoing' => count(array_filter($outgoing, static fn (array $row): bool => (int) date('n', strtotime($row['letter_date'])) === $month && (int) date('Y', strtotime($row['letter_date'])) === $year)),
            ];
        }

        return $this->page('home', [
            'year' => $year,
            'incomingCount' => count(array_filter($incoming, static fn (array $row): bool => (int) substr($row['received_date'], 0, 4) === $year)),
            'outgoingCount' => count(array_filter($outgoing, static fn (array $row): bool => (int) substr($row['letter_date'], 0, 4) === $year)),
            'monthly' => $monthly,
            'recentIncoming' => array_slice($incoming, 0, 4),
            'recentOutgoing' => array_slice($outgoing, 0, 4),
        ]);
    }

    public function incoming(): string|ResponseInterface
    {
        if ($response = $this->ensurePublicEnabled()) {
            return $response;
        }

        return $this->page('incoming', ['items' => $this->publicIncoming()]);
    }

    public function outgoing(): string|ResponseInterface
    {
        if ($response = $this->ensurePublicEnabled()) {
            return $response;
        }

        return $this->page('outgoing', ['items' => $this->publicOutgoing()]);
    }

    public function dispositions(): string|ResponseInterface
    {
        if ($response = $this->ensurePublicEnabled()) {
            return $response;
        }

        $items = db_connect()->table('dispositions d')
            ->select('d.record_key, d.target, d.disposition_date, d.deadline, d.status, i.record_key AS letter_key, i.agenda_number, i.subject')
            ->join('incoming_letters i', 'i.id = d.incoming_letter_id')
            ->where('i.is_public', 1)
            ->orderBy('d.disposition_date', 'DESC')
            ->get()->getResultArray();

        return $this->page('dispositions', ['items' => $items]);
    }

    public function letter(string $recordKey): string|ResponseInterface
    {
        if ($response = $this->ensurePublicEnabled()) {
            return $response;
        }

        $incoming = db_connect()->table('incoming_letters')
            ->select('id, record_key, agenda_number, letter_number, letter_date, received_date, sender, subject, letter_type, classification, destination_field, is_public')
            ->where('record_key', $recordKey)->where('is_public', 1)->get()->getRowArray();
        $kind = 'incoming';
        $dispositions = [];

        if ($incoming) {
            $record = $incoming;
            $dispositions = db_connect()->table('dispositions')
                ->select('record_key, target, disposition_date, deadline, status')
                ->where('incoming_letter_id', $incoming['id'])
                ->orderBy('disposition_date', 'ASC')->get()->getResultArray();
        } else {
            $record = db_connect()->table('outgoing_letters')
                ->select('record_key, letter_number, letter_date, recipient, subject, creator, letter_type, classification, is_public')
                ->where('record_key', $recordKey)->where('is_public', 1)->get()->getRowArray();
            $kind = 'outgoing';
        }

        if (! $record) {
            return $this->response->setStatusCode(404)->setBody('Surat tidak ditemukan atau tidak tersedia untuk publik.');
        }

        return $this->page('letter-detail', ['record' => $record, 'kind' => $kind, 'dispositions' => $dispositions]);
    }

    public function disposition(string $recordKey): string|ResponseInterface
    {
        if ($response = $this->ensurePublicEnabled()) {
            return $response;
        }

        $record = db_connect()->table('dispositions d')
            ->select('d.record_key, d.target, d.disposition_date, d.deadline, d.status, i.record_key AS letter_key, i.agenda_number, i.subject')
            ->join('incoming_letters i', 'i.id = d.incoming_letter_id')
            ->where('d.record_key', $recordKey)->where('i.is_public', 1)->get()->getRowArray();

        if (! $record) {
            return $this->response->setStatusCode(404)->setBody('Disposisi tidak ditemukan atau tidak tersedia untuk publik.');
        }

        return $this->page('disposition-detail', ['record' => $record]);
    }

    public function contact(): string|ResponseInterface
    {
        if ($response = $this->ensurePublicEnabled()) {
            return $response;
        }

        return $this->page('contact');
    }

    public function logo(): ResponseInterface
    {
        $organization = new Organization();
        $settings = $organization->settings();
        $bucket = $organization->bucket();
        $path = $bucket->path($settings['logo_path'] ?? null);
        $mime = $bucket->mime($settings['logo_path'] ?? null);

        if ($path === null || $mime === null) {
            return $this->response->setStatusCode(404);
        }

        return $this->response
            ->setHeader('Content-Type', $mime)
            ->setHeader('X-Content-Type-Options', 'nosniff')
            ->setHeader('Cache-Control', 'public, max-age=31536000, immutable')
            ->setBody(file_get_contents($path));
    }

    private function page(string $page, array $data = []): string
    {
        return view('public_site/page', array_merge($data, [
            'page' => $page,
            'settings' => $this->settings(),
        ]));
    }

    private function ensurePublicEnabled(): ?ResponseInterface
    {
        if (! (bool) ($this->settings()['public_enabled'] ?? false)) {
            return $this->response->setStatusCode(404)->setBody('Halaman publik sedang dinonaktifkan.');
        }

        return null;
    }

    private function settings(): array
    {
        return (new Organization())->settings();
    }

    private function publicIncoming(): array
    {
        return db_connect()->table('incoming_letters')
            ->select('record_key, agenda_number, letter_number, letter_date, received_date, sender, subject, letter_type, classification, destination_field')
            ->where('is_public', 1)->orderBy('received_date', 'DESC')->get()->getResultArray();
    }

    private function publicOutgoing(): array
    {
        return db_connect()->table('outgoing_letters')
            ->select('record_key, letter_number, letter_date, recipient, subject, creator, letter_type, classification')
            ->where('is_public', 1)->orderBy('letter_date', 'DESC')->get()->getResultArray();
    }
}
