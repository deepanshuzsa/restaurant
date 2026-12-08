<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\MenuAddon;
use App\Models\MenuItem;
use App\Models\MenuItemVariation;
use App\Models\Notification;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderItemAddon;
use App\Models\OrderStatusHistory;
use App\Models\Payment;
use App\Models\RestaurantSetting;
use App\Models\RestaurantTable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderService
{
    public const ALLOWED_TRANSITIONS = [
        'pending' => ['accepted', 'preparing', 'cancelled'],
        'accepted' => ['preparing', 'ready', 'cancelled'],
        'preparing' => ['ready', 'cancelled'],
        'ready' => ['completed', 'cancelled'],
        'completed' => [],
        'cancelled' => [],
    ];

    public function __construct(protected InventoryService $inventoryService)
    {
    }

    public function createOrder(array $data): Order
    {
        return DB::transaction(function () use ($data) {
            $settings = RestaurantSetting::current();

            $customer = null;
            if (! empty($data['customer_id'])) {
                $customer = Customer::find($data['customer_id']);
            } elseif (! empty($data['customer_phone']) && ! empty($data['customer_name'])) {
                $customer = Customer::firstOrCreate(
                    ['phone' => $data['customer_phone']],
                    ['name' => $data['customer_name']]
                );
            }

            if (($data['order_type'] ?? 'dine_in') === 'dine_in' && ! empty($data['restaurant_table_id'])) {
                $table = RestaurantTable::findOrFail($data['restaurant_table_id']);
                $table->update(['status' => 'occupied']);
            }

            $subtotal = 0;
            $preparedItems = [];

            foreach ($data['items'] as $line) {
                $menuItem = MenuItem::findOrFail($line['menu_item_id']);
                if (! $menuItem->is_available) {
                    throw ValidationException::withMessages([
                        'items' => ["{$menuItem->name} is currently unavailable."],
                    ]);
                }

                $unitPrice = (float) $menuItem->price;
                $variationName = null;
                $variationId = $line['menu_item_variation_id'] ?? null;

                if ($variationId) {
                    $variation = MenuItemVariation::where('menu_item_id', $menuItem->id)->findOrFail($variationId);
                    $unitPrice = (float) $variation->price;
                    $variationName = $variation->name;
                }

                $qty = max(1, (int) ($line['quantity'] ?? 1));
                $addonsTotal = 0;
                $preparedAddons = [];

                if (! empty($line['addons'])) {
                    foreach ($line['addons'] as $addonInput) {
                        $addon = MenuAddon::findOrFail($addonInput['menu_addon_id'] ?? $addonInput);
                        $addonQty = max(1, (int) ($addonInput['quantity'] ?? 1));
                        $addonsTotal += (float) $addon->price * $addonQty;
                        $preparedAddons[] = [
                            'menu_addon_id' => $addon->id,
                            'addon_name' => $addon->name,
                            'price' => $addon->price,
                            'quantity' => $addonQty,
                        ];
                    }
                }

                $lineTotal = round(($unitPrice + $addonsTotal) * $qty, 2);
                $subtotal += $lineTotal;

                $preparedItems[] = [
                    'menu_item_id' => $menuItem->id,
                    'menu_item_variation_id' => $variationId,
                    'item_name' => $menuItem->name,
                    'variation_name' => $variationName,
                    'unit_price' => $unitPrice,
                    'quantity' => $qty,
                    'addons_total' => round($addonsTotal, 2),
                    'line_total' => $lineTotal,
                    'notes' => $line['notes'] ?? null,
                    'addons' => $preparedAddons,
                ];
            }

            $discountType = $data['discount_type'] ?? 'none';
            $discountValue = (float) ($data['discount_value'] ?? 0);
            $discountAmount = 0;
            if ($discountType === 'percentage') {
                $discountAmount = round($subtotal * min(100, max(0, $discountValue)) / 100, 2);
            } elseif ($discountType === 'fixed') {
                $discountAmount = round(min($subtotal, max(0, $discountValue)), 2);
            }

            $taxableAmount = max(0, $subtotal - $discountAmount);
            $taxRate = $settings->tax_enabled ? (float) $settings->tax_rate : 0.0;
            $taxAmount = round($taxableAmount * $taxRate / 100, 2);
            $serviceCharge = round($taxableAmount * (float) $settings->service_charge_rate / 100, 2);
            $deliveryFee = ($data['order_type'] ?? 'dine_in') === 'delivery' ? (float) ($data['delivery_fee'] ?? 0) : 0;
            $grandTotal = round($taxableAmount + $taxAmount + $serviceCharge + $deliveryFee, 2);

            $nextSeq = (Order::withTrashed()->max('id') ?? 0) + 1001;
            $orderNumber = ($settings->order_prefix ?? 'ORD-') . $nextSeq;
            $invoiceNumber = ($settings->invoice_prefix ?? 'INV-') . $nextSeq;

            $order = Order::create([
                'order_number' => $orderNumber,
                'invoice_number' => $invoiceNumber,
                'order_type' => $data['order_type'] ?? 'dine_in',
                'order_source' => $data['order_source'] ?? 'pos',
                'restaurant_table_id' => $data['restaurant_table_id'] ?? null,
                'customer_id' => $customer?->id,
                'customer_name' => $data['customer_name'] ?? $customer?->name ?? 'Walk-in Guest',
                'customer_phone' => $data['customer_phone'] ?? $customer?->phone,
                'delivery_address' => $data['delivery_address'] ?? null,
                'delivery_notes' => $data['delivery_notes'] ?? null,
                'cashier_id' => auth()->id(),
                'status' => 'pending',
                'payment_status' => 'unpaid',
                'subtotal' => round($subtotal, 2),
                'discount_type' => $discountType,
                'discount_value' => $discountValue,
                'discount_amount' => $discountAmount,
                'tax_rate' => $taxRate,
                'tax_amount' => $taxAmount,
                'service_charge' => $serviceCharge,
                'delivery_fee' => $deliveryFee,
                'grand_total' => $grandTotal,
                'paid_amount' => 0,
                'notes' => $data['notes'] ?? null,
                'priority' => $data['priority'] ?? 'normal',
            ]);

            foreach ($preparedItems as $pi) {
                $addons = $pi['addons'];
                unset($pi['addons']);
                $pi['order_id'] = $order->id;
                $orderItem = OrderItem::create($pi);

                foreach ($addons as $ad) {
                    $ad['order_item_id'] = $orderItem->id;
                    OrderItemAddon::create($ad);
                }
            }

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'from_status' => null,
                'to_status' => 'pending',
                'changed_by' => auth()->id(),
                'notes' => 'Order created via ' . strtoupper($order->order_source),
                'created_at' => now(),
            ]);

            if (! empty($data['payment'])) {
                $this->recordPayment($order, $data['payment']);
            }

            if ($settings->system_preferences['auto_deduct_inventory'] ?? true) {
                $this->inventoryService->deductForOrder($order);
            }

            Notification::create([
                'role_slug' => 'kitchen_chef',
                'type' => 'new_order',
                'title' => "New Order {$order->order_number}",
                'message' => strtoupper(str_replace('_', ' ', $order->order_type)) . " order with " . count($preparedItems) . " item(s).",
                'data' => ['order_id' => $order->id],
            ]);

            ActivityLog::record('order.created', 'orders', "Created order {$order->order_number}", $order);

            return $order->load(['items.addons', 'table', 'customer', 'payments', 'statusHistory']);
        });
    }

    public function transitionStatus(Order $order, string $newStatus, ?string $notes = null): Order
    {
        $allowed = self::ALLOWED_TRANSITIONS[$order->status] ?? [];
        if (! in_array($newStatus, $allowed, true)) {
            throw ValidationException::withMessages([
                'status' => ["Transition from '{$order->status}' to '{$newStatus}' is not allowed."],
            ]);
        }

        return DB::transaction(function () use ($order, $newStatus, $notes) {
            $oldStatus = $order->status;
            $updates = ['status' => $newStatus];

            if ($newStatus === 'accepted') {
                $updates['accepted_at'] = now();
                $updates['chef_id'] = $order->chef_id ?? auth()->id();
            } elseif ($newStatus === 'preparing') {
                $updates['preparing_at'] = now();
                $updates['chef_id'] = $order->chef_id ?? auth()->id();
                $order->items()->where('kitchen_status', 'pending')->update(['kitchen_status' => 'preparing']);
            } elseif ($newStatus === 'ready') {
                $updates['ready_at'] = now();
                $order->items()->whereIn('kitchen_status', ['pending', 'preparing'])->update(['kitchen_status' => 'ready']);
            } elseif ($newStatus === 'completed') {
                $updates['completed_at'] = now();
                if ($order->restaurant_table_id) {
                    RestaurantTable::where('id', $order->restaurant_table_id)->update(['status' => 'available']);
                }
            } elseif ($newStatus === 'cancelled') {
                $updates['cancelled_at'] = now();
                $updates['cancellation_reason'] = $notes;
                $order->items()->update(['kitchen_status' => 'cancelled']);
                if ($order->restaurant_table_id) {
                    RestaurantTable::where('id', $order->restaurant_table_id)->update(['status' => 'available']);
                }
            }

            $order->update($updates);

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'from_status' => $oldStatus,
                'to_status' => $newStatus,
                'changed_by' => auth()->id(),
                'notes' => $notes,
                'created_at' => now(),
            ]);

            if ($newStatus === 'ready') {
                Notification::create([
                    'role_slug' => 'pos_cashier',
                    'type' => 'order_ready',
                    'title' => "Order {$order->order_number} Ready",
                    'message' => "Kitchen marked {$order->order_number} ready to serve.",
                    'data' => ['order_id' => $order->id],
                ]);
            }

            ActivityLog::record('order.status_updated', 'orders', "Order {$order->order_number}: {$oldStatus} -> {$newStatus}", $order);

            return $order->fresh(['items.addons', 'table', 'customer', 'payments', 'statusHistory']);
        });
    }

    public function recordPayment(Order $order, array $paymentData): Payment
    {
        return DB::transaction(function () use ($order, $paymentData) {
            $amount = round((float) $paymentData['amount'], 2);
            $seq = (Payment::max('id') ?? 0) + 1001;

            $payment = Payment::create([
                'order_id' => $order->id,
                'payment_number' => 'PAY-' . $seq,
                'payment_method' => $paymentData['payment_method'] ?? 'cash',
                'amount' => $amount,
                'status' => 'completed',
                'transaction_reference' => $paymentData['transaction_reference'] ?? null,
                'received_by' => auth()->id(),
                'notes' => $paymentData['notes'] ?? null,
                'paid_at' => now(),
            ]);

            $totalPaid = (float) $order->payments()->where('status', 'completed')->sum('amount');
            $paymentStatus = 'unpaid';
            if ($totalPaid >= (float) $order->grand_total) {
                $paymentStatus = 'paid';
            } elseif ($totalPaid > 0) {
                $paymentStatus = 'partial';
            }

            $order->update([
                'paid_amount' => $totalPaid,
                'payment_status' => $paymentStatus,
            ]);

            if ($paymentStatus === 'paid' && $order->status === 'completed' && $order->restaurant_table_id) {
                RestaurantTable::where('id', $order->restaurant_table_id)->update(['status' => 'available']);
            }

            ActivityLog::record('payment.recorded', 'payments', "Recorded {$payment->payment_method} payment of {$amount} for {$order->order_number}", $payment);

            return $payment;
        });
    }
}
