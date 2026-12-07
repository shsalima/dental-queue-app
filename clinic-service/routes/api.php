<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\GuichetController;
use App\Http\Controllers\PatientController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::get('/services', [ServiceController::class, 'index']);
    Route::get('/guichets', [GuichetController::class, 'index']);
    Route::get('/settings', [SettingController::class, 'show']);
    Route::get('/clinic-context', [SettingController::class, 'clinicContext']);

    Route::middleware('role:admin,receptionist,dentist')->group(function () {
        Route::get('/patients', [PatientController::class, 'index']);
        Route::get('/patients/{patient}', [PatientController::class, 'show']);
    });

    Route::middleware('role:admin,receptionist')->group(function () {
        Route::post('/patients', [PatientController::class, 'store']);
        Route::put('/patients/{patient}', [PatientController::class, 'update']);
        Route::put('/guichets/{guichet}', [GuichetController::class, 'update']);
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
