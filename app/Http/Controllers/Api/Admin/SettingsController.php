<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\RestaurantSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json(['settings' => RestaurantSetting::current()]);
    }

    public function update(Request $request): JsonResponse
    {
        $settings = RestaurantSetting::current();

        $validated = $request->validate([
            'restaurant_name' => ['required', 'string', 'max:150'],
            'tagline' => ['nullable', 'string', 'max:200'],
            'email' => ['nullable', 'email'],
            'phone' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string'],
            'city' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'postal_code' => ['nullable', 'string', 'max:30'],
            'country' => ['nullable', 'string', 'max:100'],
            'opening_hours' => ['nullable', 'array'],
            'currency_code' => ['required', 'string', 'max:10'],
            'currency_symbol' => ['required', 'string', 'max:10'],
            'tax_name' => ['required', 'string', 'max:50'],
            'tax_rate' => ['required', 'numeric', 'min:0', 'max:100'],
            'tax_enabled' => ['boolean'],
            'service_charge_rate' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'invoice_prefix' => ['required', 'string', 'max:20'],
            'order_prefix' => ['required', 'string', 'max:20'],
            'invoice_footer' => ['nullable', 'string'],
            'system_preferences' => ['nullable', 'array'],
            'logo' => ['nullable', 'image', 'max:2048'],
        ]);

        if ($request->hasFile('logo')) {
            $path = $request->file('logo')->store('logos', 'public');
            $validated['logo'] = '/storage/' . $path;
        }

        $settings->update($validated);
        ActivityLog::record('settings.updated', 'settings', 'Updated restaurant & system settings', $settings);

        return response()->json([
            'message' => 'Settings updated successfully.',
            'settings' => $settings->fresh(),
        ]);
    }
}
