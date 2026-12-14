<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class CreateCorrespondenceTables extends Migration
{
    public function up()
    {
        $this->forge->addField([
            'direction' => ['type' => 'VARCHAR', 'constraint' => 12],
            'work_year' => ['type' => 'SMALLINT', 'unsigned' => true],
            'last_number' => ['type' => 'INT', 'unsigned' => true, 'default' => 0],
        ]);
        $this->forge->addKey(['direction', 'work_year'], true);
        $this->forge->createTable('letter_counters', true);

        $this->forge->addField([
            'id' => ['type' => 'INT', 'constraint' => 10, 'unsigned' => true, 'auto_increment' => true],
            'record_key' => ['type' => 'VARCHAR', 'constraint' => 40],
            'agenda_number' => ['type' => 'VARCHAR', 'constraint' => 50],
            'letter_number' => ['type' => 'VARCHAR', 'constraint' => 120],
            'letter_date' => ['type' => 'DATE'],
            'received_date' => ['type' => 'DATE'],
            'sender' => ['type' => 'VARCHAR', 'constraint' => 180],
            'subject' => ['type' => 'VARCHAR', 'constraint' => 255],
            'letter_type' => ['type' => 'VARCHAR', 'constraint' => 100],
            'classification' => ['type' => 'VARCHAR', 'constraint' => 100, 'null' => true],
            'destination_field' => ['type' => 'VARCHAR', 'constraint' => 180],
            'note' => ['type' => 'TEXT', 'null' => true],
            'is_public' => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 0],
            'work_year' => ['type' => 'SMALLINT', 'unsigned' => true],
            'created_by' => ['type' => 'INT', 'constraint' => 10, 'unsigned' => true],
            'created_at' => ['type' => 'DATETIME', 'null' => true],
            'updated_at' => ['type' => 'DATETIME', 'null' => true],
        ]);
        $this->forge->addKey('id', true);
        $this->forge->addUniqueKey('record_key');
        $this->forge->addUniqueKey('agenda_number');
        $this->forge->addKey(['work_year', 'received_date']);
        $this->forge->addForeignKey('created_by', 'users', 'id', 'RESTRICT', 'CASCADE');
        $this->forge->createTable('incoming_letters', true);

        $this->forge->addField([
            'id' => ['type' => 'INT', 'constraint' => 10, 'unsigned' => true, 'auto_increment' => true],
            'record_key' => ['type' => 'VARCHAR', 'constraint' => 40],
            'letter_number' => ['type' => 'VARCHAR', 'constraint' => 120],
            'letter_date' => ['type' => 'DATE'],
            'recipient' => ['type' => 'VARCHAR', 'constraint' => 180],
            'subject' => ['type' => 'VARCHAR', 'constraint' => 255],
            'creator' => ['type' => 'VARCHAR', 'constraint' => 180],
            'letter_type' => ['type' => 'VARCHAR', 'constraint' => 100],
            'classification' => ['type' => 'VARCHAR', 'constraint' => 100, 'null' => true],
            'note' => ['type' => 'TEXT', 'null' => true],
            'is_public' => ['type' => 'TINYINT', 'constraint' => 1, 'default' => 0],
            'work_year' => ['type' => 'SMALLINT', 'unsigned' => true],
            'created_by' => ['type' => 'INT', 'constraint' => 10, 'unsigned' => true],
            'created_at' => ['type' => 'DATETIME', 'null' => true],
            'updated_at' => ['type' => 'DATETIME', 'null' => true],
        ]);
        $this->forge->addKey('id', true);
        $this->forge->addUniqueKey('record_key');
        $this->forge->addUniqueKey('letter_number');
        $this->forge->addKey(['work_year', 'letter_date']);
        $this->forge->addForeignKey('created_by', 'users', 'id', 'RESTRICT', 'CASCADE');
        $this->forge->createTable('outgoing_letters', true);

        $this->forge->addField([
            'id' => ['type' => 'INT', 'constraint' => 10, 'unsigned' => true, 'auto_increment' => true],
            'record_key' => ['type' => 'VARCHAR', 'constraint' => 50],
            'incoming_letter_id' => ['type' => 'INT', 'constraint' => 10, 'unsigned' => true],
            'target' => ['type' => 'VARCHAR', 'constraint' => 180],
            'instruction' => ['type' => 'TEXT'],
            'disposition_date' => ['type' => 'DATE'],
            'deadline' => ['type' => 'DATE', 'null' => true],
            'status' => ['type' => 'VARCHAR', 'constraint' => 30, 'default' => 'Menunggu'],
            'created_by' => ['type' => 'INT', 'constraint' => 10, 'unsigned' => true],
            'created_at' => ['type' => 'DATETIME', 'null' => true],
            'updated_at' => ['type' => 'DATETIME', 'null' => true],
        ]);
        $this->forge->addKey('id', true);
        $this->forge->addUniqueKey('record_key');
        $this->forge->addKey(['incoming_letter_id', 'disposition_date']);
        $this->forge->addForeignKey('incoming_letter_id', 'incoming_letters', 'id', 'CASCADE', 'CASCADE');
        $this->forge->addForeignKey('created_by', 'users', 'id', 'RESTRICT', 'CASCADE');
        $this->forge->createTable('dispositions', true);

        $this->forge->addField([
            'id' => ['type' => 'INT', 'constraint' => 10, 'unsigned' => true, 'auto_increment' => true],
            'category' => ['type' => 'VARCHAR', 'constraint' => 80],
            'value' => ['type' => 'VARCHAR', 'constraint' => 180],
            'created_at' => ['type' => 'DATETIME', 'null' => true],
            'updated_at' => ['type' => 'DATETIME', 'null' => true],
        ]);
        $this->forge->addKey('id', true);
        $this->forge->addUniqueKey(['category', 'value']);
        $this->forge->createTable('letter_references', true);

        $now = date('Y-m-d H:i:s');
        $defaults = [
            'Penerima surat' => ['Dinas Pendidikan Kota', 'Kantor Kecamatan Sukamaju', 'SMP Negeri 4 Sukamaju', 'Dinas Perpustakaan'],
            'Pembuat surat' => ['Nadia Putri', 'Rizky Maulana', 'Dimas Pratama'],
            'Bidang / seksi' => ['Bidang Umum', 'Bidang Program', 'Sarana & Prasarana', 'Kepegawaian'],
            'Jenis surat' => ['Biasa', 'Undangan', 'Permohonan', 'Laporan', 'Pemberitahuan'],
            'Klasifikasi surat' => ['005 — Undangan', '045 — Laporan', '400 — Kesejahteraan', '421 — Pendidikan', '800 — Kepegawaian'],
        ];
        foreach ($defaults as $category => $values) {
            foreach ($values as $value) {
                $this->db->table('letter_references')->insert([
                    'category' => $category,
                    'value' => $value,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }
    }

    public function down()
    {
        $this->forge->dropTable('dispositions', true);
        $this->forge->dropTable('outgoing_letters', true);
        $this->forge->dropTable('incoming_letters', true);
        $this->forge->dropTable('letter_references', true);
        $this->forge->dropTable('letter_counters', true);
    }
}
