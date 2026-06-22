<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Créer la table loyalty_cards
        Schema::create('loyalty_cards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('card_number')->unique();
            $table->integer('discount_percentage')->default(70);
            $table->text('qr_code'); // Contenu textuel pour le QR code
            $table->date('issue_date');
            $table->string('status')->default('Active');
            $table->timestamps();
        });

        // 2. Ajouter les colonnes de fidélité dans la table users
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('loyalty_card_eligible')->default(false);
            $table->foreignId('loyalty_card_id')->nullable()->constrained('loyalty_cards')->onDelete('set null');
        });

        // 3. Générer automatiquement les cartes de fidélité pour les utilisateurs existants éligibles
        $users = DB::table('users')->get();
        foreach ($users as $user) {
            $count = DB::table('reservations')
                ->where('user_id', $user->id)
                ->where('status', 'paid')
                ->count();

            if ($count >= 3) {
                // Générer un numéro de carte unique
                $cardNumber = 'LOY-' . strtoupper(Str::random(3)) . '-' . str_pad($user->id, 5, '0', STR_PAD_LEFT);

                // Insérer la carte
                $cardId = DB::table('loyalty_cards')->insertGetId([
                    'user_id' => $user->id,
                    'card_number' => $cardNumber,
                    'discount_percentage' => 70,
                    'qr_code' => $cardNumber,
                    'issue_date' => now()->toDateString(),
                    'status' => 'Active',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                // Mettre à jour l'utilisateur
                DB::table('users')
                    ->where('id', $user->id)
                    ->update([
                        'loyalty_card_eligible' => true,
                        'loyalty_card_id' => $cardId,
                    ]);
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['loyalty_card_id']);
            $table->dropColumn(['loyalty_card_eligible', 'loyalty_card_id']);
        });

        Schema::dropIfExists('loyalty_cards');
    }
};
