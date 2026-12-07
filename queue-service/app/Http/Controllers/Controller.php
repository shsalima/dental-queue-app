<?php

namespace App\Http\Controllers;

use App\Models\Consultation;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

abstract class Controller
{
    protected function authUser(Request $request): array
    {
        return $request->attributes->get('auth_user', []);
    }

    protected function fetchClinicContext(Request $request): array
    {
        $token = $request->attributes->get('auth_token') ?? $request->bearerToken();
        $clinicUrl = rtrim(env('CLINIC_SERVICE_URL', 'http://127.0.0.1:8001'), '/');

        try {
            $response = Http::timeout(5)
                ->withToken((string) $token)
                ->acceptJson()
                ->get("{$clinicUrl}/api/clinic-context");

            if ($response->successful()) {
                $data = $response->json();
                $patients = $data['patients'] ?? [];
                $dentists = $data['dentists'] ?? [];
                $services = $data['services'] ?? [];
                $guichets = $data['guichets'] ?? [];

                return [
                    'clinic_name' => $data['clinic_name'] ?? 'Cabinet Dentaire',
                    'ticket_prefix' => $data['ticket_prefix'] ?? 'D',
                    'patients' => $patients,
                    'dentists' => $dentists,
                    'services' => $services,
                    'guichets' => $guichets,
                    'patients_map' => collect($patients)->keyBy('id')->all(),
                    'dentists_map' => collect($dentists)->keyBy('id')->all(),
                    'services_map' => collect($services)->keyBy('id')->all(),
                    'guichets_map' => collect($guichets)->keyBy('id')->all(),
                ];
            }
        } catch (\Throwable) {
            // Repli sûr si Clinic Service ne répond pas momentanément
        }

        return [
            'clinic_name' => 'Cabinet Dentaire',
            'ticket_prefix' => 'D',
            'patients' => [],
            'dentists' => [],
            'services' => [],
            'guichets' => [],
            'patients_map' => [],
            'dentists_map' => [],
            'services_map' => [],
            'guichets_map' => [],
        ];
    }

    protected function hydrateTicket(Ticket $ticket, array $ctx): array
    {
        $item = $ticket->toArray();
        $item['patient'] = $ctx['patients_map'][$ticket->patient_id] ?? null;
        $item['dentist'] = $ticket->dentist_id ? ($ctx['dentists_map'][$ticket->dentist_id] ?? null) : null;
        $item['service'] = $ticket->service_id ? ($ctx['services_map'][$ticket->service_id] ?? null) : null;
        $item['guichet'] = $ticket->guichet_id ? ($ctx['guichets_map'][$ticket->guichet_id] ?? null) : null;

        return $item;
    }

    protected function hydrateConsultation(Consultation $consultation, array $ctx): array
    {
        $item = $consultation->toArray();
        $item['patient'] = $ctx['patients_map'][$consultation->patient_id] ?? null;
        $item['dentist'] = $consultation->dentist_id ? ($ctx['dentists_map'][$consultation->dentist_id] ?? null) : null;
        $item['service'] = $consultation->service_id ? ($ctx['services_map'][$consultation->service_id] ?? null) : null;

        return $item;
    }
}
