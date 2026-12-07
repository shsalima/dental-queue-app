<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Symfony\Component\HttpFoundation\Response;

class ClinicAuthMiddleware
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $token = $request->bearerToken();

        if (! $token) {
            return response()->json(['message' => 'Non authentifié.'], 401);
        }

        $clinicUrl = rtrim(env('CLINIC_SERVICE_URL', 'http://127.0.0.1:8001'), '/');

        try {
            $response = Http::timeout(5)
                ->withToken($token)
                ->acceptJson()
                ->get("{$clinicUrl}/api/me");
        } catch (\Throwable) {
            return response()->json([
                'message' => 'Service Clinic indisponible pour la vérification du compte.',
            ], 503);
        }

        if ($response->status() === 401) {
            return response()->json(['message' => 'Non authentifié.'], 401);
        }

        if (! $response->successful()) {
            return response()->json(['message' => 'Erreur d’authentification.'], 401);
        }

        $user = $response->json();

        if (! ($user['is_active'] ?? true)) {
            return response()->json(['message' => 'Compte désactivé.'], 403);
        }

        if (! empty($roles) && ! in_array($user['role'] ?? '', $roles, true)) {
            return response()->json(['message' => 'Accès non autorisé pour ce rôle.'], 403);
        }

        $request->attributes->set('auth_user', $user);
        $request->attributes->set('auth_token', $token);

        return $next($request);
    }
}
