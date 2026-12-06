<?php

namespace Database\Seeders;

use App\Models\ClinicSetting;
use App\Models\Patient;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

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

        $patientUser = User::updateOrCreate(
            ['email' => 'patient@clinique.fr'],
            [
                'name' => 'Youssef El Amrani',
                'password' => 'password123',
                'role' => 'patient',
                'is_active' => true,
            ]
        );

        $servicesData = [
            [
                'name' => 'Consultation générale',
                'description' => 'Bilan bucco-dentaire complet et diagnostic.',
                'duration_minutes' => 20,
                'price' => 250.00,
                'is_active' => true,
            ],
            [
                'name' => 'Détartrage et polissage',
                'description' => 'Nettoyage complet des dents et gencives.',
                'duration_minutes' => 30,
                'price' => 400.00,
                'is_active' => true,
            ],
            [
                'name' => 'Soin de carie',
                'description' => 'Traitement conservateur et obturation composite.',
                'duration_minutes' => 45,
                'price' => 500.00,
                'is_active' => true,
            ],
            [
                'name' => 'Extraction dentaire',
                'description' => 'Extraction simple sous anesthésie locale.',
                'duration_minutes' => 30,
                'price' => 450.00,
                'is_active' => true,
            ],
            [
                'name' => 'Radiographie panoramique',
                'description' => 'Imagerie dentaire panoramique haute précision.',
                'duration_minutes' => 15,
                'price' => 300.00,
                'is_active' => true,
            ],
        ];

        $serviceIds = [];
        foreach ($servicesData as $service) {
            $existing = DB::table('services')->where('name', $service['name'])->first();
            if ($existing) {
                $serviceIds[] = $existing->id;
            } else {
                $serviceIds[] = DB::table('services')->insertGetId([
                    ...$service,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }

        $guichet1 = DB::table('guichets')->where('code', 'G-01')->first();
        if (! $guichet1) {
            $guichet1Id = DB::table('guichets')->insertGetId([
                'name' => 'Guichet 1 — Accueil principal',
                'code' => 'G-01',
                'receptionist_id' => $receptionist->id,
                'is_open' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } else {
            $guichet1Id = $guichet1->id;
        }

        $guichet2 = DB::table('guichets')->where('code', 'G-02')->first();
        if (! $guichet2) {
            $guichet2Id = DB::table('guichets')->insertGetId([
                'name' => 'Guichet 2 — Urgences & Suivi',
                'code' => 'G-02',
                'receptionist_id' => null,
                'is_open' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } else {
            $guichet2Id = $guichet2->id;
        }

        $patientsData = [
            [
                'user_id' => $patientUser->id,
                'full_name' => 'Youssef El Amrani',
                'phone' => '06 12 45 78 90',
                'date_of_birth' => '1988-05-14',
                'gender' => 'M',
                'notes' => 'Sensibilité dentaire côté droit.',
            ],
            [
                'user_id' => null,
                'full_name' => 'Camille Lefèvre',
                'phone' => '06 23 89 41 12',
                'date_of_birth' => '1994-11-02',
                'gender' => 'F',
                'notes' => 'Contrôle annuel et détartrage.',
            ],
            [
                'user_id' => null,
                'full_name' => 'Mehdi Bouzid',
                'phone' => '06 54 32 10 87',
                'date_of_birth' => '1979-03-22',
                'gender' => 'M',
                'notes' => 'Allergie à la pénicilline.',
            ],
            [
                'user_id' => null,
                'full_name' => 'Julie Bernard',
                'phone' => '07 81 24 66 39',
                'date_of_birth' => '2001-08-19',
                'gender' => 'F',
                'notes' => null,
            ],
            [
                'user_id' => null,
                'full_name' => 'Thomas Petit',
                'phone' => '06 99 15 44 20',
                'date_of_birth' => '1985-01-30',
                'gender' => 'M',
                'notes' => 'Suivi pose de couronne.',
            ],
            [
                'user_id' => null,
                'full_name' => 'Salma Khelifi',
                'phone' => '07 62 33 18 05',
                'date_of_birth' => '1992-07-09',
                'gender' => 'F',
                'notes' => 'Douleur molaire inférieure gauche.',
            ],
        ];

        $patients = [];
        foreach ($patientsData as $pData) {
            $patient = Patient::firstOrCreate(
                ['phone' => $pData['phone']],
                $pData
            );
            if ($pData['user_id'] && ! $patient->user_id) {
                $patient->update(['user_id' => $pData['user_id']]);
            }
            $patients[] = $patient;
        }

        $today = now()->toDateString();

        if (Ticket::whereDate('queue_date', $today)->count() === 0) {
            $t1 = Ticket::create([
                'patient_id' => $patients[0]->id,
                'dentist_id' => $dentist1->id,
                'created_by' => $receptionist->id,
                'service_id' => $serviceIds[1] ?? null,
                'guichet_id' => $guichet1Id,
                'ticket_number' => 'D-001',
                'queue_date' => $today,
                'status' => Ticket::STATUS_COMPLETED,
                'reason' => 'Détartrage et bilan',
                'consultation_notes' => 'Détartrage complet effectué sans anomalie.',
                'called_at' => now()->subMinutes(50),
                'started_at' => now()->subMinutes(45),
                'completed_at' => now()->subMinutes(20),
            ]);

            DB::table('consultations')->insert([
                'ticket_id' => $t1->id,
                'patient_id' => $patients[0]->id,
                'dentist_id' => $dentist1->id,
                'service_id' => $serviceIds[1] ?? null,
                'diagnosis' => 'Tartre supra-gingival modéré',
                'treatment' => 'Détartrage ultrasonique et polissage',
                'notes' => 'Détartrage complet effectué sans anomalie.',
                'status' => 'completed',
                'started_at' => now()->subMinutes(45),
                'ended_at' => now()->subMinutes(20),
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $t2 = Ticket::create([
                'patient_id' => $patients[1]->id,
                'dentist_id' => $dentist1->id,
                'created_by' => $receptionist->id,
                'service_id' => $serviceIds[0] ?? null,
                'guichet_id' => $guichet1Id,
                'ticket_number' => 'D-002',
                'queue_date' => $today,
                'status' => Ticket::STATUS_IN_CONSULTATION,
                'reason' => 'Contrôle annuel',
                'called_at' => now()->subMinutes(15),
                'started_at' => now()->subMinutes(10),
            ]);

            DB::table('consultations')->insert([
                'ticket_id' => $t2->id,
                'patient_id' => $patients[1]->id,
                'dentist_id' => $dentist1->id,
                'service_id' => $serviceIds[0] ?? null,
                'diagnosis' => null,
                'treatment' => null,
                'notes' => 'Examen clinique en cours.',
                'status' => 'in_progress',
                'started_at' => now()->subMinutes(10),
                'ended_at' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            Ticket::create([
                'patient_id' => $patients[2]->id,
                'dentist_id' => $dentist2->id,
                'created_by' => $receptionist->id,
                'service_id' => $serviceIds[2] ?? null,
                'guichet_id' => $guichet2Id,
                'ticket_number' => 'D-003',
                'queue_date' => $today,
                'status' => Ticket::STATUS_WAITING,
                'reason' => 'Douleur dentaire',
            ]);

            Ticket::create([
                'patient_id' => $patients[3]->id,
                'dentist_id' => null,
                'created_by' => $admin->id,
                'service_id' => $serviceIds[0] ?? null,
                'guichet_id' => $guichet1Id,
                'ticket_number' => 'D-004',
                'queue_date' => $today,
                'status' => Ticket::STATUS_WAITING,
                'reason' => 'Première consultation',
            ]);
        }

        $yesterday = now()->subDay()->toDateString();
        if (Ticket::whereDate('queue_date', $yesterday)->count() === 0) {
            $ty1 = Ticket::create([
                'patient_id' => $patients[4]->id,
                'dentist_id' => $dentist1->id,
                'created_by' => $receptionist->id,
                'service_id' => $serviceIds[2] ?? null,
                'guichet_id' => $guichet1Id,
                'ticket_number' => 'D-001',
                'queue_date' => $yesterday,
                'status' => Ticket::STATUS_COMPLETED,
                'reason' => 'Pose couronne',
                'consultation_notes' => 'Couronne scellée, contrôle ok.',
                'called_at' => now()->subDay()->setHour(10),
                'started_at' => now()->subDay()->setHour(10)->addMinutes(5),
                'completed_at' => now()->subDay()->setHour(10)->addMinutes(35),
            ]);

            DB::table('consultations')->insert([
                'ticket_id' => $ty1->id,
                'patient_id' => $patients[4]->id,
                'dentist_id' => $dentist1->id,
                'service_id' => $serviceIds[2] ?? null,
                'diagnosis' => 'Dent 26 restaurée',
                'treatment' => 'Scellement couronne céramo-métallique',
                'notes' => 'Couronne scellée, contrôle ok.',
                'status' => 'completed',
                'started_at' => now()->subDay()->setHour(10)->addMinutes(5),
                'ended_at' => now()->subDay()->setHour(10)->addMinutes(35),
                'created_at' => now()->subDay(),
                'updated_at' => now()->subDay(),
            ]);

            Ticket::create([
                'patient_id' => $patients[5]->id,
                'dentist_id' => $dentist2->id,
                'created_by' => $receptionist->id,
                'service_id' => $serviceIds[3] ?? null,
                'guichet_id' => $guichet2Id,
                'ticket_number' => 'D-002',
                'queue_date' => $yesterday,
                'status' => Ticket::STATUS_ABSENT,
                'reason' => 'Urgence dentaire',
                'called_at' => now()->subDay()->setHour(11),
            ]);
        }
    }
}
