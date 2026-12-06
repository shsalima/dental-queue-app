<?php

namespace App\Http\Controllers;

use App\Models\ClinicSetting;
use App\Models\Consultation;
use App\Models\Guichet;
use App\Models\Patient;
use App\Models\Service;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TicketController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $date = $request->query('date', now()->toDateString());
        $status = $request->query('status');

        $query = Ticket::with([
            'patient',
            'dentist:id,name',
            'service:id,name,duration_minutes,price',
            'guichet:id,name,code',
            'consultation',
        ])
            ->whereDate('queue_date', $date)
            ->when($status, fn ($q) => $q->where('status', $status));

        if ($user->role === 'patient') {
            $patientId = $user->patientProfile?->id;
            if (! $patientId) {
                return response()->json([]);
            }
            $query->where('patient_id', $patientId);
        }

        return response()->json($query->orderBy('id')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user->role === 'patient') {
            $data = $request->validate([
                'service_id' => ['nullable', 'exists:services,id'],
                'reason' => ['nullable', 'string', 'max:255'],
            ]);

            $patient = $user->patientProfile ?? Patient::create([
                'user_id' => $user->id,
                'full_name' => $user->name,
                'phone' => 'Non renseigné',
            ]);
            $data['patient_id'] = $patient->id;
        } else {
            $data = $request->validate([
                'patient_id' => ['required', 'exists:patients,id'],
                'dentist_id' => ['nullable', 'exists:users,id'],
                'service_id' => ['nullable', 'exists:services,id'],
                'guichet_id' => ['nullable', 'exists:guichets,id'],
                'reason' => ['nullable', 'string', 'max:255'],
            ]);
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

        $ticket = DB::transaction(function () use ($data, $today, $user) {
            $prefix = ClinicSetting::query()->value('ticket_prefix') ?? 'D';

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
                'created_by' => $user->id,
                'service_id' => $data['service_id'] ?? null,
                'guichet_id' => $data['guichet_id'] ?? null,
                'ticket_number' => $ticketNumber,
                'queue_date' => $today,
                'status' => Ticket::STATUS_WAITING,
                'reason' => $data['reason'] ?? null,
            ]);
        });

        $ticket->load([
            'patient',
            'dentist:id,name',
            'service:id,name,duration_minutes,price',
            'guichet:id,name,code',
        ]);

        return response()->json($ticket, 201);
    }

    public function callNext(Request $request): JsonResponse
    {
        $today = now()->toDateString();
        $user = $request->user();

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
            if ($user->role === 'dentist') {
                $dentistId = $user->id;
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

        $nextTicket->load([
            'patient',
            'dentist:id,name',
            'service:id,name,duration_minutes,price',
            'guichet:id,name,code',
        ]);

        return response()->json($nextTicket);
    }

    public function updateStatus(Request $request, Ticket $ticket): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:waiting,called,in_consultation,completed,absent,cancelled'],
            'consultation_notes' => ['nullable', 'string'],
            'diagnosis' => ['nullable', 'string', 'max:255'],
            'treatment' => ['nullable', 'string'],
            'dentist_id' => ['nullable', 'exists:users,id'],
            'guichet_id' => ['nullable', 'exists:guichets,id'],
            'service_id' => ['nullable', 'exists:services,id'],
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
        } elseif ($request->user()->role === 'dentist' && ! $ticket->dentist_id) {
            $updates['dentist_id'] = $request->user()->id;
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

        $ticket->load([
            'patient',
            'dentist:id,name',
            'service:id,name,duration_minutes,price',
            'guichet:id,name,code',
            'consultation',
        ]);

        return response()->json($ticket);
    }

    public function todayConsultations(): JsonResponse
    {
        $today = now()->toDateString();

        $tickets = Ticket::with([
            'patient',
            'dentist:id,name',
            'service:id,name,duration_minutes,price',
            'guichet:id,name,code',
            'consultation',
        ])
            ->whereDate('queue_date', $today)
            ->orderByDesc('id')
            ->get();

        $dentists = User::where('role', 'dentist')
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        $services = Service::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name', 'duration_minutes', 'price']);

        $guichets = Guichet::orderBy('code')->get(['id', 'name', 'code', 'is_open']);

        return response()->json([
            'tickets' => $tickets,
            'dentists' => $dentists,
            'services' => $services,
            'guichets' => $guichets,
        ]);
    }
}
