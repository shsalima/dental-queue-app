<?php

namespace App\Http\Controllers;

use App\Models\Guichet;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class GuichetController extends Controller
{
    public function index(): JsonResponse
    {
        $guichets = Guichet::with('receptionist:id,name')
            ->orderBy('code')
            ->get();

        return response()->json($guichets);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'max:20', 'unique:guichets,code'],
            'receptionist_id' => ['nullable', 'exists:users,id'],
            'is_open' => ['boolean'],
        ]);

        $guichet = Guichet::create([
            ...$data,
            'is_open' => $data['is_open'] ?? true,
        ]);

        $guichet->load('receptionist:id,name');

        return response()->json($guichet, 201);
    }

    public function update(Request $request, Guichet $guichet): JsonResponse
    {
        $user = $request->user();

        if ($user->role === 'receptionist') {
            $data = $request->validate([
                'is_open' => ['required', 'boolean'],
            ]);
            $guichet->update([
                'is_open' => $data['is_open'],
                'receptionist_id' => $data['is_open'] ? $user->id : $guichet->receptionist_id,
            ]);
        } else {
            $data = $request->validate([
                'name' => ['required', 'string', 'max:255'],
                'code' => ['required', 'string', 'max:20', Rule::unique('guichets', 'code')->ignore($guichet->id)],
                'receptionist_id' => ['nullable', 'exists:users,id'],
                'is_open' => ['required', 'boolean'],
            ]);
            $guichet->update($data);
        }

        $guichet->load('receptionist:id,name');

        return response()->json($guichet);
    }

    public function destroy(Guichet $guichet): JsonResponse
    {
        $guichet->delete();

        return response()->json([
            'message' => 'Guichet supprimé avec succès.',
        ]);
    }
}
