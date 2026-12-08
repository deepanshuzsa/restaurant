<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RestaurantTable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class TableController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = RestaurantTable::orderBy('table_number');
        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }
        if ($request->boolean('active_only')) {
            $query->where('is_active', true);
        }

        return response()->json(['tables' => $query->get()]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'table_number' => ['required', 'string', 'max:30', 'unique:restaurant_tables,table_number'],
            'name' => ['nullable', 'string', 'max:80'],
            'seating_capacity' => ['required', 'integer', 'min:1', 'max:30'],
            'location' => ['required', 'string', 'max:80'],
            'status' => ['nullable', 'in:available,occupied,reserved,maintenance'],
            'is_active' => ['boolean'],
        ]);

        $table = RestaurantTable::create($validated);

        return response()->json(['message' => 'Table created.', 'table' => $table], 201);
    }

    public function update(Request $request, RestaurantTable $table): JsonResponse
    {
        $validated = $request->validate([
            'table_number' => ['required', 'string', 'max:30', Rule::unique('restaurant_tables', 'table_number')->ignore($table->id)],
            'name' => ['nullable', 'string', 'max:80'],
            'seating_capacity' => ['required', 'integer', 'min:1', 'max:30'],
            'location' => ['required', 'string', 'max:80'],
            'status' => ['required', 'in:available,occupied,reserved,maintenance'],
            'is_active' => ['boolean'],
        ]);

        $table->update($validated);

        return response()->json(['message' => 'Table updated.', 'table' => $table]);
    }

    public function destroy(RestaurantTable $table): JsonResponse
    {
        $table->delete();

        return response()->json(['message' => 'Table deleted.']);
    }
}
