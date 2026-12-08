<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\Order;
use App\Models\Payment;
use App\Models\Refund;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class FinanceController extends Controller
{
    public function expenses(Request $request): JsonResponse
    {
        $query = Expense::with(['category:id,name', 'creator:id,name'])->latest('expense_date');
        if ($request->filled('category_id')) {
            $query->where('expense_category_id', $request->integer('category_id'));
        }
        if ($request->filled('from')) {
            $query->whereDate('expense_date', '>=', $request->string('from'));
        }
        if ($request->filled('to')) {
            $query->whereDate('expense_date', '<=', $request->string('to'));
        }

        return response()->json([
            'expenses' => $query->get(),
            'categories' => ExpenseCategory::where('is_active', true)->get(),
        ]);
    }

    public function storeExpense(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'expense_category_id' => ['required', 'exists:expense_categories,id'],
            'title' => ['required', 'string', 'max:160'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'expense_date' => ['required', 'date'],
            'payment_method' => ['required', 'in:cash,upi,card,bank_transfer,other'],
            'reference_number' => ['nullable', 'string', 'max:80'],
            'description' => ['nullable', 'string'],
        ]);

        $validated['created_by'] = auth()->id();
        $expense = Expense::create($validated);
        ActivityLog::record('expense.created', 'expenses', "Recorded expense {$expense->title} ({$expense->amount})", $expense);

        return response()->json(['message' => 'Expense recorded.', 'expense' => $expense->load('category:id,name')], 201);
    }

    public function updateExpense(Request $request, Expense $expense): JsonResponse
    {
        $validated = $request->validate([
            'expense_category_id' => ['required', 'exists:expense_categories,id'],
            'title' => ['required', 'string', 'max:160'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'expense_date' => ['required', 'date'],
            'payment_method' => ['required', 'in:cash,upi,card,bank_transfer,other'],
            'reference_number' => ['nullable', 'string', 'max:80'],
            'description' => ['nullable', 'string'],
        ]);

        $expense->update($validated);

        return response()->json(['message' => 'Expense updated.', 'expense' => $expense->load('category:id,name')]);
    }

    public function destroyExpense(Expense $expense): JsonResponse
    {
        $expense->delete();
        ActivityLog::record('expense.deleted', 'expenses', "Deleted expense {$expense->title}", $expense);

        return response()->json(['message' => 'Expense deleted.']);
    }

    public function overview(Request $request): JsonResponse
    {
        $today = now()->toDateString();
        $monthStart = now()->startOfMonth()->toDateString();

        $dailySales = (float) Order::whereDate('created_at', $today)->where('status', '!=', 'cancelled')->sum('grand_total');
        $monthlySales = (float) Order::whereDate('created_at', '>=', $monthStart)->where('status', '!=', 'cancelled')->sum('grand_total');
        $monthlyTax = (float) Order::whereDate('created_at', '>=', $monthStart)->where('status', '!=', 'cancelled')->sum('tax_amount');
        $monthlyExpenses = (float) Expense::whereDate('expense_date', '>=', $monthStart)->sum('amount');
        $monthlyRefunds = (float) Refund::whereDate('refunded_at', '>=', $monthStart)->sum('amount');

        // Revenue vs Profit rule: Net Sales = Monthly Sales - Tax - Refunds; Operating Profit = Net Sales - Expenses
        $netSales = round($monthlySales - $monthlyTax - $monthlyRefunds, 2);
        $operatingProfit = round($netSales - $monthlyExpenses, 2);

        $paymentSummary = Payment::select('payment_method', DB::raw('COUNT(*) as count'), DB::raw('SUM(amount) as total'))
            ->where('status', 'completed')
            ->whereDate('paid_at', '>=', $monthStart)
            ->groupBy('payment_method')
            ->get();

        $refunds = Refund::with(['order:id,order_number', 'processor:id,name'])->latest('refunded_at')->limit(15)->get();

        return response()->json([
            'daily_sales' => $dailySales,
            'monthly_sales' => $monthlySales,
            'monthly_tax' => $monthlyTax,
            'monthly_expenses' => $monthlyExpenses,
            'monthly_refunds' => $monthlyRefunds,
            'net_sales' => $netSales,
            'operating_profit' => $operatingProfit,
            'payment_summary' => $paymentSummary,
            'refunds' => $refunds,
        ]);
    }
}
