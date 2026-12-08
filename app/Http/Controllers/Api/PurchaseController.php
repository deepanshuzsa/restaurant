<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\InventoryItem;
use App\Models\PurchaseOrder;
use App\Models\Supplier;
use App\Services\InventoryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PurchaseController extends Controller
{
    public function __construct(protected InventoryService $inventoryService)
    {
    }

    public function suppliers(Request $request): JsonResponse
    {
        $query = Supplier::withCount('purchaseOrders')->orderBy('name');
        if ($request->filled('search')) {
            $s = $request->string('search');
            $query->where(fn ($q) => $q->where('name', 'like', "%{$s}%")->orWhere('contact_person', 'like', "%{$s}%"));
        }

        return response()->json(['suppliers' => $query->get()]);
    }

    public function storeSupplier(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'contact_person' => ['nullable', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:30'],
            'email' => ['nullable', 'email'],
            'address' => ['nullable', 'string'],
            'tax_number' => ['nullable', 'string', 'max:60'],
            'notes' => ['nullable', 'string'],
            'is_active' => ['boolean'],
        ]);

        $supplier = Supplier::create($validated);

        return response()->json(['message' => 'Supplier created.', 'supplier' => $supplier], 201);
    }

    public function updateSupplier(Request $request, Supplier $supplier): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'contact_person' => ['nullable', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:30'],
            'email' => ['nullable', 'email'],
            'address' => ['nullable', 'string'],
            'tax_number' => ['nullable', 'string', 'max:60'],
            'notes' => ['nullable', 'string'],
            'is_active' => ['boolean'],
        ]);

        $supplier->update($validated);

        return response()->json(['message' => 'Supplier updated.', 'supplier' => $supplier]);
    }

    public function destroySupplier(Supplier $supplier): JsonResponse
    {
        $supplier->delete();

        return response()->json(['message' => 'Supplier deleted.']);
    }

    public function purchaseOrders(): JsonResponse
    {
        $orders = PurchaseOrder::with(['supplier:id,name,phone', 'items.inventoryItem:id,name,unit', 'creator:id,name'])
            ->latest()
            ->get();

        return response()->json(['purchase_orders' => $orders]);
    }

    public function storePurchaseOrder(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'supplier_id' => ['required', 'exists:suppliers,id'],
            'order_date' => ['required', 'date'],
            'expected_date' => ['nullable', 'date'],
            'tax_amount' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.inventory_item_id' => ['required', 'exists:inventory_items,id'],
            'items.*.quantity' => ['required', 'numeric', 'min:0.001'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0'],
        ]);

        $po = DB::transaction(function () use ($validated) {
            $subtotal = 0;
            foreach ($validated['items'] as $item) {
                $subtotal += (float) $item['quantity'] * (float) $item['unit_price'];
            }
            $tax = (float) ($validated['tax_amount'] ?? 0);
            $seq = (PurchaseOrder::withTrashed()->max('id') ?? 0) + 1;

            $po = PurchaseOrder::create([
                'po_number' => 'PO-' . now()->format('Y') . '-' . str_pad($seq, 3, '0', STR_PAD_LEFT),
                'supplier_id' => $validated['supplier_id'],
                'order_date' => $validated['order_date'],
                'expected_date' => $validated['expected_date'] ?? null,
                'status' => 'ordered',
                'subtotal' => round($subtotal, 2),
                'tax_amount' => round($tax, 2),
                'total_amount' => round($subtotal + $tax, 2),
                'notes' => $validated['notes'] ?? null,
                'created_by' => auth()->id(),
            ]);

            foreach ($validated['items'] as $item) {
                $po->items()->create([
                    'inventory_item_id' => $item['inventory_item_id'],
                    'quantity' => $item['quantity'],
                    'received_quantity' => 0,
                    'unit_price' => $item['unit_price'],
                    'total_price' => round((float) $item['quantity'] * (float) $item['unit_price'], 2),
                ]);
            }

            ActivityLog::record('purchase.created', 'purchases', "Created purchase order {$po->po_number}", $po);

            return $po->load(['supplier:id,name', 'items.inventoryItem:id,name,unit']);
        });

        return response()->json(['message' => 'Purchase order created.', 'purchase_order' => $po], 201);
    }

    public function receivePurchaseOrder(PurchaseOrder $purchaseOrder): JsonResponse
    {
        if ($purchaseOrder->status === 'received') {
            return response()->json(['message' => 'Purchase order has already been received.'], 422);
        }

        DB::transaction(function () use ($purchaseOrder) {
            $purchaseOrder->load('items.inventoryItem');
            foreach ($purchaseOrder->items as $poItem) {
                $remaining = max(0, (float) $poItem->quantity - (float) $poItem->received_quantity);
                if ($remaining > 0 && $poItem->inventoryItem) {
                    $this->inventoryService->adjustStock(
                        $poItem->inventoryItem,
                        'purchase',
                        $remaining,
                        (float) $poItem->unit_price,
                        "Received from {$purchaseOrder->po_number}",
                        PurchaseOrder::class,
                        $purchaseOrder->id
                    );
                    $poItem->update(['received_quantity' => $poItem->quantity]);
                }
            }

            $purchaseOrder->update([
                'status' => 'received',
                'received_date' => now()->toDateString(),
                'received_by' => auth()->id(),
            ]);

            ActivityLog::record('purchase.received', 'purchases', "Received stock for {$purchaseOrder->po_number}", $purchaseOrder);
        });

        return response()->json([
            'message' => 'Purchase order received and inventory updated.',
            'purchase_order' => $purchaseOrder->fresh(['supplier:id,name', 'items.inventoryItem:id,name,unit']),
        ]);
    }
}
