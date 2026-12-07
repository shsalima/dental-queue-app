<?php

namespace Database\Seeders;

use App\Models\ClinicSetting;
use App\Models\Guichet;
use App\Models\Patient;
use App\Models\Service;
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

        User::updateOrCreate(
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

        User::updateOrCreate(
            ['email' => 'dentiste@clinique.fr'],
            [
                'name' => 'Dr. Karim Benali',
                'password' => 'password123',
                'role' => 'dentist',
                'is_active' => true,
            ]
        );

        User::updateOrCreate(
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

        foreach ($servicesData as $service) {
            Service::firstOrCreate(['name' => $service['name']], $service);
        }

        Guichet::firstOrCreate(
            ['code' => 'G-01'],
            [
                'name' => 'Guichet 1 — Accueil principal',
                'receptionist_id' => $receptionist->id,
                'is_open' => true,
            ]
        );

        Guichet::firstOrCreate(
            ['code' => 'G-02'],
            [
                'name' => 'Guichet 2 — Urgences & Suivi',
                'receptionist_id' => null,
                'is_open' => true,
            ]
        );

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

        foreach ($patientsData as $pData) {
            $patient = Patient::firstOrCreate(['phone' => $pData['phone']], $pData);
            if ($pData['user_id'] && ! $patient->user_id) {
                $patient->update(['user_id' => $pData['user_id']]);
            }
        }
    }
}
