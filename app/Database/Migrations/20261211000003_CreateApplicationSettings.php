<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateApplicationSettings extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'id' => ['type' => 'CHAR', 'constraint' => 36],
            'organization_name' => ['type' => 'VARCHAR', 'constraint' => 180, 'default' => 'Ruang Arsip'],
            'address' => ['type' => 'TEXT', 'null' => true],
            'contact' => ['type' => 'VARCHAR', 'constraint' => 255, 'null' => true],
            'public_enabled' => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 0],
            'logo_path' => ['type' => 'VARCHAR', 'constraint' => 255, 'null' => true],
            'updated_at' => ['type' => 'DATETIME', 'null' => true],
        ]);
        $this->forge->addKey('id', true);
        $this->forge->createTable('application_settings', true);

        $this->db->table('application_settings')->insert([
            'id' => '00000000-0000-4000-8000-000000000001',
            'organization_name' => 'Ruang Arsip',
            'public_enabled' => 0,
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
    }

    public function down()
    {
        $this->forge->dropTable('application_settings', true);
    }
}
