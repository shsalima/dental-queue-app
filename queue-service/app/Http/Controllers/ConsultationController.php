<?php

namespace App\Http\Controllers;

use App\Models\Consultation;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ConsultationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $this->authUser($request);
        $date = $request->query('date');
        $status = $request->query('status');

        $query = Consultation::with('ticket:id,ticket_number,queue_date,status,reason');

        if (($user['role'] ?? '') === 'patient') {
            $patientId = $user['patient_id'] ?? null;
            if (! $patientId) {
                return response()->json([]);
            }
            $query->where('patient_id', $patientId);
        }

        $consultations = $query
            ->when($date, fn ($q) => $q->whereDate('created_at', $date))
            ->when($status, fn ($q) => $q->where('status', $status))
            ->orderByDesc('id')
            ->get();

        $ctx = $this->fetchClinicContext($request);

        return response()->json(
            $consultations->map(fn (Consultation $c) => $this->hydrateConsultation($c, $ctx))->values()
        );
    }

    public function store(Request $request): JsonResponse
    {
        $user = $this->authUser($request);

        $data = $request->validate([
            'ticket_id' => ['required', 'exists:tickets,id'],
            'service_id' => ['nullable', 'integer'],
            'diagnosis' => ['nullable', 'string', 'max:255'],
            'treatment' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        $ticket = Ticket::findOrFail($data['ticket_id']);

        $consultation = Consultation::updateOrCreate(
            ['ticket_id' => $ticket->id],
            [
                'patient_id' => $ticket->patient_id,
                'dentist_id' => ($user['role'] ?? '') === 'dentist'
                    ? $user['id']
                    : $ticket->dentist_id,
                'service_id' => $data['service_id'] ?? $ticket->service_id,
                'diagnosis' => $data['diagnosis'] ?? null,
                'treatment' => $data['treatment'] ?? null,
                'notes' => $data['notes'] ?? null,
                'status' => Consultation::STATUS_IN_PROGRESS,
                'started_at' => $ticket->started_at ?? now(),
            ]
        );

        $ticket->update([
            'status' => Ticket::STATUS_IN_CONSULTATION,
            'dentist_id' => $consultation->dentist_id,
            'service_id' => $consultation->service_id,
            'called_at' => $ticket->called_at ?? now(),
            'started_at' => $ticket->started_at ?? now(),
        ]);

        $consultation->load('ticket');
        $ctx = $this->fetchClinicContext($request);

        return response()->json($this->hydrateConsultation($consultation, $ctx), 201);
    }

    public function update(Request $request, Consultation $consultation): JsonResponse
    {
        $data = $request->validate([
            'service_id' => ['nullable', 'integer'],
            'diagnosis' => ['nullable', 'string', 'max:255'],
            'treatment' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
            'status' => ['required', 'in:in_progress,completed,cancelled'],
        ]);

        $updates = [
            'service_id' => $data['service_id'] ?? $consultation->service_id,
            'diagnosis' => $data['diagnosis'] ?? $consultation->diagnosis,
            'treatment' => $data['treatment'] ?? $consultation->treatment,
            'notes' => $data['notes'] ?? $consultation->notes,
            'status' => $data['status'],
        ];

        if ($data['status'] === Consultation::STATUS_COMPLETED) {
            $updates['ended_at'] = $consultation->ended_at ?? now();
        }

        $consultation->update($updates);

        if ($consultation->ticket) {
            $ticketUpdates = [
                'consultation_notes' => $consultation->notes,
                'service_id' => $consultation->service_id,
            ];
            if ($data['status'] === Consultation::STATUS_COMPLETED) {
                $ticketUpdates['status'] = Ticket::STATUS_COMPLETED;
                $ticketUpdates['completed_at'] = $consultation->ticket->completed_at ?? now();
            } elseif ($data['status'] === Consultation::STATUS_CANCELLED) {
                $ticketUpdates['status'] = Ticket::STATUS_CANCELLED;
            }
            $consultation->ticket->update($ticketUpdates);
        }

        $consultation->load('ticket');
        $ctx = $this->fetchClinicContext($request);

        return response()->json($this->hydrateConsultation($consultation, $ctx));
    }
}
