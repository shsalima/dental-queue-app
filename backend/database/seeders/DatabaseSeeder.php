<?php

namespace Database\Seeders;

use App\Models\ClinicSetting;
use App\Models\Patient;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        ClinicSetting::firstOrCreate([], [
            'clinic_name' => 'Cabinet Dentaire Saint-Michel',
            'phone' => '01 42 68 55 00',
            'address' => '18 Avenue de la République, 75011 Paris',
            'opening_hours' => 'Lun - Sam : 08h30 - 19h00',
            'ticket_prefix' => 'D',
        ]);

        $admin = User::updateOrCreate(
            ['email' => 'admin@clinique.fr'],
            [
                'name' => 'Nadia Mansouri',
                'password' => 'password123',
                'role' => 'admin',
                'is_active' => true,
            ]
        );

        $receptionist = User::updateOrCreate(
            ['email' => 'accueil@clinique.fr'],
            [
                'name' => 'Sophie Laurent',
                'password' => 'password123',
                'role' => 'receptionist',
                'is_active' => true,
            ]
        );

        $dentist1 = User::updateOrCreate(
            ['email' => 'dentiste@clinique.fr'],
            [
                'name' => 'Dr. Karim Benali',
                'password' => 'password123',
                'role' => 'dentist',
                'is_active' => true,
            ]
        );

        $dentist2 = User::updateOrCreate(
            ['email' => 'dr.moreau@clinique.fr'],
            [
                'name' => 'Dr. Claire Moreau',
                'password' => 'password123',
                'role' => 'dentist',
                'is_active' => true,
            ]
        );

        $patientsData = [
            [
                'full_name' => 'Youssef El Amrani',
                'phone' => '06 12 45 78 90',
                'date_of_birth' => '1988-05-14',
                'gender' => 'M',
                'notes' => 'Sensibilité dentaire côté droit.',
            ],
            [
                'full_name' => 'Camille Lefèvre',
                'phone' => '06 23 89 41 12',
                'date_of_birth' => '1994-11-02',
                'gender' => 'F',
                'notes' => 'Contrôle annuel et détartrage.',
            ],
            [
                'full_name' => 'Mehdi Bouzid',
                'phone' => '06 54 32 10 87',
                'date_of_birth' => '1979-03-22',
                'gender' => 'M',
                'notes' => 'Allergie à la pénicilline.',
            ],
            [
                'full_name' => 'Julie Bernard',
                'phone' => '07 81 24 66 39',
                'date_of_birth' => '2001-08-19',
                'gender' => 'F',
                'notes' => null,
            ],
            [
                'full_name' => 'Thomas Petit',
                'phone' => '06 99 15 44 20',
                'date_of_birth' => '1985-01-30',
                'gender' => 'M',
                'notes' => 'Suivi pose de couronne.',
            ],
            [
                'full_name' => 'Salma Khelifi',
                'phone' => '07 62 33 18 05',
                'date_of_birth' => '1992-07-09',
                'gender' => 'F',
                'notes' => 'Douleur molaire inférieure gauche.',
            ],
        ];

        $patients = [];
        foreach ($patientsData as $pData) {
            $patients[] = Patient::firstOrCreate(
                ['phone' => $pData['phone']],
                $pData
            );
        }

        $today = now()->toDateString();

        if (Ticket::whereDate('queue_date', $today)->count() === 0) {
            Ticket::create([
                'patient_id' => $patients[0]->id,
                'dentist_id' => $dentist1->id,
                'created_by' => $receptionist->id,
                'ticket_number' => 'D-001',
                'queue_date' => $today,
                'status' => Ticket::STATUS_COMPLETED,
                'reason' => 'Détartrage et bilan',
                'consultation_notes' => 'Détartrage complet effectué sans anomalie.',
                'called_at' => now()->subMinutes(50),
                'started_at' => now()->subMinutes(45),
                'completed_at' => now()->subMinutes(20),
            ]);

            Ticket::create([
                'patient_id' => $patients[1]->id,
                'dentist_id' => $dentist1->id,
                'created_by' => $receptionist->id,
                'ticket_number' => 'D-002',
                'queue_date' => $today,
                'status' => Ticket::STATUS_IN_CONSULTATION,
                'reason' => 'Contrôle annuel',
                'called_at' => now()->subMinutes(15),
                'started_at' => now()->subMinutes(10),
            ]);

            Ticket::create([
                'patient_id' => $patients[2]->id,
                'dentist_id' => $dentist2->id,
                'created_by' => $receptionist->id,
                'ticket_number' => 'D-003',
                'queue_date' => $today,
                'status' => Ticket::STATUS_WAITING,
                'reason' => 'Douleur dentaire',
            ]);

            Ticket::create([
                'patient_id' => $patients[3]->id,
                'dentist_id' => null,
                'created_by' => $admin->id,
                'ticket_number' => 'D-004',
                'queue_date' => $today,
                'status' => Ticket::STATUS_WAITING,
                'reason' => 'Première consultation',
            ]);
        }

        $yesterday = now()->subDay()->toDateString();
        if (Ticket::whereDate('queue_date', $yesterday)->count() === 0) {
            Ticket::create([
                'patient_id' => $patients[4]->id,
                'dentist_id' => $dentist1->id,
                'created_by' => $receptionist->id,
                'ticket_number' => 'D-001',
                'queue_date' => $yesterday,
                'status' => Ticket::STATUS_COMPLETED,
                'reason' => 'Pose couronne',
                'consultation_notes' => 'Couronne scellée, contrôle ok.',
                'called_at' => now()->subDay()->setHour(10),
                'started_at' => now()->subDay()->setHour(10)->addMinutes(5),
                'completed_at' => now()->subDay()->setHour(10)->addMinutes(35),
            ]);

            Ticket::create([
                'patient_id' => $patients[5]->id,
                'dentist_id' => $dentist2->id,
                'created_by' => $receptionist->id,
                'ticket_number' => 'D-002',
                'queue_date' => $yesterday,
                'status' => Ticket::STATUS_ABSENT,
                'reason' => 'Urgence dentaire',
                'called_at' => now()->subDay()->setHour(11),
            ]);
        }
    }
}
