<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\Reservation;
use App\Models\RestaurantTable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ReservationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Reservation::with(['table:id,table_number,name,seating_capacity', 'customer:id,name,phone'])
            ->orderByDesc('reservation_date')
            ->orderBy('reservation_time');

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }
        if ($request->filled('date')) {
            $query->whereDate('reservation_date', $request->string('date'));
        }
        if ($request->filled('search')) {
            $s = $request->string('search');
            $query->where(fn ($q) => $q
                ->where('customer_name', 'like', "%{$s}%")
                ->orWhere('customer_phone', 'like', "%{$s}%")
                ->orWhere('reservation_code', 'like', "%{$s}%"));
        }

        return response()->json(['reservations' => $query->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_phone' => ['required', 'string', 'max:30'],
            'customer_email' => ['nullable', 'email'],
            'restaurant_table_id' => ['nullable', 'exists:restaurant_tables,id'],
            'reservation_date' => ['required', 'date'],
            'reservation_time' => ['required'],
            'guest_count' => ['required', 'integer', 'min:1', 'max:30'],
            'status' => ['nullable', 'in:pending,confirmed,seated,completed,cancelled,no_show'],
            'special_requests' => ['nullable', 'string'],
        ]);

        $validated['reservation_code'] = 'RES-' . now()->format('Ymd') . '-' . strtoupper(Str::random(4));
        $validated['created_by'] = auth()->id();

        $reservation = Reservation::create($validated);

        if (! empty($validated['restaurant_table_id']) && ($validated['status'] ?? 'confirmed') === 'confirmed') {
            RestaurantTable::where('id', $validated['restaurant_table_id'])->update(['status' => 'reserved']);
        }

        Notification::create([
            'role_slug' => 'restaurant_manager',
            'type' => 'reservation',
            'title' => "New Reservation {$reservation->reservation_code}",
            'message' => "{$reservation->customer_name} for {$reservation->guest_count} guests on {$reservation->reservation_date->format('Y-m-d')}.",
        ]);

        return response()->json([
            'message' => 'Reservation created.',
            'reservation' => $reservation->load('table:id,table_number,name'),
        ], 201);
    }

    public function update(Request $request, Reservation $reservation): JsonResponse
    {
        $validated = $request->validate([
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_phone' => ['required', 'string', 'max:30'],
            'customer_email' => ['nullable', 'email'],
            'restaurant_table_id' => ['nullable', 'exists:restaurant_tables,id'],
            'reservation_date' => ['required', 'date'],
            'reservation_time' => ['required'],
            'guest_count' => ['required', 'integer', 'min:1', 'max:30'],
            'status' => ['required', 'in:pending,confirmed,seated,completed,cancelled,no_show'],
            'special_requests' => ['nullable', 'string'],
        ]);

        $reservation->update($validated);

        if ($reservation->restaurant_table_id) {
            if ($validated['status'] === 'seated') {
                RestaurantTable::where('id', $reservation->restaurant_table_id)->update(['status' => 'occupied']);
            } elseif (in_array($validated['status'], ['completed', 'cancelled', 'no_show'])) {
                RestaurantTable::where('id', $reservation->restaurant_table_id)->update(['status' => 'available']);
            }
        }

        return response()->json([
            'message' => 'Reservation updated.',
            'reservation' => $reservation->load('table:id,table_number,name'),
        ]);
    }

    public function destroy(Reservation $reservation): JsonResponse
    {
        $reservation->update(['status' => 'cancelled']);
        $reservation->delete();

        return response()->json(['message' => 'Reservation cancelled.']);
    }
}
