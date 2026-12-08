<?php

use App\Http\Controllers\Api\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Api\Admin\ReportController as AdminReportController;
use App\Http\Controllers\Api\Admin\RoleController as AdminRoleController;
use App\Http\Controllers\Api\Admin\SettingsController as AdminSettingsController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\FinanceController;
use App\Http\Controllers\Api\HrController;
use App\Http\Controllers\Api\InventoryController;
use App\Http\Controllers\Api\KitchenController;
use App\Http\Controllers\Api\Manager\ManagerDashboardController;
use App\Http\Controllers\Api\MenuController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PurchaseController;
use App\Http\Controllers\Api\ReservationController;
use App\Http\Controllers\Api\TableController;
use Illuminate\Support\Facades\Route;

// Public Auth Routes (Phase 1 internal staff login)
Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:15,1');
    Route::post('forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:10,1');
    Route::post('reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:10,1');
});

// Protected Phase 1 API Routes
Route::middleware(['auth:sanctum', 'role:super_admin,restaurant_manager,pos_cashier,kitchen_chef'])->group(function () {
    // Auth & Profile
    Route::prefix('auth')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
        Route::put('profile', [AuthController::class, 'updateProfile']);
        Route::put('password', [AuthController::class, 'changePassword']);
        Route::put('theme', [AuthController::class, 'updateTheme']);
    });

    // Shared Settings (read-only for POS/Manager/Kitchen)
    Route::get('settings', [AdminSettingsController::class, 'show']);

    // Shared Notifications
    Route::prefix('notifications')->group(function () {
        Route::get('/', [NotificationController::class, 'index']);
        Route::post('{notification}/read', [NotificationController::class, 'markRead']);
        Route::post('read-all', [NotificationController::class, 'markAllRead']);
    });

    // =========================================================================
    // PANEL 1: SUPER ADMIN
    // =========================================================================
    Route::prefix('admin')->middleware('role:super_admin')->group(function () {
        Route::get('dashboard', [AdminDashboardController::class, 'index']);
        Route::get('audit-logs', [AdminDashboardController::class, 'auditLogs']);
        Route::get('reports', [AdminReportController::class, 'summary']);

        Route::get('users', [AdminUserController::class, 'index']);
        Route::post('users', [AdminUserController::class, 'store']);
        Route::get('users/{user}', [AdminUserController::class, 'show']);
        Route::put('users/{user}', [AdminUserController::class, 'update']);
        Route::post('users/{user}/reset-password', [AdminUserController::class, 'resetPassword']);
        Route::delete('users/{user}', [AdminUserController::class, 'destroy']);

        Route::get('roles', [AdminRoleController::class, 'index']);
        Route::post('roles', [AdminRoleController::class, 'store']);
        Route::put('roles/{role}', [AdminRoleController::class, 'update']);

        Route::put('settings', [AdminSettingsController::class, 'update']);
        Route::post('settings', [AdminSettingsController::class, 'update']);

        Route::get('notifications', [NotificationController::class, 'adminIndex']);
        Route::post('notifications', [NotificationController::class, 'adminStore']);
        Route::delete('notifications/{notification}', [NotificationController::class, 'adminDestroy']);
    });

    // =========================================================================
    // PANEL 2: RESTAURANT MANAGER (and Super Admin)
    // =========================================================================
    Route::prefix('manager')->middleware('role:super_admin,restaurant_manager')->group(function () {
        Route::get('dashboard', [ManagerDashboardController::class, 'index']);
        Route::get('notifications', [NotificationController::class, 'adminIndex']);
        Route::post('notifications', [NotificationController::class, 'adminStore']);
        Route::delete('notifications/{notification}', [NotificationController::class, 'adminDestroy']);
    });

    // Menu (read for all staff, write for Manager/Admin)
    Route::prefix('menu')->group(function () {
        Route::get('categories', [MenuController::class, 'categories']);
        Route::get('items', [MenuController::class, 'items']);

        Route::middleware('permission:menu.manage')->group(function () {
            Route::post('categories', [MenuController::class, 'storeCategory']);
            Route::put('categories/{category}', [MenuController::class, 'updateCategory']);
            Route::delete('categories/{category}', [MenuController::class, 'destroyCategory']);

            Route::post('items', [MenuController::class, 'storeItem']);
            Route::post('items/{item}', [MenuController::class, 'updateItem']);
            Route::put('items/{item}', [MenuController::class, 'updateItem']);
            Route::delete('items/{item}', [MenuController::class, 'destroyItem']);
            Route::post('addons', [MenuController::class, 'storeAddon']);
        });
    });

    // Tables & Reservations
    Route::prefix('tables')->group(function () {
        Route::get('/', [TableController::class, 'index']);
        Route::middleware('permission:tables.manage')->group(function () {
            Route::post('/', [TableController::class, 'store']);
            Route::put('{table}', [TableController::class, 'update']);
            Route::delete('{table}', [TableController::class, 'destroy']);
        });
    });

    Route::prefix('reservations')->group(function () {
        Route::get('/', [ReservationController::class, 'index']);
        Route::middleware('permission:reservations.manage')->group(function () {
            Route::post('/', [ReservationController::class, 'store']);
            Route::put('{reservation}', [ReservationController::class, 'update']);
            Route::delete('{reservation}', [ReservationController::class, 'destroy']);
        });
    });

    // Orders & POS
    Route::prefix('orders')->group(function () {
        Route::get('/', [OrderController::class, 'index']);
        Route::get('customers', [OrderController::class, 'customers']);
        Route::post('customers', [OrderController::class, 'storeCustomer'])->middleware('permission:orders.create');
        Route::get('{order}', [OrderController::class, 'show']);
        Route::post('/', [OrderController::class, 'store'])->middleware('permission:orders.create');
        Route::post('{order}/payments', [OrderController::class, 'addPayment'])->middleware('permission:pos.payment');
        Route::post('{order}/cancel', [OrderController::class, 'cancel'])->middleware('permission:orders.cancel');
    });

    // Kitchen Display System (KDS)
    Route::prefix('kitchen')->middleware('permission:kitchen.access')->group(function () {
        Route::get('orders', [KitchenController::class, 'orders']);
        Route::post('orders/{order}/status', [KitchenController::class, 'updateStatus'])->middleware('permission:kitchen.update');
        Route::post('items/{orderItem}/status', [KitchenController::class, 'updateItemStatus'])->middleware('permission:kitchen.update');
    });

    // Inventory & Recipes
    Route::prefix('inventory')->middleware('permission:inventory.view')->group(function () {
        Route::get('items', [InventoryController::class, 'index']);
        Route::get('transactions', [InventoryController::class, 'transactions']);
        Route::get('recipes', [InventoryController::class, 'recipes']);

        Route::middleware('permission:inventory.manage')->group(function () {
            Route::post('categories', [InventoryController::class, 'storeCategory']);
            Route::post('items', [InventoryController::class, 'storeItem']);
            Route::put('items/{item}', [InventoryController::class, 'updateItem']);
            Route::post('items/{item}/adjust', [InventoryController::class, 'adjustStock']);
        });

        Route::post('recipes', [InventoryController::class, 'saveRecipe'])->middleware('permission:recipes.manage');
    });

    // Suppliers & Purchases
    Route::prefix('purchases')->middleware('permission:suppliers.manage')->group(function () {
        Route::get('suppliers', [PurchaseController::class, 'suppliers']);
        Route::post('suppliers', [PurchaseController::class, 'storeSupplier']);
        Route::put('suppliers/{supplier}', [PurchaseController::class, 'updateSupplier']);
        Route::delete('suppliers/{supplier}', [PurchaseController::class, 'destroySupplier']);

        Route::get('orders', [PurchaseController::class, 'purchaseOrders']);
        Route::post('orders', [PurchaseController::class, 'storePurchaseOrder'])->middleware('permission:purchases.manage');
        Route::post('orders/{purchaseOrder}/receive', [PurchaseController::class, 'receivePurchaseOrder'])->middleware('permission:purchases.manage');
    });

    // Employees & Attendance
    Route::prefix('hr')->middleware('permission:employees.view')->group(function () {
        Route::get('employees', [HrController::class, 'employees']);
        Route::post('employees', [HrController::class, 'storeEmployee'])->middleware('permission:employees.manage');
        Route::put('employees/{employee}', [HrController::class, 'updateEmployee'])->middleware('permission:employees.manage');

        Route::get('attendance', [HrController::class, 'attendance']);
        Route::post('attendance', [HrController::class, 'markAttendance'])->middleware('permission:attendance.manage');
        Route::get('attendance/monthly', [HrController::class, 'monthlyAttendance']);
    });

    // Expenses & Financial Overview
    Route::prefix('finance')->middleware('permission:expenses.view')->group(function () {
        Route::get('overview', [FinanceController::class, 'overview'])->middleware('permission:finance.view');
        Route::get('expenses', [FinanceController::class, 'expenses']);
        Route::post('expenses', [FinanceController::class, 'storeExpense'])->middleware('permission:expenses.manage');
        Route::put('expenses/{expense}', [FinanceController::class, 'updateExpense'])->middleware('permission:expenses.manage');
        Route::delete('expenses/{expense}', [FinanceController::class, 'destroyExpense'])->middleware('permission:expenses.manage');
    });
});
