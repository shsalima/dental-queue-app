<?php

namespace App\Http\Controllers;

use App\Models\Consultation;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TicketController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $this->authUser($request);
        $date = $request->query('date', now()->toDateString());
        $status = $request->query('status');
        $patientId = $request->query('patient_id');
        $allDates = $request->boolean('all');

        $query = Ticket::with('consultation')
            ->when(! $allDates, fn ($q) => $q->whereDate('queue_date', $date))
            ->when($status, fn ($q) => $q->where('status', $status))
            ->when($patientId, fn ($q) => $q->where('patient_id', (int) $patientId));

        if (($user['role'] ?? '') === 'patient') {
            $myPatientId = $user['patient_id'] ?? null;
            if (! $myPatientId) {
                return response()->json([]);
            }
            $query->where('patient_id', $myPatientId);
        }

        $tickets = $allDates
            ? $query->orderByDesc('queue_date')->orderByDesc('id')->get()
            : $query->orderBy('id')->get();

        $ctx = $this->fetchClinicContext($request);

        return response()->json(
            $tickets->map(fn (Ticket $t) => $this->hydrateTicket($t, $ctx))->values()
        );
    }

    public function store(Request $request): JsonResponse
    {
        $user = $this->authUser($request);
        $ctx = $this->fetchClinicContext($request);

        if (($user['role'] ?? '') === 'patient') {
            $data = $request->validate([
                'service_id' => ['nullable', 'integer'],
                'reason' => ['nullable', 'string', 'max:255'],
            ]);

            $patientId = $user['patient_id'] ?? null;
            if (! $patientId) {
                return response()->json([
                    'message' => 'Profil patient introuvable.',
                ], 422);
            }
            $data['patient_id'] = $patientId;
        } else {
            $data = $request->validate([
                'patient_id' => ['required', 'integer'],
                'dentist_id' => ['nullable', 'integer'],
                'service_id' => ['nullable', 'integer'],
                'guichet_id' => ['nullable', 'integer'],
                'reason' => ['nullable', 'string', 'max:255'],
            ]);

            if (! empty($ctx['patients_map']) && ! isset($ctx['patients_map'][$data['patient_id']])) {
                return response()->json([
                    'message' => 'Patient introuvable dans Clinic Service.',
                ], 422);
            }
        }

        $today = now()->toDateString();

        $existingActive = Ticket::where('patient_id', $data['patient_id'])
            ->whereDate('queue_date', $today)
            ->whereIn('status', [
                Ticket::STATUS_WAITING,
                Ticket::STATUS_CALLED,
                Ticket::STATUS_IN_CONSULTATION,
            ])
            ->first();

        if ($existingActive) {
            return response()->json([
                'message' => "Ce patient possède déjà un ticket actif aujourd'hui ({$existingActive->ticket_number}).",
            ], 422);
        }

        $prefix = $ctx['ticket_prefix'] ?: 'D';

        $ticket = DB::transaction(function () use ($data, $today, $user, $prefix) {
            $countToday = Ticket::whereDate('queue_date', $today)
                ->lockForUpdate()
                ->count();

            $sequence = $countToday + 1;
            $ticketNumber = sprintf('%s-%03d', $prefix, $sequence);

            while (Ticket::whereDate('queue_date', $today)->where('ticket_number', $ticketNumber)->exists()) {
                $sequence++;
                $ticketNumber = sprintf('%s-%03d', $prefix, $sequence);
            }

            return Ticket::create([
                'patient_id' => $data['patient_id'],
                'dentist_id' => $data['dentist_id'] ?? null,
                'created_by' => $user['id'] ?? null,
                'service_id' => $data['service_id'] ?? null,
                'guichet_id' => $data['guichet_id'] ?? null,
                'ticket_number' => $ticketNumber,
                'queue_date' => $today,
                'status' => Ticket::STATUS_WAITING,
                'reason' => $data['reason'] ?? null,
            ]);
        });

        return response()->json($this->hydrateTicket($ticket, $ctx), 201);
    }

    public function callNext(Request $request): JsonResponse
    {
        $today = now()->toDateString();
        $user = $this->authUser($request);

        $nextTicket = DB::transaction(function () use ($today, $user, $request) {
            $ticket = Ticket::whereDate('queue_date', $today)
                ->where('status', Ticket::STATUS_WAITING)
                ->orderBy('id')
                ->lockForUpdate()
                ->first();

            if (! $ticket) {
                return null;
            }

            $dentistId = $ticket->dentist_id;
            if (($user['role'] ?? '') === 'dentist') {
                $dentistId = $user['id'];
            } elseif ($request->filled('dentist_id')) {
                $dentistId = $request->integer('dentist_id');
            }

            $guichetId = $request->filled('guichet_id')
                ? $request->integer('guichet_id')
                : $ticket->guichet_id;

            $ticket->update([
                'status' => Ticket::STATUS_CALLED,
                'dentist_id' => $dentistId,
                'guichet_id' => $guichetId,
                'called_at' => now(),
            ]);

            return $ticket;
        });

        if (! $nextTicket) {
            return response()->json([
                'message' => 'Aucun patient en attente dans la file.',
            ], 404);
        }

        $ctx = $this->fetchClinicContext($request);

        return response()->json($this->hydrateTicket($nextTicket, $ctx));
    }

    public function updateStatus(Request $request, Ticket $ticket): JsonResponse
    {
        $user = $this->authUser($request);

        $data = $request->validate([
            'status' => ['required', 'in:waiting,called,in_consultation,completed,absent,cancelled'],
            'consultation_notes' => ['nullable', 'string'],
            'diagnosis' => ['nullable', 'string', 'max:255'],
            'treatment' => ['nullable', 'string'],
            'dentist_id' => ['nullable', 'integer'],
            'guichet_id' => ['nullable', 'integer'],
            'service_id' => ['nullable', 'integer'],
        ]);

        $updates = [
            'status' => $data['status'],
        ];

        if (array_key_exists('consultation_notes', $data)) {
            $updates['consultation_notes'] = $data['consultation_notes'];
        }
        if (array_key_exists('service_id', $data)) {
            $updates['service_id'] = $data['service_id'];
        }
        if (array_key_exists('guichet_id', $data)) {
            $updates['guichet_id'] = $data['guichet_id'];
        }

        if (array_key_exists('dentist_id', $data)) {
            $updates['dentist_id'] = $data['dentist_id'];
        } elseif (($user['role'] ?? '') === 'dentist' && ! $ticket->dentist_id) {
            $updates['dentist_id'] = $user['id'];
        }

        if ($data['status'] === Ticket::STATUS_CALLED && ! $ticket->called_at) {
            $updates['called_at'] = now();
        }

        if ($data['status'] === Ticket::STATUS_IN_CONSULTATION) {
            if (! $ticket->called_at) {
                $updates['called_at'] = now();
            }
            $updates['started_at'] = $ticket->started_at ?? now();
        }

        if ($data['status'] === Ticket::STATUS_COMPLETED) {
            if (! $ticket->started_at) {
                $updates['started_at'] = now();
            }
            $updates['completed_at'] = now();
        }

        DB::transaction(function () use ($ticket, $updates, $data) {
            $ticket->update($updates);

            if (in_array($data['status'], [Ticket::STATUS_IN_CONSULTATION, Ticket::STATUS_COMPLETED], true)) {
                $consultation = Consultation::firstOrCreate(
                    ['ticket_id' => $ticket->id],
                    [
                        'patient_id' => $ticket->patient_id,
                        'dentist_id' => $ticket->dentist_id,
                        'service_id' => $ticket->service_id,
                        'started_at' => $ticket->started_at ?? now(),
                        'status' => Consultation::STATUS_IN_PROGRESS,
                    ]
                );

                $consultUpdates = [
                    'dentist_id' => $ticket->dentist_id,
                    'service_id' => $ticket->service_id,
                ];

                if (array_key_exists('consultation_notes', $data)) {
                    $consultUpdates['notes'] = $data['consultation_notes'];
                }
                if (array_key_exists('diagnosis', $data)) {
                    $consultUpdates['diagnosis'] = $data['diagnosis'];
                }
                if (array_key_exists('treatment', $data)) {
                    $consultUpdates['treatment'] = $data['treatment'];
                }
                if ($data['status'] === Ticket::STATUS_COMPLETED) {
                    $consultUpdates['status'] = Consultation::STATUS_COMPLETED;
                    $consultUpdates['ended_at'] = $consultation->ended_at ?? now();
                }

                $consultation->update($consultUpdates);
            } elseif ($data['status'] === Ticket::STATUS_CANCELLED && $ticket->consultation) {
                $ticket->consultation->update([
                    'status' => Consultation::STATUS_CANCELLED,
                ]);
            }
        });

        $ticket->load('consultation');
        $ctx = $this->fetchClinicContext($request);

        return response()->json($this->hydrateTicket($ticket, $ctx));
    }

    public function todayConsultations(Request $request): JsonResponse
    {
        $today = now()->toDateString();
        $tickets = Ticket::with('consultation')
            ->whereDate('queue_date', $today)
            ->orderByDesc('id')
            ->get();

        $ctx = $this->fetchClinicContext($request);

        return response()->json([
            'tickets' => $tickets->map(fn (Ticket $t) => $this->hydrateTicket($t, $ctx))->values(),
            'dentists' => $ctx['dentists'],
            'services' => collect($ctx['services'])->where('is_active', true)->values()->all(),
            'guichets' => $ctx['guichets'],
        ]);
    }
}
