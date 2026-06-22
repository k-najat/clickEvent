<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Créer un administrateur proprement avec mot de passe haché
        User::updateOrCreate(
            ['email' => 'admin@vibecheck.com'],
            [
                'nom' => 'Administrateur',
                'password' => Hash::make('password'), // Vous pouvez changer le mot de passe ici
                'role' => 'admin',
            ]
        );
    }
}
