<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->string('organizer_name')->nullable();
            $table->string('organizer_image')->nullable();
            $table->text('organizer_bio')->nullable();
            $table->json('ticket_types')->nullable(); // To store multiple ticket types and prices
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn(['organizer_name', 'organizer_image', 'organizer_bio', 'ticket_types']);
        });
    }
};
