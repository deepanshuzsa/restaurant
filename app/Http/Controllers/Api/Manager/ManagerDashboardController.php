<?php

namespace App\Http\Controllers\Api\Manager;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\Expense;
use App\Models\InventoryItem;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Reservation;
use App\Models\RestaurantTable;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class ManagerDashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $today = now()->toDateString();
        $monthStart = now()->startOfMonth()->toDateString();

        $todaySales = (float) Order::whereDate('created_at', $today)->where('status', '!=', 'cancelled')->sum('grand_total');
        $todayOrders = Order::whereDate('created_at', $today)->count();
        $pendingOrders = Order::whereIn('status', ['pending', 'accepted', 'preparing'])->count();
        $completedOrders = Order::where('status', 'completed')->count();
        $cancelledOrders = Order::where('status', 'cancelled')->count();

        $activeReservations = Reservation::whereDate('reservation_date', '>=', $today)
            ->whereIn('status', ['pending', 'confirmed', 'seated'])
            ->count();

        $availableTables = RestaurantTable::where('status', 'available')->where('is_active', true)->count();
        $occupiedTables = RestaurantTable::where('status', 'occupied')->where('is_active', true)->count();
        $totalStaff = Employee::where('employment_status', 'active')->count();
        $lowStockItems = InventoryItem::whereColumn('current_stock', '<=', 'minimum_stock')->get();

        $monthlyRevenue = (float) Order::whereDate('created_at', '>=', $monthStart)->where('status', '!=', 'cancelled')->sum('grand_total');
        $monthlyExpenses = (float) Expense::whereDate('expense_date', '>=', $monthStart)->sum('amount');

        $recentOrders = Order::with(['table:id,table_number', 'items:id,order_id,item_name,quantity'])
            ->latest()
            ->limit(8)
            ->get();

        $topSelling = OrderItem::select('item_name', DB::raw('SUM(quantity) as total_qty'), DB::raw('SUM(line_total) as total_sales'))
            ->whereHas('order', fn ($q) => $q->where('status', '!=', 'cancelled'))
            ->groupBy('item_name')
            ->orderByDesc('total_qty')
            ->limit(5)
            ->get();

        $trends = [];
        for ($i = 6; $i >= 0; $i--) {
            $d = now()->subDays($i)->toDateString();
            $trends[] = [
                'label' => now()->subDays($i)->format('M d'),
                'sales' => (float) Order::whereDate('created_at', $d)->where('status', '!=', 'cancelled')->sum('grand_total'),
                'orders' => Order::whereDate('created_at', $d)->count(),
            ];
        }

        return response()->json([
            'kpis' => [
                'today_sales' => $todaySales,
                'today_orders' => $todayOrders,
                'pending_orders' => $pendingOrders,
                'completed_orders' => $completedOrders,
                'cancelled_orders' => $cancelledOrders,
                'active_reservations' => $activeReservations,
                'available_tables' => $availableTables,
                'occupied_tables' => $occupiedTables,
                'total_staff' => $totalStaff,
                'low_stock_alerts' => $lowStockItems->count(),
                'monthly_revenue' => $monthlyRevenue,
                'monthly_expenses' => $monthlyExpenses,
            ],
            'low_stock_items' => $lowStockItems,
            'recent_orders' => $recentOrders,
            'top_selling' => $topSelling,
            'trends' => $trends,
        ]);
    }
}
