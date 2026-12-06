<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ConsultationController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\GuichetController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\TicketController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/services', [ServiceController::class, 'index']);
    Route::get('/guichets', [GuichetController::class, 'index']);
    Route::get('/settings', [SettingController::class, 'show']);
    Route::get('/tickets', [TicketController::class, 'index']);
    Route::get('/consultations', [ConsultationController::class, 'index']);

    Route::middleware('role:admin,receptionist,patient')->group(function () {
        Route::post('/tickets', [TicketController::class, 'store']);
    });

    Route::middleware('role:admin,receptionist,dentist')->group(function () {
        Route::get('/statistics', [DashboardController::class, 'statistics']);
        Route::get('/patients', [PatientController::class, 'index']);
        Route::get('/patients/{patient}', [PatientController::class, 'show']);
        Route::post('/tickets/call-next', [TicketController::class, 'callNext']);
        Route::patch('/tickets/{ticket}/status', [TicketController::class, 'updateStatus']);
        Route::get('/consultations/today', [TicketController::class, 'todayConsultations']);
    });

    Route::middleware('role:admin,receptionist')->group(function () {
        Route::post('/patients', [PatientController::class, 'store']);
        Route::put('/patients/{patient}', [PatientController::class, 'update']);
        Route::put('/guichets/{guichet}', [GuichetController::class, 'update']);
    });

    Route::middleware('role:admin,dentist')->group(function () {
        Route::post('/consultations', [ConsultationController::class, 'store']);
        Route::put('/consultations/{consultation}', [ConsultationController::class, 'update']);
    });

    Route::middleware('role:admin')->group(function () {
        Route::delete('/patients/{patient}', [PatientController::class, 'destroy']);
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{user}', [UserController::class, 'update']);
        Route::delete('/users/{user}', [UserController::class, 'destroy']);
        Route::post('/services', [ServiceController::class, 'store']);
        Route::put('/services/{service}', [ServiceController::class, 'update']);
        Route::delete('/services/{service}', [ServiceController::class, 'destroy']);
        Route::post('/guichets', [GuichetController::class, 'store']);
        Route::delete('/guichets/{guichet}', [GuichetController::class, 'destroy']);
        Route::put('/settings', [SettingController::class, 'update']);
    });
});
