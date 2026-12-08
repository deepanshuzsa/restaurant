<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\Employee;
use App\Models\Expense;
use App\Models\InventoryItem;
use App\Models\MenuItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $today = now()->toDateString();
        $monthStart = now()->startOfMonth()->toDateString();

        $totalStaff = Employee::where('employment_status', 'active')->count();
        $totalCustomers = Customer::count();
        $todayOrders = Order::whereDate('created_at', $today)->count();
        $todayRevenue = (float) Order::whereDate('created_at', $today)
            ->where('status', '!=', 'cancelled')
            ->sum('grand_total');
        $monthlyRevenue = (float) Order::whereDate('created_at', '>=', $monthStart)
            ->where('status', '!=', 'cancelled')
            ->sum('grand_total');
        $totalMenuItems = MenuItem::where('is_available', true)->count();
        $pendingOrders = Order::whereIn('status', ['pending', 'accepted', 'preparing'])->count();
        $completedOrders = Order::where('status', 'completed')->count();
        $lowStockItems = InventoryItem::whereColumn('current_stock', '<=', 'minimum_stock')->get();
        $monthlyExpenses = (float) Expense::whereDate('expense_date', '>=', $monthStart)->sum('amount');

        // 7-day sales & expenses chart
        $salesChart = [];
        for ($i = 6; $i >= 0; $i--) {
            $d = now()->subDays($i)->toDateString();
            $salesChart[] = [
                'date' => $d,
                'label' => now()->subDays($i)->format('M d'),
                'revenue' => (float) Order::whereDate('created_at', $d)->where('status', '!=', 'cancelled')->sum('grand_total'),
                'orders' => Order::whereDate('created_at', $d)->count(),
                'expenses' => (float) Expense::whereDate('expense_date', $d)->sum('amount'),
            ];
        }

        $topSelling = OrderItem::select('item_name', DB::raw('SUM(quantity) as total_qty'), DB::raw('SUM(line_total) as total_sales'))
            ->whereHas('order', fn ($q) => $q->where('status', '!=', 'cancelled'))
            ->groupBy('item_name')
            ->orderByDesc('total_qty')
            ->limit(6)
            ->get();

        $orderStats = Order::select('status', DB::raw('COUNT(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status');

        $recentOrders = Order::with(['table:id,table_number', 'cashier:id,name'])
            ->latest()
            ->limit(8)
            ->get();

        $recentTransactions = Payment::with(['order:id,order_number,customer_name', 'receiver:id,name'])
            ->latest('paid_at')
            ->limit(8)
            ->get();

        return response()->json([
            'kpis' => [
                'total_staff' => $totalStaff,
                'total_customers' => $totalCustomers,
                'today_orders' => $todayOrders,
                'today_revenue' => $todayRevenue,
                'monthly_revenue' => $monthlyRevenue,
                'total_menu_items' => $totalMenuItems,
                'pending_orders' => $pendingOrders,
                'completed_orders' => $completedOrders,
                'inventory_alerts' => $lowStockItems->count(),
                'monthly_expenses' => $monthlyExpenses,
            ],
            'low_stock_items' => $lowStockItems,
            'sales_chart' => $salesChart,
            'top_selling' => $topSelling,
            'order_stats' => $orderStats,
            'recent_orders' => $recentOrders,
            'recent_transactions' => $recentTransactions,
        ]);
    }

    public function auditLogs(Request $request): JsonResponse
    {
        $query = ActivityLog::with('user:id,name,email')->latest('created_at');

        if ($request->filled('module')) {
            $query->where('module', $request->string('module'));
        }
        if ($request->filled('search')) {
            $s = $request->string('search');
            $query->where(fn ($q) => $q->where('description', 'like', "%{$s}%")->orWhere('action', 'like', "%{$s}%"));
        }

        return response()->json($query->paginate(25));
    }
}
