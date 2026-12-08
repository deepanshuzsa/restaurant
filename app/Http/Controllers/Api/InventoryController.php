<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\InventoryCategory;
use App\Models\InventoryItem;
use App\Models\InventoryTransaction;
use App\Models\Recipe;
use App\Services\InventoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class InventoryController extends Controller
{
    public function __construct(protected InventoryService $inventoryService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $query = InventoryItem::with('category:id,name')->orderBy('name');
        if ($request->boolean('low_stock_only')) {
            $query->whereColumn('current_stock', '<=', 'minimum_stock');
        }
        if ($request->filled('category_id')) {
            $query->where('inventory_category_id', $request->integer('category_id'));
        }
        if ($request->filled('search')) {
            $s = $request->string('search');
            $query->where(fn ($q) => $q->where('name', 'like', "%{$s}%")->orWhere('sku', 'like', "%{$s}%"));
        }

        return response()->json([
            'items' => $query->get(),
            'categories' => InventoryCategory::orderBy('name')->get(),
        ]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string'],
        ]);
        $cat = InventoryCategory::create($validated);

        return response()->json(['message' => 'Inventory category created.', 'category' => $cat], 201);
    }

    public function storeItem(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'inventory_category_id' => ['nullable', 'exists:inventory_categories,id'],
            'name' => ['required', 'string', 'max:150'],
            'sku' => ['required', 'string', 'max:60', 'unique:inventory_items,sku'],
            'unit' => ['required', 'string', 'max:30'],
            'current_stock' => ['required', 'numeric', 'min:0'],
            'minimum_stock' => ['required', 'numeric', 'min:0'],
            'unit_cost' => ['required', 'numeric', 'min:0'],
        ]);

        $item = InventoryItem::create($validated);
        if ((float) $validated['current_stock'] > 0) {
            InventoryTransaction::create([
                'inventory_item_id' => $item->id,
                'type' => 'stock_in',
                'quantity' => $validated['current_stock'],
                'stock_before' => 0,
                'stock_after' => $validated['current_stock'],
                'unit_cost' => $validated['unit_cost'],
                'notes' => 'Initial stock on creation',
                'created_by' => auth()->id(),
            ]);
        }

        return response()->json(['message' => 'Inventory item created.', 'item' => $item->load('category:id,name')], 201);
    }

    public function updateItem(Request $request, InventoryItem $item): JsonResponse
    {
        $validated = $request->validate([
            'inventory_category_id' => ['nullable', 'exists:inventory_categories,id'],
            'name' => ['required', 'string', 'max:150'],
            'sku' => ['required', 'string', 'max:60', Rule::unique('inventory_items', 'sku')->ignore($item->id)],
            'unit' => ['required', 'string', 'max:30'],
            'minimum_stock' => ['required', 'numeric', 'min:0'],
            'unit_cost' => ['required', 'numeric', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        $item->update($validated);

        return response()->json(['message' => 'Inventory item updated.', 'item' => $item->load('category:id,name')]);
    }

    public function adjustStock(Request $request, InventoryItem $item): JsonResponse
    {
        $validated = $request->validate([
            'type' => ['required', 'in:stock_in,stock_out,adjustment,waste'],
            'quantity' => ['required', 'numeric', 'min:0.001'],
            'unit_cost' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $tx = $this->inventoryService->adjustStock(
            $item,
            $validated['type'],
            (float) $validated['quantity'],
            $validated['unit_cost'] ?? null,
            $validated['notes'] ?? null
        );

        return response()->json([
            'message' => 'Stock updated successfully.',
            'transaction' => $tx,
            'item' => $item->fresh('category:id,name'),
        ]);
    }

    public function transactions(Request $request): JsonResponse
    {
        $query = InventoryTransaction::with(['item:id,name,unit,sku', 'creator:id,name'])->latest();
        if ($request->filled('inventory_item_id')) {
            $query->where('inventory_item_id', $request->integer('inventory_item_id'));
        }

        return response()->json($query->paginate(25));
    }

    public function recipes(): JsonResponse
    {
        $recipes = Recipe::with(['menuItem:id,name,price', 'ingredients.inventoryItem:id,name,unit,unit_cost'])->get();

        return response()->json(['recipes' => $recipes]);
    }

    public function saveRecipe(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'menu_item_id' => ['required', 'exists:menu_items,id'],
            'yield_quantity' => ['required', 'numeric', 'min:0.1'],
            'instructions' => ['nullable', 'string'],
            'auto_deduct' => ['boolean'],
            'ingredients' => ['required', 'array', 'min:1'],
            'ingredients.*.inventory_item_id' => ['required', 'exists:inventory_items,id'],
            'ingredients.*.quantity' => ['required', 'numeric', 'min:0.001'],
            'ingredients.*.unit' => ['required', 'string', 'max:30'],
        ]);

        $recipe = DB::transaction(function () use ($validated) {
            $recipe = Recipe::updateOrCreate(
                ['menu_item_id' => $validated['menu_item_id']],
                [
                    'yield_quantity' => $validated['yield_quantity'],
                    'instructions' => $validated['instructions'] ?? null,
                    'auto_deduct' => $validated['auto_deduct'] ?? true,
                ]
            );

            $recipe->ingredients()->delete();
            $totalCost = 0;

            foreach ($validated['ingredients'] as $ing) {
                $inv = InventoryItem::findOrFail($ing['inventory_item_id']);
                $cost = round((float) $inv->unit_cost * (float) $ing['quantity'], 2);
                $totalCost += $cost;

                $recipe->ingredients()->create([
                    'inventory_item_id' => $inv->id,
                    'quantity' => $ing['quantity'],
                    'unit' => $ing['unit'],
                    'estimated_cost' => $cost,
                ]);
            }

            $recipe->update(['estimated_cost' => round($totalCost, 2)]);

            return $recipe->load(['menuItem:id,name,price', 'ingredients.inventoryItem:id,name,unit,unit_cost']);
        });

        return response()->json(['message' => 'Recipe saved.', 'recipe' => $recipe]);
    }
}
