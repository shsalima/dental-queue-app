<?php

namespace App\Http\Controllers;

use App\Models\ClinicSetting;
use App\Models\Consultation;
use App\Models\Guichet;
use App\Models\Patient;
use App\Models\Service;
use App\Models\Ticket;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $today = now()->toDateString();

        $todayTickets = Ticket::with([
            'patient',
            'dentist:id,name',
            'service:id,name,duration_minutes,price',
            'guichet:id,name,code',
            'consultation',
        ])
            ->whereDate('queue_date', $today)
            ->orderBy('id')
            ->get();

        $currentPatient = $todayTickets
            ->first(fn (Ticket $t) => $t->status === Ticket::STATUS_IN_CONSULTATION)
            ?? $todayTickets->first(fn (Ticket $t) => $t->status === Ticket::STATUS_CALLED);

        $waitingQueue = $todayTickets
            ->filter(fn (Ticket $t) => $t->status === Ticket::STATUS_WAITING)
            ->values();

        $clinicName = ClinicSetting::query()->value('clinic_name') ?? 'Cabinet Dentaire';

        $counts = [
            'total_today' => $todayTickets->count(),
            'waiting' => $waitingQueue->count(),
            'called' => $todayTickets->where('status', Ticket::STATUS_CALLED)->count(),
            'in_consultation' => $todayTickets->where('status', Ticket::STATUS_IN_CONSULTATION)->count(),
            'completed' => $todayTickets->where('status', Ticket::STATUS_COMPLETED)->count(),
            'absent' => $todayTickets->where('status', Ticket::STATUS_ABSENT)->count(),
            'cancelled' => $todayTickets->where('status', Ticket::STATUS_CANCELLED)->count(),
        ];

        $services = Service::where('is_active', true)->orderBy('name')->get(['id', 'name', 'duration_minutes', 'price']);
        $guichets = Guichet::with('receptionist:id,name')->orderBy('code')->get();

        if ($user->role === 'patient') {
            $patientId = $user->patientProfile?->id;
            $myTicket = $patientId
                ? $todayTickets->filter(fn (Ticket $t) => $t->patient_id === $patientId)->last()
                : null;

            $aheadCount = 0;
            if ($myTicket && $myTicket->status === Ticket::STATUS_WAITING) {
                $aheadCount = $waitingQueue->filter(fn (Ticket $t) => $t->id < $myTicket->id)->count();
            }

            return response()->json([
                'clinic_name' => $clinicName,
                'date' => $today,
                'counts' => $counts,
                'current_ticket_number' => $currentPatient?->ticket_number,
                'current_guichet' => $currentPatient?->guichet?->name,
                'my_ticket' => $myTicket,
                'ahead_count' => $aheadCount,
                'services' => $services,
            ]);
        }

        return response()->json([
            'clinic_name' => $clinicName,
            'date' => $today,
            'counts' => $counts,
            'current_patient' => $currentPatient,
            'waiting_queue' => $waitingQueue,
            'services' => $services,
            'guichets' => $guichets,
        ]);
    }

    public function statistics(): JsonResponse
    {
        $today = now()->toDateString();
        $startDate = now()->subDays(6)->toDateString();

        $todayTickets = Ticket::with('service:id,name')->whereDate('queue_date', $today)->get();
        $weekTickets = Ticket::with('service:id,name')
            ->whereDate('queue_date', '>=', $startDate)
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
            ->groupBy(fn (Ticket $t) => $t->service?->name ?? 'Non spécifié')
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
                'patients_registered' => Patient::count(),
                'services_active' => Service::where('is_active', true)->count(),
                'consultations_total' => Consultation::where('status', Consultation::STATUS_COMPLETED)->count(),
                'tickets_last_7_days' => $weekTickets->count(),
                'completed_last_7_days' => $weekTickets->where('status', Ticket::STATUS_COMPLETED)->count(),
            ],
            'daily_breakdown' => $dailyBreakdown,
            'by_service' => $byService,
        ]);
    }
}
