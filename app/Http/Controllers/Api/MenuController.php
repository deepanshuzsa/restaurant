<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\FoodCategory;
use App\Models\MenuAddon;
use App\Models\MenuItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class MenuController extends Controller
{
    public function categories(Request $request): JsonResponse
    {
        $query = FoodCategory::withCount('menuItems')->orderBy('sort_order')->orderBy('name');
        if ($request->boolean('active_only')) {
            $query->where('is_active', true);
        }

        return response()->json(['categories' => $query->get()]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        $validated['slug'] = Str::slug($validated['name']) . '-' . Str::random(4);
        $category = FoodCategory::create($validated);
        ActivityLog::record('category.created', 'menu', "Created category {$category->name}", $category);

        return response()->json(['message' => 'Category created.', 'category' => $category], 201);
    }

    public function updateCategory(Request $request, FoodCategory $category): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        $category->update($validated);
        ActivityLog::record('category.updated', 'menu', "Updated category {$category->name}", $category);

        return response()->json(['message' => 'Category updated.', 'category' => $category]);
    }

    public function destroyCategory(FoodCategory $category): JsonResponse
    {
        if ($category->menuItems()->exists()) {
            return response()->json(['message' => 'Cannot delete category with existing menu items.'], 422);
        }
        $category->delete();

        return response()->json(['message' => 'Category deleted.']);
    }

    public function items(Request $request): JsonResponse
    {
        $query = MenuItem::with(['category:id,name', 'variations', 'addons'])
            ->orderBy('sort_order')
            ->orderBy('name');

        if ($request->filled('category_id')) {
            $query->where('food_category_id', $request->integer('category_id'));
        }
        if ($request->filled('dietary_type')) {
            $query->where('dietary_type', $request->string('dietary_type'));
        }
        if ($request->boolean('available_only')) {
            $query->where('is_available', true);
        }
        if ($request->filled('search')) {
            $s = $request->string('search');
            $query->where(fn ($q) => $q->where('name', 'like', "%{$s}%")->orWhere('sku', 'like', "%{$s}%"));
        }

        return response()->json([
            'items' => $query->get(),
            'addons' => MenuAddon::where('is_available', true)->get(),
        ]);
    }

    public function storeItem(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'food_category_id' => ['required', 'exists:food_categories,id'],
            'name' => ['required', 'string', 'max:150'],
            'sku' => ['nullable', 'string', 'max:60'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'min:0'],
            'cost_price' => ['nullable', 'numeric', 'min:0'],
            'dietary_type' => ['required', 'in:veg,non_veg,vegan,egg'],
            'is_available' => ['boolean'],
            'is_featured' => ['boolean'],
            'prep_time_minutes' => ['nullable', 'integer', 'min:1'],
            'variations' => ['nullable', 'array'],
            'variations.*.name' => ['required_with:variations', 'string', 'max:80'],
            'variations.*.price' => ['required_with:variations', 'numeric', 'min:0'],
            'addon_ids' => ['nullable', 'array'],
            'addon_ids.*' => ['exists:menu_addons,id'],
            'image' => ['nullable', 'image', 'max:3072'],
        ]);

        $item = DB::transaction(function () use ($request, $validated) {
            $imagePath = null;
            if ($request->hasFile('image')) {
                $imagePath = '/storage/' . $request->file('image')->store('menu', 'public');
            }

            $item = MenuItem::create([
                'food_category_id' => $validated['food_category_id'],
                'name' => $validated['name'],
                'slug' => Str::slug($validated['name']) . '-' . Str::random(4),
                'sku' => $validated['sku'] ?? 'MENU-' . strtoupper(Str::random(5)),
                'description' => $validated['description'] ?? null,
                'image' => $imagePath,
                'price' => $validated['price'],
                'cost_price' => $validated['cost_price'] ?? 0,
                'dietary_type' => $validated['dietary_type'],
                'is_available' => $validated['is_available'] ?? true,
                'is_featured' => $validated['is_featured'] ?? false,
                'prep_time_minutes' => $validated['prep_time_minutes'] ?? 15,
            ]);

            if (! empty($validated['variations'])) {
                foreach ($validated['variations'] as $idx => $v) {
                    $item->variations()->create([
                        'name' => $v['name'],
                        'price' => $v['price'],
                        'is_default' => $idx === 0,
                        'is_available' => true,
                    ]);
                }
            }

            if (! empty($validated['addon_ids'])) {
                $item->addons()->sync($validated['addon_ids']);
            }

            ActivityLog::record('menu_item.created', 'menu', "Created menu item {$item->name}", $item);

            return $item->load(['category:id,name', 'variations', 'addons']);
        });

        return response()->json(['message' => 'Menu item created.', 'item' => $item], 201);
    }

    public function updateItem(Request $request, MenuItem $item): JsonResponse
    {
        $validated = $request->validate([
            'food_category_id' => ['required', 'exists:food_categories,id'],
            'name' => ['required', 'string', 'max:150'],
            'sku' => ['nullable', 'string', 'max:60'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'min:0'],
            'cost_price' => ['nullable', 'numeric', 'min:0'],
            'dietary_type' => ['required', 'in:veg,non_veg,vegan,egg'],
            'is_available' => ['boolean'],
            'is_featured' => ['boolean'],
            'prep_time_minutes' => ['nullable', 'integer', 'min:1'],
            'variations' => ['nullable', 'array'],
            'addon_ids' => ['nullable', 'array'],
            'image' => ['nullable', 'image', 'max:3072'],
        ]);

        DB::transaction(function () use ($request, $validated, $item) {
            if ($request->hasFile('image')) {
                $validated['image'] = '/storage/' . $request->file('image')->store('menu', 'public');
            }

            $item->update($validated);

            if (array_key_exists('variations', $validated)) {
                $item->variations()->delete();
                foreach ($validated['variations'] ?? [] as $idx => $v) {
                    $item->variations()->create([
                        'name' => $v['name'],
                        'price' => $v['price'],
                        'is_default' => $idx === 0,
                        'is_available' => true,
                    ]);
                }
            }

            if (array_key_exists('addon_ids', $validated)) {
                $item->addons()->sync($validated['addon_ids'] ?? []);
            }

            ActivityLog::record('menu_item.updated', 'menu', "Updated menu item {$item->name}", $item);
        });

        return response()->json([
            'message' => 'Menu item updated.',
            'item' => $item->fresh(['category:id,name', 'variations', 'addons']),
        ]);
    }

    public function destroyItem(MenuItem $item): JsonResponse
    {
        $item->delete();
        ActivityLog::record('menu_item.deleted', 'menu', "Deleted menu item {$item->name}", $item);

        return response()->json(['message' => 'Menu item deleted.']);
    }

    public function storeAddon(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'price' => ['required', 'numeric', 'min:0'],
            'is_available' => ['boolean'],
        ]);

        $addon = MenuAddon::create($validated);

        return response()->json(['message' => 'Add-on created.', 'addon' => $addon], 201);
    }
}
