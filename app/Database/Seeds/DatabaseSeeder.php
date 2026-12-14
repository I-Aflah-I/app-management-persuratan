<?php

namespace App\Database\Seeds;

use App\Libraries\InitialAdminBootstrap;
use CodeIgniter\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    private const DEFAULT_REFERENCES = [
        'Penerima surat' => [
            'Dinas Pendidikan Kota',
            'Kantor Kecamatan Sukamaju',
            'SMP Negeri 4 Sukamaju',
            'Dinas Perpustakaan',
        ],
        'Pembuat surat' => [
            'Nadia Putri',
            'Rizky Maulana',
            'Dimas Pratama',
        ],
        'Bidang tujuan' => [
            'Bidang Umum',
            'Bidang Program',
            'Sarana & Prasarana',
            'Kepegawaian',
        ],
        'Jenis surat' => [
            'Biasa',
            'Undangan',
            'Permohonan',
            'Laporan',
            'Pemberitahuan',
        ],
        'Klasifikasi surat' => [
            '005 — Undangan',
            '045 — Laporan',
            '400 — Kesejahteraan',
            '421 — Pendidikan',
            '800 — Kepegawaian',
        ],
    ];

    public function run(): void
    {
        service('migrations')->latest();

        $this->seedApplicationSettings();
        $this->seedReferences();
        (new InitialAdminBootstrap())->ensureAdminExists();
    }

    private function seedApplicationSettings(): void
    {
        $exists = $this->db->table('application_settings')
            ->where('id', 1)
            ->countAllResults();

        if ($exists > 0) {
            return;
        }

        $this->db->table('application_settings')->insert([
            'id' => 1,
            'organization_name' => 'Ruang Arsip',
            'public_enabled' => 0,
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
    }

    private function seedReferences(): void
    {
        $now = date('Y-m-d H:i:s');

        foreach (self::DEFAULT_REFERENCES as $category => $values) {
            foreach ($values as $value) {
                $exists = $this->db->table('letter_references')
                    ->where(['category' => $category, 'value' => $value])
                    ->countAllResults();

                if ($exists > 0) {
                    continue;
                }

                $this->db->table('letter_references')->insert([
                    'category' => $category,
                    'value' => $value,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }
    }
}
