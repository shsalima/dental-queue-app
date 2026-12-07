<?php

namespace Database\Seeders;

use App\Models\Consultation;
use App\Models\Ticket;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $today = now()->toDateString();

        if (Ticket::whereDate('queue_date', $today)->count() === 0) {
            $t1 = Ticket::create([
                'patient_id' => 1,
                'dentist_id' => 3,
                'created_by' => 2,
                'service_id' => 2,
                'guichet_id' => 1,
                'ticket_number' => 'D-001',
                'queue_date' => $today,
                'status' => Ticket::STATUS_COMPLETED,
                'reason' => 'Détartrage et bilan',
                'consultation_notes' => 'Détartrage complet effectué sans anomalie.',
                'called_at' => now()->subMinutes(50),
                'started_at' => now()->subMinutes(45),
                'completed_at' => now()->subMinutes(20),
            ]);

            Consultation::create([
                'ticket_id' => $t1->id,
                'patient_id' => 1,
                'dentist_id' => 3,
                'service_id' => 2,
                'diagnosis' => 'Tartre supra-gingival modéré',
                'treatment' => 'Détartrage ultrasonique et polissage',
                'notes' => 'Détartrage complet effectué sans anomalie.',
                'status' => Consultation::STATUS_COMPLETED,
                'started_at' => now()->subMinutes(45),
                'ended_at' => now()->subMinutes(20),
            ]);

            $t2 = Ticket::create([
                'patient_id' => 2,
                'dentist_id' => 3,
                'created_by' => 2,
                'service_id' => 1,
                'guichet_id' => 1,
                'ticket_number' => 'D-002',
                'queue_date' => $today,
                'status' => Ticket::STATUS_IN_CONSULTATION,
                'reason' => 'Contrôle annuel',
                'called_at' => now()->subMinutes(15),
                'started_at' => now()->subMinutes(10),
            ]);

            Consultation::create([
                'ticket_id' => $t2->id,
                'patient_id' => 2,
                'dentist_id' => 3,
                'service_id' => 1,
                'notes' => 'Examen clinique en cours.',
                'status' => Consultation::STATUS_IN_PROGRESS,
                'started_at' => now()->subMinutes(10),
            ]);

            Ticket::create([
                'patient_id' => 3,
                'dentist_id' => 4,
                'created_by' => 2,
                'service_id' => 3,
                'guichet_id' => 2,
                'ticket_number' => 'D-003',
                'queue_date' => $today,
                'status' => Ticket::STATUS_WAITING,
                'reason' => 'Douleur dentaire',
            ]);

            Ticket::create([
                'patient_id' => 4,
                'dentist_id' => null,
                'created_by' => 1,
                'service_id' => 1,
                'guichet_id' => 1,
                'ticket_number' => 'D-004',
                'queue_date' => $today,
                'status' => Ticket::STATUS_WAITING,
                'reason' => 'Première consultation',
            ]);
        }

        $yesterday = now()->subDay()->toDateString();
        if (Ticket::whereDate('queue_date', $yesterday)->count() === 0) {
            $ty1 = Ticket::create([
                'patient_id' => 5,
                'dentist_id' => 3,
                'created_by' => 2,
                'service_id' => 3,
                'guichet_id' => 1,
                'ticket_number' => 'D-001',
                'queue_date' => $yesterday,
                'status' => Ticket::STATUS_COMPLETED,
                'reason' => 'Pose couronne',
                'consultation_notes' => 'Couronne scellée, contrôle ok.',
                'called_at' => now()->subDay()->setHour(10),
                'started_at' => now()->subDay()->setHour(10)->addMinutes(5),
                'completed_at' => now()->subDay()->setHour(10)->addMinutes(35),
            ]);

            Consultation::create([
                'ticket_id' => $ty1->id,
                'patient_id' => 5,
                'dentist_id' => 3,
                'service_id' => 3,
                'diagnosis' => 'Dent 26 restaurée',
                'treatment' => 'Scellement couronne céramo-métallique',
                'notes' => 'Couronne scellée, contrôle ok.',
                'status' => Consultation::STATUS_COMPLETED,
                'started_at' => now()->subDay()->setHour(10)->addMinutes(5),
                'ended_at' => now()->subDay()->setHour(10)->addMinutes(35),
            ]);

            Ticket::create([
                'patient_id' => 6,
                'dentist_id' => 4,
                'created_by' => 2,
                'service_id' => 4,
                'guichet_id' => 2,
                'ticket_number' => 'D-002',
                'queue_date' => $yesterday,
                'status' => Ticket::STATUS_ABSENT,
                'reason' => 'Urgence dentaire',
                'called_at' => now()->subDay()->setHour(11),
            ]);
        }
    }
}
