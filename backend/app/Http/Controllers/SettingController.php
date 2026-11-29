<?php

namespace App\Http\Controllers;

use App\Models\ClinicSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    public function show(): JsonResponse
    {
        $settings = ClinicSetting::firstOrCreate(
            [],
            [
                'clinic_name' => 'Cabinet Dentaire Saint-Michel',
                'phone' => '01 42 68 55 00',
                'address' => '18 Avenue de la République, 75011 Paris',
                'opening_hours' => 'Lun - Sam : 08h30 - 19h00',
                'ticket_prefix' => 'D',
            ]
        );

        return response()->json($settings);
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'clinic_name' => ['required', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'address' => ['nullable', 'string', 'max:255'],
            'opening_hours' => ['nullable', 'string', 'max:255'],
            'ticket_prefix' => ['required', 'string', 'max:5'],
        ]);

        $settings = ClinicSetting::first();
        if ($settings) {
            $settings->update($data);
        } else {
            $settings = ClinicSetting::create($data);
        }

        return response()->json($settings);
    }
}
