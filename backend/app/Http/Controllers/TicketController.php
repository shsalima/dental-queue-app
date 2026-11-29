<?php

namespace App\Http\Controllers;

use App\Models\ClinicSetting;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TicketController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $date = $request->query('date', now()->toDateString());
        $status = $request->query('status');

        $tickets = Ticket::with(['patient', 'dentist:id,name'])
            ->whereDate('queue_date', $date)
            ->when($status, fn ($query) => $query->where('status', $status))
            ->orderBy('id')
            ->get();

        return response()->json($tickets);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'patient_id' => ['required', 'exists:patients,id'],
            'dentist_id' => ['nullable', 'exists:users,id'],
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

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

        $ticket = DB::transaction(function () use ($data, $today, $request) {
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
                'created_by' => $request->user()->id,
                'ticket_number' => $ticketNumber,
                'queue_date' => $today,
                'status' => Ticket::STATUS_WAITING,
                'reason' => $data['reason'] ?? null,
            ]);
        });

        $ticket->load(['patient', 'dentist:id,name']);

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

            $ticket->update([
                'status' => Ticket::STATUS_CALLED,
                'dentist_id' => $dentistId,
                'called_at' => now(),
            ]);

            return $ticket;
        });

        if (! $nextTicket) {
            return response()->json([
                'message' => 'Aucun patient en attente dans la file.',
            ], 404);
        }

        $nextTicket->load(['patient', 'dentist:id,name']);

        return response()->json($nextTicket);
    }

    public function updateStatus(Request $request, Ticket $ticket): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:waiting,called,in_consultation,completed,absent,cancelled'],
            'consultation_notes' => ['nullable', 'string'],
            'dentist_id' => ['nullable', 'exists:users,id'],
        ]);

        $updates = [
            'status' => $data['status'],
        ];

        if (array_key_exists('consultation_notes', $data)) {
            $updates['consultation_notes'] = $data['consultation_notes'];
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

        $ticket->update($updates);
        $ticket->load(['patient', 'dentist:id,name']);

        return response()->json($ticket);
    }

    public function todayConsultations(): JsonResponse
    {
        $today = now()->toDateString();

        $tickets = Ticket::with(['patient', 'dentist:id,name'])
            ->whereDate('queue_date', $today)
            ->orderByDesc('id')
            ->get();

        $dentists = User::where('role', 'dentist')
            ->where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        return response()->json([
            'tickets' => $tickets,
            'dentists' => $dentists,
        ]);
    }
}
