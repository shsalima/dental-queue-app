<?php

namespace App\Http\Controllers;

use App\Models\ClinicSetting;
use App\Models\Patient;
use App\Models\Ticket;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $today = now()->toDateString();

        $todayTickets = Ticket::with(['patient', 'dentist:id,name'])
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

        return response()->json([
            'clinic_name' => $clinicName,
            'date' => $today,
            'counts' => [
                'total_today' => $todayTickets->count(),
                'waiting' => $todayTickets->where('status', Ticket::STATUS_WAITING)->count(),
                'called' => $todayTickets->where('status', Ticket::STATUS_CALLED)->count(),
                'in_consultation' => $todayTickets->where('status', Ticket::STATUS_IN_CONSULTATION)->count(),
                'completed' => $todayTickets->where('status', Ticket::STATUS_COMPLETED)->count(),
                'absent' => $todayTickets->where('status', Ticket::STATUS_ABSENT)->count(),
                'cancelled' => $todayTickets->where('status', Ticket::STATUS_CANCELLED)->count(),
            ],
            'current_patient' => $currentPatient,
            'waiting_queue' => $waitingQueue,
        ]);
    }

    public function statistics(): JsonResponse
    {
        $today = now()->toDateString();
        $startDate = now()->subDays(6)->toDateString();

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
                'tickets_last_7_days' => $weekTickets->count(),
                'completed_last_7_days' => $weekTickets->where('status', Ticket::STATUS_COMPLETED)->count(),
            ],
            'daily_breakdown' => $dailyBreakdown,
        ]);
    }
}
