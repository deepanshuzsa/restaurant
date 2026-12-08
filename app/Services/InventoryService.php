<?php

namespace App\Services;

use App\Models\InventoryItem;
use App\Models\InventoryTransaction;
use App\Models\Notification;
use App\Models\Order;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class InventoryService
{
    public function adjustStock(
        InventoryItem $item,
        string $type,
        float $quantity,
        ?float $unitCost = null,
        ?string $notes = null,
        ?string $referenceType = null,
        ?int $referenceId = null
    ): InventoryTransaction {
        return DB::transaction(function () use ($item, $type, $quantity, $unitCost, $notes, $referenceType, $referenceId) {
            $locked = InventoryItem::lockForUpdate()->findOrFail($item->id);
            $before = (float) $locked->current_stock;

            if (in_array($type, ['stock_in', 'purchase'])) {
                $after = $before + abs($quantity);
            } elseif (in_array($type, ['stock_out', 'order_deduction', 'waste'])) {
                $after = max(0, $before - abs($quantity));
            } elseif ($type === 'adjustment') {
                $after = max(0, $quantity);
            } else {
                throw new InvalidArgumentException("Unsupported inventory transaction type: {$type}");
            }

            $locked->update([
                'current_stock' => $after,
                'unit_cost' => $unitCost ?? $locked->unit_cost,
            ]);

            $tx = InventoryTransaction::create([
                'inventory_item_id' => $locked->id,
                'type' => $type,
                'quantity' => $type === 'adjustment' ? ($after - $before) : $quantity,
                'stock_before' => $before,
                'stock_after' => $after,
                'unit_cost' => $unitCost ?? $locked->unit_cost,
                'reference_type' => $referenceType,
                'reference_id' => $referenceId,
                'notes' => $notes,
                'created_by' => auth()->id(),
            ]);

            if ($after <= (float) $locked->minimum_stock) {
                $exists = Notification::where('type', 'low_stock')
                    ->where('is_read', false)
                    ->whereJsonContains('data->inventory_item_id', $locked->id)
                    ->exists();

                if (! $exists) {
                    Notification::create([
                        'role_slug' => 'restaurant_manager',
                        'type' => 'low_stock',
                        'title' => "Low Stock Alert: {$locked->name}",
                        'message' => "Current stock ({$after} {$locked->unit}) is at or below minimum ({$locked->minimum_stock} {$locked->unit}).",
                        'data' => ['inventory_item_id' => $locked->id],
                    ]);
                }
            }

            return $tx;
        });
    }

    public function deductForOrder(Order $order): void
    {
        $order->loadMissing('items.menuItem.recipe.ingredients.inventoryItem');

        foreach ($order->items as $orderItem) {
            $recipe = $orderItem->menuItem?->recipe;
            if (! $recipe || ! $recipe->auto_deduct) {
                continue;
            }

            $yield = max(1, (float) $recipe->yield_quantity);
            $multiplier = $orderItem->quantity / $yield;

            foreach ($recipe->ingredients as $ingredient) {
                if (! $ingredient->inventoryItem) {
                    continue;
                }
                $qtyToDeduct = round((float) $ingredient->quantity * $multiplier, 3);
                if ($qtyToDeduct > 0) {
                    $this->adjustStock(
                        $ingredient->inventoryItem,
                        'order_deduction',
                        $qtyToDeduct,
                        null,
                        "Auto-deducted for Order {$order->order_number}",
                        Order::class,
                        $order->id
                    );
                }
            }
        }
    }
}
