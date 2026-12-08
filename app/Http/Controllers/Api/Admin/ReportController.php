<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\Expense;
use App\Models\InventoryItem;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function summary(Request $request): JsonResponse
    {
        $from = $request->input('from', now()->startOfMonth()->toDateString());
        $to = $request->input('to', now()->toDateString());

        $ordersQuery = Order::whereDate('created_at', '>=', $from)->whereDate('created_at', '<=', $to);

        $totalSales = (float) (clone $ordersQuery)->where('status', '!=', 'cancelled')->sum('grand_total');
        $totalTax = (float) (clone $ordersQuery)->where('status', '!=', 'cancelled')->sum('tax_amount');
        $totalDiscount = (float) (clone $ordersQuery)->where('status', '!=', 'cancelled')->sum('discount_amount');
        $totalOrders = (clone $ordersQuery)->count();
        $cancelledOrders = (clone $ordersQuery)->where('status', 'cancelled')->count();

        $totalExpenses = (float) Expense::whereDate('expense_date', '>=', $from)
            ->whereDate('expense_date', '<=', $to)
            ->sum('amount');

        $paymentsByMethod = Payment::select('payment_method', DB::raw('COUNT(*) as count'), DB::raw('SUM(amount) as total'))
            ->where('status', 'completed')
            ->whereDate('paid_at', '>=', $from)
            ->whereDate('paid_at', '<=', $to)
            ->groupBy('payment_method')
            ->get();

        $expensesByCategory = Expense::with('category:id,name')
            ->select('expense_category_id', DB::raw('SUM(amount) as total'))
            ->whereDate('expense_date', '>=', $from)
            ->whereDate('expense_date', '<=', $to)
            ->groupBy('expense_category_id')
            ->get();

        $staffSummary = Employee::select('department', DB::raw('COUNT(*) as count'), DB::raw('SUM(salary) as payroll'))
            ->where('employment_status', 'active')
            ->groupBy('department')
            ->get();

        $inventoryValuation = (float) InventoryItem::sum(DB::raw('current_stock * unit_cost'));
        $lowStockCount = InventoryItem::whereColumn('current_stock', '<=', 'minimum_stock')->count();

        return response()->json([
            'period' => ['from' => $from, 'to' => $to],
            'sales' => [
                'gross_sales' => $totalSales,
                'tax_collected' => $totalTax,
                'discounts_given' => $totalDiscount,
                'net_sales_excl_tax' => round($totalSales - $totalTax, 2),
                'total_orders' => $totalOrders,
                'cancelled_orders' => $cancelledOrders,
            ],
            'finance' => [
                'total_revenue' => $totalSales,
                'total_expenses' => $totalExpenses,
                'operating_net_margin' => round(($totalSales - $totalTax) - $totalExpenses, 2),
            ],
            'payments_by_method' => $paymentsByMethod,
            'expenses_by_category' => $expensesByCategory,
            'staff_summary' => $staffSummary,
            'inventory' => [
                'total_valuation' => $inventoryValuation,
                'low_stock_count' => $lowStockCount,
                'total_items' => InventoryItem::count(),
            ],
        ]);
    }
}
