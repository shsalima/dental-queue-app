<?php

use App\Http\Controllers\ConsultationController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\TicketController;
use Illuminate\Support\Facades\Route;

Route::middleware('clinic.auth')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/tickets', [TicketController::class, 'index']);
    Route::get('/consultations', [ConsultationController::class, 'index']);

    Route::middleware('clinic.auth:admin,receptionist,patient')->group(function () {
        Route::post('/tickets', [TicketController::class, 'store']);
    });

    Route::middleware('clinic.auth:admin,receptionist,dentist')->group(function () {
        Route::get('/statistics', [DashboardController::class, 'statistics']);
        Route::post('/tickets/call-next', [TicketController::class, 'callNext']);
        Route::patch('/tickets/{ticket}/status', [TicketController::class, 'updateStatus']);
        Route::get('/consultations/today', [TicketController::class, 'todayConsultations']);
    });

    Route::middleware('clinic.auth:admin,dentist')->group(function () {
        Route::post('/consultations', [ConsultationController::class, 'store']);
        Route::put('/consultations/{consultation}', [ConsultationController::class, 'update']);
    });
});
