<?php

namespace App\Commands;

use App\Libraries\InitialAdminBootstrap;
use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;

class BootstrapAdmin extends BaseCommand
{
    protected $group       = 'App';
    protected $name        = 'users:bootstrap';
    protected $description = 'Create the first administrator from environment variables if none exists.';

    public function run(array $params)
    {
        $created = (new InitialAdminBootstrap())->ensureAdminExists();
        if (! $created) {
            CLI::write('An administrator already exists; bootstrap skipped.', 'yellow');

            return EXIT_SUCCESS;
        }

        CLI::write('Initial administrator created. Change the bootstrap password secret after first startup.', 'green');

        return EXIT_SUCCESS;
    }
}
