<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->foreignId('service_id')
                ->nullable()
                ->after('created_by')
                ->constrained('services')
                ->nullOnDelete();
            $table->foreignId('guichet_id')
                ->nullable()
                ->after('service_id')
                ->constrained('guichets')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('tickets', function (Blueprint $table) {
            $table->dropConstrainedForeignId('guichet_id');
            $table->dropConstrainedForeignId('service_id');
        });
    }
};
