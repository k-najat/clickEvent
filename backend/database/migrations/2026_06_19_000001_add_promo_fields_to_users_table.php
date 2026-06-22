<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->integer('participated_events_count')->default(0);
            $table->boolean('free_offer_eligible')->default(false);
            $table->boolean('free_offer_used')->default(false);
        });

        // Calculer et mettre à jour les statistiques pour les utilisateurs existants
        $users = DB::table('users')->get();
        foreach ($users as $user) {
            $count = DB::table('reservations')
                ->where('user_id', $user->id)
                ->where('status', 'paid')
                ->count();

            $eligible = ($count >= 3);

            DB::table('users')
                ->where('id', $user->id)
                ->update([
                    'participated_events_count' => $count,
                    'free_offer_eligible' => $eligible,
                ]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['participated_events_count', 'free_offer_eligible', 'free_offer_used']);
        });
    }
};
