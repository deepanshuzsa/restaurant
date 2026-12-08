<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Order;
use App\Models\RestaurantSetting;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function __construct(protected OrderService $orderService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $query = Order::with(['table:id,table_number,name', 'cashier:id,name', 'items.addons', 'payments'])
            ->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }
        if ($request->filled('payment_status')) {
            $query->where('payment_status', $request->string('payment_status'));
        }
        if ($request->filled('order_type')) {
            $query->where('order_type', $request->string('order_type'));
        }
        if ($request->filled('date')) {
            $query->whereDate('created_at', $request->string('date'));
        }
        if ($request->boolean('today_only')) {
            $query->whereDate('created_at', now()->toDateString());
        }
        if ($request->filled('search')) {
            $s = $request->string('search');
            $query->where(fn ($q) => $q
                ->where('order_number', 'like', "%{$s}%")
                ->orWhere('invoice_number', 'like', "%{$s}%")
                ->orWhere('customer_name', 'like', "%{$s}%")
                ->orWhere('customer_phone', 'like', "%{$s}%"));
        }

        return response()->json($query->paginate($request->integer('per_page', 20)));
    }

    public function show(Order $order): JsonResponse
    {
        return response()->json([
            'order' => $order->load(['items.addons', 'table', 'customer', 'cashier:id,name', 'chef:id,name', 'payments.receiver:id,name', 'statusHistory.user:id,name']),
            'restaurant' => RestaurantSetting::current(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'order_type' => ['required', 'in:dine_in,takeaway,delivery'],
            'order_source' => ['nullable', 'in:pos,manager,online,phone'],
            'restaurant_table_id' => ['nullable', 'exists:restaurant_tables,id'],
            'customer_id' => ['nullable', 'exists:customers,id'],
            'customer_name' => ['nullable', 'string', 'max:120'],
            'customer_phone' => ['nullable', 'string', 'max:30'],
            'delivery_address' => ['nullable', 'string'],
            'delivery_notes' => ['nullable', 'string'],
            'discount_type' => ['nullable', 'in:none,percentage,fixed'],
            'discount_value' => ['nullable', 'numeric', 'min:0'],
            'delivery_fee' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string'],
            'priority' => ['nullable', 'in:normal,high,urgent'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.menu_item_id' => ['required', 'exists:menu_items,id'],
            'items.*.menu_item_variation_id' => ['nullable', 'exists:menu_item_variations,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'items.*.notes' => ['nullable', 'string', 'max:255'],
            'items.*.addons' => ['nullable', 'array'],
            'payment' => ['nullable', 'array'],
            'payment.payment_method' => ['required_with:payment', 'in:cash,upi,card,bank_transfer,other'],
            'payment.amount' => ['required_with:payment', 'numeric', 'min:0.01'],
            'payment.transaction_reference' => ['nullable', 'string', 'max:120'],
        ]);

        if (($validated['discount_value'] ?? 0) > 0 && ! $request->user()->hasPermission('pos.discount')) {
            return response()->json(['message' => 'You do not have permission to apply discounts.'], 403);
        }

        $order = $this->orderService->createOrder($validated);

        return response()->json([
            'message' => 'Order created successfully.',
            'order' => $order,
            'restaurant' => RestaurantSetting::current(),
        ], 201);
    }

    public function addPayment(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'payment_method' => ['required', 'in:cash,upi,card,bank_transfer,other'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'transaction_reference' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string'],
        ]);

        $payment = $this->orderService->recordPayment($order, $validated);

        return response()->json([
            'message' => 'Payment recorded successfully.',
            'payment' => $payment,
            'order' => $order->fresh(['payments', 'items.addons', 'table']),
        ], 201);
    }

    public function cancel(Request $request, Order $order): JsonResponse
    {
        $validated = $request->validate([
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        $updated = $this->orderService->transitionStatus($order, 'cancelled', $validated['reason'] ?? 'Cancelled by staff');

        return response()->json([
            'message' => 'Order cancelled.',
            'order' => $updated,
        ]);
    }

    public function customers(Request $request): JsonResponse
    {
        $query = Customer::orderBy('name');
        if ($request->filled('search')) {
            $s = $request->string('search');
            $query->where(fn ($q) => $q->where('name', 'like', "%{$s}%")->orWhere('phone', 'like', "%{$s}%"));
        }

        return response()->json(['customers' => $query->limit(30)->get()]);
    }

    public function storeCustomer(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:30', 'unique:customers,phone'],
            'email' => ['nullable', 'email'],
            'address' => ['nullable', 'string'],
        ]);

        $customer = Customer::create($validated);

        return response()->json(['message' => 'Customer added.', 'customer' => $customer], 201);
    }
}
