<?php

namespace App\Database\Migrations;

use CodeIgniter\Database\Migration;

class RenameDepartmentReferenceCategory extends Migration
{
    public function up()
    {
        $this->db->table('letter_references')
            ->where('category', 'Bidang / seksi')
            ->update([
                'category' => 'Bidang tujuan',
                'updated_at' => date('Y-m-d H:i:s'),
            ]);
    }

    public function down()
    {
        $this->db->table('letter_references')
            ->where('category', 'Bidang tujuan')
            ->update([
                'category' => 'Bidang / seksi',
                'updated_at' => date('Y-m-d H:i:s'),
            ]);
    }
}
