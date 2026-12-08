<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class KitchenController extends Controller
{
    public function __construct(protected OrderService $orderService)
    {
    }

    public function orders(Request $request): JsonResponse
    {
        $query = Order::with(['table:id,table_number,name', 'items.addons', 'chef:id,name'])
            ->orderByRaw("CASE priority WHEN 'urgent' THEN 1 WHEN 'high' THEN 2 ELSE 3 END")
            ->orderBy('created_at');

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        } else {
            $query->whereDate('created_at', '>=', now()->subDays(1)->toDateString());
        }

        $orders = $query->get();

        $counts = [
            'pending' => $orders->where('status', 'pending')->count(),
            'accepted' => $orders->where('status', 'accepted')->count(),
            'preparing' => $orders->where('status', 'preparing')->count(),
            'ready' => $orders->where('status', 'ready')->count(),
            'completed' => $orders->where('status', 'completed')->count(),
            'cancelled' => $orders->where('status', 'cancelled')->count(),
        ];

        return response()->json([
            'orders' => $orders->values(),
            'counts' => $counts,
            'server_time' => now()->toIso8601String(),
        ]);
    }

    public function updateStatus(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:accepted,preparing,ready,completed,cancelled'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $updated = $this->orderService->transitionStatus($order, $validated['status'], $validated['notes'] ?? null);

        return response()->json([
            'message' => "Order {$order->order_number} moved to {$validated['status']}.",
            'order' => $updated,
        ]);
    }

    public function updateItemStatus(Request $request, OrderItem $orderItem): JsonResponse
    {
        $validated = $request->validate([
            'kitchen_status' => ['required', 'in:pending,preparing,ready,cancelled'],
        ]);

        $orderItem->update(['kitchen_status' => $validated['kitchen_status']]);

        return response()->json([
            'message' => 'Item status updated.',
            'item' => $orderItem,
        ]);
    }
}
