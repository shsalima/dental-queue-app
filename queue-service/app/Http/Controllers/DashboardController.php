<?php

namespace App\Http\Controllers;

use App\Models\Consultation;
use App\Models\Ticket;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $this->authUser($request);
        $today = now()->toDateString();
        $ctx = $this->fetchClinicContext($request);

        $todayTickets = Ticket::with('consultation')
            ->whereDate('queue_date', $today)
            ->orderBy('id')
            ->get()
            ->map(fn (Ticket $t) => $this->hydrateTicket($t, $ctx));

        $currentPatient = $todayTickets
            ->first(fn (array $t) => $t['status'] === Ticket::STATUS_IN_CONSULTATION)
            ?? $todayTickets->first(fn (array $t) => $t['status'] === Ticket::STATUS_CALLED);

        $waitingQueue = $todayTickets
            ->filter(fn (array $t) => $t['status'] === Ticket::STATUS_WAITING)
            ->values();

        $counts = [
            'total_today' => $todayTickets->count(),
            'waiting' => $waitingQueue->count(),
            'called' => $todayTickets->where('status', Ticket::STATUS_CALLED)->count(),
            'in_consultation' => $todayTickets->where('status', Ticket::STATUS_IN_CONSULTATION)->count(),
            'completed' => $todayTickets->where('status', Ticket::STATUS_COMPLETED)->count(),
            'absent' => $todayTickets->where('status', Ticket::STATUS_ABSENT)->count(),
            'cancelled' => $todayTickets->where('status', Ticket::STATUS_CANCELLED)->count(),
        ];

        $activeServices = collect($ctx['services'])->where('is_active', true)->values()->all();

        if (($user['role'] ?? '') === 'patient') {
            $patientId = $user['patient_id'] ?? null;
            $myTicket = $patientId
                ? $todayTickets->filter(fn (array $t) => (int) $t['patient_id'] === (int) $patientId)->last()
                : null;

            $aheadCount = 0;
            if ($myTicket && $myTicket['status'] === Ticket::STATUS_WAITING) {
                $aheadCount = $waitingQueue->filter(fn (array $t) => $t['id'] < $myTicket['id'])->count();
            }

            return response()->json([
                'clinic_name' => $ctx['clinic_name'],
                'date' => $today,
                'counts' => $counts,
                'current_ticket_number' => $currentPatient['ticket_number'] ?? null,
                'current_guichet' => $currentPatient['guichet']['name'] ?? null,
                'my_ticket' => $myTicket,
                'ahead_count' => $aheadCount,
                'services' => $activeServices,
            ]);
        }

        return response()->json([
            'clinic_name' => $ctx['clinic_name'],
            'date' => $today,
            'counts' => $counts,
            'current_patient' => $currentPatient,
            'waiting_queue' => $waitingQueue,
            'services' => $activeServices,
            'guichets' => $ctx['guichets'],
        ]);
    }

    public function statistics(Request $request): JsonResponse
    {
        $today = now()->toDateString();
        $startDate = now()->subDays(6)->toDateString();
        $ctx = $this->fetchClinicContext($request);

        $todayTickets = Ticket::whereDate('queue_date', $today)->get();
        $weekTickets = Ticket::whereDate('queue_date', '>=', $startDate)
            ->whereDate('queue_date', '<=', $today)
            ->get();

        $dailyBreakdown = [];
        for ($i = 6; $i >= 0; $i--) {
            $dateObj = Carbon::today()->subDays($i);
            $dateStr = $dateObj->toDateString();
            $dayRows = $weekTickets->filter(fn (Ticket $t) => $t->queue_date->toDateString() === $dateStr);

            $dailyBreakdown[] = [
                'date' => $dateStr,
                'label' => $dateObj->format('d/m'),
                'total' => $dayRows->count(),
                'completed' => $dayRows->where('status', Ticket::STATUS_COMPLETED)->count(),
                'waiting' => $dayRows->where('status', Ticket::STATUS_WAITING)->count(),
                'absent' => $dayRows->where('status', Ticket::STATUS_ABSENT)->count(),
            ];
        }

        $byService = $weekTickets
            ->groupBy(fn (Ticket $t) => $ctx['services_map'][$t->service_id]['name'] ?? 'Non spécifié')
            ->map(fn ($group, $name) => [
                'service' => $name,
                'count' => $group->count(),
            ])
            ->values();

        return response()->json([
            'today' => [
                'total' => $todayTickets->count(),
                'waiting' => $todayTickets->where('status', Ticket::STATUS_WAITING)->count(),
                'called' => $todayTickets->where('status', Ticket::STATUS_CALLED)->count(),
                'in_consultation' => $todayTickets->where('status', Ticket::STATUS_IN_CONSULTATION)->count(),
                'completed' => $todayTickets->where('status', Ticket::STATUS_COMPLETED)->count(),
                'absent' => $todayTickets->where('status', Ticket::STATUS_ABSENT)->count(),
                'cancelled' => $todayTickets->where('status', Ticket::STATUS_CANCELLED)->count(),
            ],
            'totals' => [
                'patients_registered' => count($ctx['patients']),
                'services_active' => collect($ctx['services'])->where('is_active', true)->count(),
                'consultations_total' => Consultation::where('status', Consultation::STATUS_COMPLETED)->count(),
                'tickets_last_7_days' => $weekTickets->count(),
                'completed_last_7_days' => $weekTickets->where('status', Ticket::STATUS_COMPLETED)->count(),
            ],
            'daily_breakdown' => $dailyBreakdown,
            'by_service' => $byService,
        ]);
    }
}
