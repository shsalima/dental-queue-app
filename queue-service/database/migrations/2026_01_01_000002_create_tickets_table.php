<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tickets', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('patient_id')->index();
            $table->unsignedBigInteger('dentist_id')->nullable()->index();
            $table->unsignedBigInteger('created_by')->nullable();
            $table->unsignedBigInteger('service_id')->nullable()->index();
            $table->unsignedBigInteger('guichet_id')->nullable()->index();
            $table->string('ticket_number', 20);
            $table->date('queue_date');
            $table->enum('status', [
                'waiting',
                'called',
                'in_consultation',
                'completed',
                'absent',
                'cancelled',
            ])->default('waiting');
            $table->string('reason')->nullable();
            $table->text('consultation_notes')->nullable();
            $table->timestamp('called_at')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->unique(['queue_date', 'ticket_number']);
            $table->index(['queue_date', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tickets');
    }
};
