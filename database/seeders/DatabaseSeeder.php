<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\Attendance;
use App\Models\Customer;
use App\Models\Employee;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use App\Models\FoodCategory;
use App\Models\InventoryCategory;
use App\Models\InventoryItem;
use App\Models\InventoryTransaction;
use App\Models\MenuAddon;
use App\Models\MenuItem;
use App\Models\MenuItemVariation;
use App\Models\Notification;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderItemAddon;
use App\Models\OrderStatusHistory;
use App\Models\Payment;
use App\Models\Permission;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Recipe;
use App\Models\RecipeIngredient;
use App\Models\Reservation;
use App\Models\RestaurantSetting;
use App\Models\RestaurantTable;
use App\Models\Role;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Roles (6 system roles: 4 active in Phase 1, 2 reserved for Phase 2)
        $rolesData = [
            ['name' => 'Super Admin', 'slug' => 'super_admin', 'description' => 'Full ERP system control, settings, RBAC, and audit logs', 'is_system' => true],
            ['name' => 'Restaurant Manager', 'slug' => 'restaurant_manager', 'description' => 'Day-to-day restaurant operations, menu, inventory, staff, and finance', 'is_system' => true],
            ['name' => 'POS / Cashier', 'slug' => 'pos_cashier', 'description' => 'Point of Sale billing, order creation, payments, and receipts', 'is_system' => true],
            ['name' => 'Kitchen / Chef', 'slug' => 'kitchen_chef', 'description' => 'Kitchen Display System (KDS) and food preparation workflow', 'is_system' => true],
            ['name' => 'Customer', 'slug' => 'customer', 'description' => 'Reserved for Phase 2 Customer Portal', 'is_system' => true],
            ['name' => 'Delivery Partner', 'slug' => 'delivery_partner', 'description' => 'Reserved for Phase 2 Delivery Partner PWA', 'is_system' => true],
        ];

        $roles = [];
        foreach ($rolesData as $r) {
            $roles[$r['slug']] = Role::firstOrCreate(['slug' => $r['slug']], $r);
        }

        // 2. Permissions
        $permissionsList = [
            ['users.view', 'View Users', 'users'],
            ['users.manage', 'Manage Users', 'users'],
            ['roles.view', 'View Roles', 'roles'],
            ['roles.manage', 'Manage Roles & Permissions', 'roles'],
            ['settings.view', 'View Settings', 'settings'],
            ['settings.manage', 'Manage Restaurant & System Settings', 'settings'],
            ['audit.view', 'View Audit Logs', 'audit'],
            ['reports.view', 'View Reports & Analytics', 'reports'],
            ['menu.view', 'View Menu', 'menu'],
            ['menu.manage', 'Manage Menu & Categories', 'menu'],
            ['tables.view', 'View Tables', 'tables'],
            ['tables.manage', 'Manage Tables', 'tables'],
            ['reservations.view', 'View Reservations', 'reservations'],
            ['reservations.manage', 'Manage Reservations', 'reservations'],
            ['orders.view', 'View Orders', 'orders'],
            ['orders.create', 'Create Orders', 'orders'],
            ['orders.cancel', 'Cancel Orders', 'orders'],
            ['pos.access', 'Access POS Terminal', 'pos'],
            ['pos.discount', 'Apply POS Discounts', 'pos'],
            ['pos.payment', 'Process Payments', 'pos'],
            ['kitchen.access', 'Access Kitchen Display', 'kitchen'],
            ['kitchen.update', 'Update Kitchen Order Status', 'kitchen'],
            ['inventory.view', 'View Inventory', 'inventory'],
            ['inventory.manage', 'Manage Inventory & Stock', 'inventory'],
            ['recipes.manage', 'Manage Recipes', 'recipes'],
            ['suppliers.manage', 'Manage Suppliers', 'suppliers'],
            ['purchases.manage', 'Manage Purchase Orders', 'purchases'],
            ['employees.view', 'View Employees', 'employees'],
            ['employees.manage', 'Manage Employees & Salary', 'employees'],
            ['attendance.manage', 'Manage Attendance', 'attendance'],
            ['expenses.view', 'View Expenses', 'expenses'],
            ['expenses.manage', 'Manage Expenses', 'expenses'],
            ['finance.view', 'View Financial Reports', 'finance'],
        ];

        $permissionModels = [];
        foreach ($permissionsList as [$slug, $name, $module]) {
            $permissionModels[$slug] = Permission::firstOrCreate(
                ['slug' => $slug],
                ['name' => $name, 'module' => $module]
            );
        }

        // Assign permissions to roles
        $roles['super_admin']->permissions()->sync(collect($permissionModels)->pluck('id'));

        $managerPerms = [
            'reports.view', 'menu.view', 'menu.manage', 'tables.view', 'tables.manage',
            'reservations.view', 'reservations.manage', 'orders.view', 'orders.create', 'orders.cancel',
            'inventory.view', 'inventory.manage', 'recipes.manage', 'suppliers.manage', 'purchases.manage',
            'employees.view', 'employees.manage', 'attendance.manage', 'expenses.view', 'expenses.manage', 'finance.view',
        ];
        $roles['restaurant_manager']->permissions()->sync(
            collect($managerPerms)->map(fn ($s) => $permissionModels[$s]->id)
        );

        $cashierPerms = [
            'menu.view', 'tables.view', 'reservations.view', 'orders.view', 'orders.create',
            'pos.access', 'pos.discount', 'pos.payment',
        ];
        $roles['pos_cashier']->permissions()->sync(
            collect($cashierPerms)->map(fn ($s) => $permissionModels[$s]->id)
        );

        $chefPerms = ['menu.view', 'orders.view', 'kitchen.access', 'kitchen.update'];
        $roles['kitchen_chef']->permissions()->sync(
            collect($chefPerms)->map(fn ($s) => $permissionModels[$s]->id)
        );

        // 3. Users for Phase 1
        $admin = User::firstOrCreate(
            ['email' => 'admin@aureliaerp.com'],
            [
                'name' => 'Vikramaditya Rao',
                'password' => Hash::make('Password@123'),
                'phone' => '+91 98765 00001',
                'status' => 'active',
                'theme_preference' => 'dark',
            ]
        );
        $admin->roles()->sync([$roles['super_admin']->id]);

        $manager = User::firstOrCreate(
            ['email' => 'manager@aureliaerp.com'],
            [
                'name' => 'Ananya Sharma',
                'password' => Hash::make('Password@123'),
                'phone' => '+91 98765 00002',
                'status' => 'active',
                'theme_preference' => 'light',
            ]
        );
        $manager->roles()->sync([$roles['restaurant_manager']->id]);

        $cashier = User::firstOrCreate(
            ['email' => 'cashier@aureliaerp.com'],
            [
                'name' => 'Rohan Verma',
                'password' => Hash::make('Password@123'),
                'phone' => '+91 98765 00003',
                'status' => 'active',
                'theme_preference' => 'light',
            ]
        );
        $cashier->roles()->sync([$roles['pos_cashier']->id]);

        $chef = User::firstOrCreate(
            ['email' => 'chef@aureliaerp.com'],
            [
                'name' => 'Chef Kabir Malhotra',
                'password' => Hash::make('Password@123'),
                'phone' => '+91 98765 00004',
                'status' => 'active',
                'theme_preference' => 'dark',
            ]
        );
        $chef->roles()->sync([$roles['kitchen_chef']->id]);

        // 4. Restaurant Settings
        RestaurantSetting::firstOrCreate([], [
            'restaurant_name' => 'Aurelia Bistro & Kitchen',
            'tagline' => 'Artisanal Dining & Wood-Fired Craft',
            'email' => 'hello@aureliabistro.com',
            'phone' => '+91 22 4890 2200',
            'address' => '42 Heritage Courtyard, Bandra West',
            'city' => 'Mumbai',
            'state' => 'Maharashtra',
            'postal_code' => '400050',
            'country' => 'India',
            'opening_hours' => [
                'monday' => '11:00 - 23:00',
                'tuesday' => '11:00 - 23:00',
                'wednesday' => '11:00 - 23:00',
                'thursday' => '11:00 - 23:30',
                'friday' => '11:00 - 00:00',
                'saturday' => '10:30 - 00:00',
                'sunday' => '10:30 - 23:30',
            ],
            'currency_code' => 'INR',
            'currency_symbol' => '₹',
            'tax_name' => 'GST',
            'tax_rate' => 5.00,
            'tax_enabled' => true,
            'service_charge_rate' => 0.00,
            'invoice_prefix' => 'INV-',
            'order_prefix' => 'ORD-',
            'invoice_footer' => 'Thank you for dining at Aurelia Bistro & Kitchen. Visit again!',
            'system_preferences' => [
                'kds_refresh_interval' => 10,
                'auto_deduct_inventory' => true,
                'low_stock_notifications' => true,
                'default_theme' => 'light',
            ],
        ]);

        // 5. Food Categories & Menu Items
        $categories = [
            ['name' => 'Appetizers', 'description' => 'Small plates & artisanal starters', 'sort_order' => 1],
            ['name' => 'Wood-Fired Pizzas', 'description' => 'Sourdough crust baked at 450°C', 'sort_order' => 2],
            ['name' => 'Signature Mains', 'description' => 'Chef curated main courses', 'sort_order' => 3],
            ['name' => 'Artisanal Pasta', 'description' => 'Fresh hand-rolled pasta', 'sort_order' => 4],
            ['name' => 'Desserts', 'description' => 'House-made patisserie & sweets', 'sort_order' => 5],
            ['name' => 'Craft Beverages', 'description' => 'Mocktails, cold brews & infusions', 'sort_order' => 6],
        ];

        $catMap = [];
        foreach ($categories as $c) {
            $catMap[$c['name']] = FoodCategory::firstOrCreate(
                ['slug' => Str::slug($c['name'])],
                array_merge($c, ['slug' => Str::slug($c['name']), 'is_active' => true])
            );
        }

        $addonsData = [
            ['name' => 'Extra Mozzarella', 'price' => 80.00],
            ['name' => 'Truffle Oil Drizzle', 'price' => 120.00],
            ['name' => 'Roasted Garlic Dip', 'price' => 50.00],
            ['name' => 'Grilled Chicken Strip', 'price' => 150.00],
            ['name' => 'Jalapeno & Olives', 'price' => 60.00],
        ];
        $addons = [];
        foreach ($addonsData as $ad) {
            $addons[] = MenuAddon::firstOrCreate(['name' => $ad['name']], $ad);
        }

        $menuData = [
            ['Appetizers', 'Truffle Mushroom Bruschetta', 340, 110, 'veg', true, 12, [['Regular (4 pcs)', 340], ['Large (8 pcs)', 590]]],
            ['Appetizers', 'Smoked Chicken Croquettes', 420, 145, 'non_veg', true, 14, []],
            ['Appetizers', 'Crispy Lotus Stem Honey Chili', 360, 115, 'vegan', false, 12, []],
            ['Wood-Fired Pizzas', 'Margherita Classica', 490, 150, 'veg', true, 18, [['10 inch', 490], ['12 inch', 680]]],
            ['Wood-Fired Pizzas', 'Diavola Pepperoni', 640, 220, 'non_veg', true, 18, [['10 inch', 640], ['12 inch', 860]]],
            ['Wood-Fired Pizzas', 'Wild Mushroom & Burrata', 690, 240, 'veg', false, 20, [['10 inch', 690], ['12 inch', 920]]],
            ['Signature Mains', 'Herb Crusted Salmon', 890, 360, 'non_veg', true, 22, []],
            ['Signature Mains', 'Paneer Tikka Masala Bowl', 520, 170, 'veg', true, 18, []],
            ['Signature Mains', 'Slow-Braised Lamb Shank', 980, 410, 'non_veg', false, 25, []],
            ['Artisanal Pasta', 'Truffle Tagliatelle Alfredo', 560, 180, 'veg', true, 16, []],
            ['Artisanal Pasta', 'Spaghetti Aglio e Olio Prawns', 680, 245, 'non_veg', false, 16, []],
            ['Desserts', 'Classic Tiramisu', 380, 110, 'egg', true, 8, []],
            ['Desserts', 'Belgian Dark Chocolate Fondant', 410, 125, 'veg', true, 12, []],
            ['Craft Beverages', 'Yuzu Rosemary Sparkler', 240, 55, 'vegan', true, 5, []],
            ['Craft Beverages', 'Single-Origin Cold Brew', 220, 50, 'vegan', true, 5, []],
        ];

        $menuItems = [];
        foreach ($menuData as $idx => [$catName, $name, $price, $cost, $diet, $featured, $prep, $vars]) {
            $item = MenuItem::firstOrCreate(
                ['slug' => Str::slug($name)],
                [
                    'food_category_id' => $catMap[$catName]->id,
                    'name' => $name,
                    'slug' => Str::slug($name),
                    'sku' => 'MENU-' . str_pad($idx + 1, 3, '0', STR_PAD_LEFT),
                    'description' => "Crafted fresh to order with house-selected ingredients.",
                    'price' => $price,
                    'cost_price' => $cost,
                    'dietary_type' => $diet,
                    'is_available' => true,
                    'is_featured' => $featured,
                    'prep_time_minutes' => $prep,
                    'sort_order' => $idx + 1,
                ]
            );
            foreach ($vars as $vIdx => [$vName, $vPrice]) {
                MenuItemVariation::firstOrCreate(
                    ['menu_item_id' => $item->id, 'name' => $vName],
                    ['price' => $vPrice, 'is_default' => $vIdx === 0, 'is_available' => true]
                );
            }
            if (in_array($catName, ['Wood-Fired Pizzas', 'Artisanal Pasta', 'Appetizers'])) {
                $item->addons()->syncWithoutDetaching(collect($addons)->take(3)->pluck('id'));
            }
            $menuItems[] = $item;
        }

        // 6. Restaurant Tables
        $tablesData = [
            ['T-01', 'Window Booth 1', 2, 'Main Hall', 'available'],
            ['T-02', 'Window Booth 2', 2, 'Main Hall', 'occupied'],
            ['T-03', 'Center Table 3', 4, 'Main Hall', 'available'],
            ['T-04', 'Center Table 4', 4, 'Main Hall', 'occupied'],
            ['T-05', 'Family Table 5', 6, 'Main Hall', 'reserved'],
            ['T-06', 'Patio Lounge 1', 4, 'Patio', 'available'],
            ['T-07', 'Patio Lounge 2', 4, 'Patio', 'available'],
            ['T-08', 'VIP Chef Table', 8, 'VIP Lounge', 'reserved'],
            ['T-09', 'VIP Booth 2', 6, 'VIP Lounge', 'available'],
            ['T-10', 'Bar High-Top 1', 2, 'Bar Area', 'available'],
        ];
        $tables = [];
        foreach ($tablesData as [$num, $name, $cap, $loc, $status]) {
            $tables[] = RestaurantTable::firstOrCreate(
                ['table_number' => $num],
                ['name' => $name, 'seating_capacity' => $cap, 'location' => $loc, 'status' => $status, 'is_active' => true]
            );
        }

        // 7. Customers & Reservations
        $cust1 = Customer::firstOrCreate(['phone' => '+91 98201 11223'], ['name' => 'Aarav Mehta', 'email' => 'aarav@example.com', 'loyalty_points' => 140]);
        $cust2 = Customer::firstOrCreate(['phone' => '+91 98201 44556'], ['name' => 'Meera Kapoor', 'email' => 'meera@example.com', 'loyalty_points' => 85]);
        $cust3 = Customer::firstOrCreate(['phone' => '+91 98201 77889'], ['name' => 'Siddharth Nair', 'email' => 'siddharth@example.com', 'loyalty_points' => 210]);

        Reservation::firstOrCreate(
            ['reservation_code' => 'RES-' . now()->format('Ymd') . '-01'],
            [
                'customer_id' => $cust1->id,
                'customer_name' => $cust1->name,
                'customer_phone' => $cust1->phone,
                'restaurant_table_id' => $tables[4]->id,
                'reservation_date' => now()->toDateString(),
                'reservation_time' => '19:30:00',
                'guest_count' => 5,
                'status' => 'confirmed',
                'special_requests' => 'Anniversary dessert setup',
                'created_by' => $manager->id,
            ]
        );
        Reservation::firstOrCreate(
            ['reservation_code' => 'RES-' . now()->format('Ymd') . '-02'],
            [
                'customer_id' => $cust2->id,
                'customer_name' => $cust2->name,
                'customer_phone' => $cust2->phone,
                'restaurant_table_id' => $tables[7]->id,
                'reservation_date' => now()->toDateString(),
                'reservation_time' => '20:30:00',
                'guest_count' => 8,
                'status' => 'pending',
                'special_requests' => 'VIP Lounge quiet corner',
                'created_by' => $manager->id,
            ]
        );

        // 8. Inventory Categories, Items, Recipes, Suppliers & Purchase Orders
        $invCatProduce = InventoryCategory::firstOrCreate(['name' => 'Fresh Produce & Dairy']);
        $invCatDry = InventoryCategory::firstOrCreate(['name' => 'Dry Goods & Flour']);
        $invCatMeat = InventoryCategory::firstOrCreate(['name' => 'Proteins & Seafood']);

        $invFlour = InventoryItem::firstOrCreate(['sku' => 'INV-FLR-01'], [
            'inventory_category_id' => $invCatDry->id, 'name' => 'Tipo 00 Pizza Flour', 'unit' => 'kg',
            'current_stock' => 45.000, 'minimum_stock' => 15.000, 'unit_cost' => 110.00,
        ]);
        $invMozz = InventoryItem::firstOrCreate(['sku' => 'INV-DRY-02'], [
            'inventory_category_id' => $invCatProduce->id, 'name' => 'Fresh Buffalo Mozzarella', 'unit' => 'kg',
            'current_stock' => 3.500, 'minimum_stock' => 5.000, 'unit_cost' => 540.00, // Low stock!
        ]);
        $invTruffle = InventoryItem::firstOrCreate(['sku' => 'INV-OIL-03'], [
            'inventory_category_id' => $invCatDry->id, 'name' => 'Black Truffle Oil', 'unit' => 'l',
            'current_stock' => 1.200, 'minimum_stock' => 2.000, 'unit_cost' => 1850.00, // Low stock!
        ]);
        $invSalmon = InventoryItem::firstOrCreate(['sku' => 'INV-PRT-04'], [
            'inventory_category_id' => $invCatMeat->id, 'name' => 'Atlantic Salmon Fillet', 'unit' => 'kg',
            'current_stock' => 14.000, 'minimum_stock' => 4.000, 'unit_cost' => 1450.00,
        ]);
        $invTomato = InventoryItem::firstOrCreate(['sku' => 'INV-PRD-05'], [
            'inventory_category_id' => $invCatProduce->id, 'name' => 'San Marzano Tomatoes', 'unit' => 'kg',
            'current_stock' => 22.000, 'minimum_stock' => 8.000, 'unit_cost' => 180.00,
        ]);

        // Recipe for Margherita Classica
        $margherita = $menuItems[3];
        $recipe = Recipe::firstOrCreate(
            ['menu_item_id' => $margherita->id],
            ['yield_quantity' => 1, 'estimated_cost' => 145.00, 'instructions' => 'Stretch 250g dough, top with 100g tomato sauce & 120g mozzarella.', 'auto_deduct' => true]
        );
        RecipeIngredient::firstOrCreate(
            ['recipe_id' => $recipe->id, 'inventory_item_id' => $invFlour->id],
            ['quantity' => 0.250, 'unit' => 'kg', 'estimated_cost' => 27.50]
        );
        RecipeIngredient::firstOrCreate(
            ['recipe_id' => $recipe->id, 'inventory_item_id' => $invMozz->id],
            ['quantity' => 0.120, 'unit' => 'kg', 'estimated_cost' => 64.80]
        );
        RecipeIngredient::firstOrCreate(
            ['recipe_id' => $recipe->id, 'inventory_item_id' => $invTomato->id],
            ['quantity' => 0.100, 'unit' => 'kg', 'estimated_cost' => 18.00]
        );

        $supplier1 = Supplier::firstOrCreate(['name' => 'Artisan Imports Pvt Ltd'], [
            'contact_person' => 'Rajesh Khanna', 'phone' => '+91 98111 22334', 'email' => 'orders@artisanimports.in',
            'address' => 'Lower Parel Industrial Estate, Mumbai', 'is_active' => true,
        ]);
        $supplier2 = Supplier::firstOrCreate(['name' => 'Coastal Fresh Farms'], [
            'contact_person' => 'Neha Kulkarni', 'phone' => '+91 98222 55667', 'email' => 'supply@coastalfresh.in',
            'address' => 'Vashi APMC Market, Navi Mumbai', 'is_active' => true,
        ]);

        $po = PurchaseOrder::firstOrCreate(['po_number' => 'PO-2026-001'], [
            'supplier_id' => $supplier1->id,
            'order_date' => now()->subDays(2)->toDateString(),
            'expected_date' => now()->addDay()->toDateString(),
            'status' => 'ordered',
            'subtotal' => 12050.00,
            'tax_amount' => 602.50,
            'total_amount' => 12652.50,
            'created_by' => $manager->id,
        ]);
        PurchaseOrderItem::firstOrCreate(
            ['purchase_order_id' => $po->id, 'inventory_item_id' => $invMozz->id],
            ['quantity' => 15.000, 'received_quantity' => 0, 'unit_price' => 540.00, 'total_price' => 8100.00]
        );
        PurchaseOrderItem::firstOrCreate(
            ['purchase_order_id' => $po->id, 'inventory_item_id' => $invTruffle->id],
            ['quantity' => 2.000, 'received_quantity' => 0, 'unit_price' => 1850.00, 'total_price' => 3700.00]
        );

        InventoryTransaction::firstOrCreate(
            ['inventory_item_id' => $invFlour->id, 'type' => 'stock_in', 'notes' => 'Initial opening stock'],
            ['quantity' => 45.000, 'stock_before' => 0, 'stock_after' => 45.000, 'unit_cost' => 110.00, 'created_by' => $manager->id]
        );

        // 9. Employees & Attendance
        $empList = [
            ['EMP-001', 'Ananya', 'Sharma', 'Restaurant Manager', 'Management', 75000, $manager->id],
            ['EMP-002', 'Rohan', 'Verma', 'Senior POS Cashier', 'Front of House', 32000, $cashier->id],
            ['EMP-003', 'Kabir', 'Malhotra', 'Executive Head Chef', 'Kitchen', 82000, $chef->id],
            ['EMP-004', 'Priya', 'Nair', 'Sous Chef', 'Kitchen', 48000, null],
            ['EMP-005', 'Arjun', 'Desai', 'Floor Steward', 'Front of House', 24000, null],
        ];
        foreach ($empList as [$code, $fn, $ln, $role, $dept, $sal, $uid]) {
            $emp = Employee::firstOrCreate(['employee_code' => $code], [
                'user_id' => $uid,
                'first_name' => $fn,
                'last_name' => $ln,
                'phone' => '+91 98700 ' . rand(10000, 99999),
                'job_role' => $role,
                'department' => $dept,
                'joining_date' => now()->subMonths(6)->toDateString(),
                'salary' => $sal,
                'salary_type' => 'monthly',
                'employment_status' => 'active',
            ]);
            Attendance::firstOrCreate(
                ['employee_id' => $emp->id, 'attendance_date' => now()->toDateString()],
                ['check_in' => '10:00:00', 'status' => 'present', 'marked_by' => $manager->id]
            );
        }

        // 10. Expense Categories & Expenses
        $expUtilities = ExpenseCategory::firstOrCreate(['name' => 'Utilities & Gas']);
        $expSupplies = ExpenseCategory::firstOrCreate(['name' => 'Kitchen Supplies']);
        $expMaint = ExpenseCategory::firstOrCreate(['name' => 'Equipment Maintenance']);

        Expense::firstOrCreate(['title' => 'Commercial PNG Gas Refill'], [
            'expense_category_id' => $expUtilities->id,
            'amount' => 4800.00,
            'expense_date' => now()->toDateString(),
            'payment_method' => 'bank_transfer',
            'description' => 'Monthly kitchen gas line billing',
            'created_by' => $manager->id,
        ]);
        Expense::firstOrCreate(['title' => 'Wood-Fired Oven Oak Logs'], [
            'expense_category_id' => $expSupplies->id,
            'amount' => 3200.00,
            'expense_date' => now()->subDays(1)->toDateString(),
            'payment_method' => 'cash',
            'description' => 'Seasoned oak wood batch for pizza oven',
            'created_by' => $manager->id,
        ]);
        Expense::firstOrCreate(['title' => 'Espresso Machine Descaling'], [
            'expense_category_id' => $expMaint->id,
            'amount' => 1950.00,
            'expense_date' => now()->subDays(3)->toDateString(),
            'payment_method' => 'upi',
            'description' => 'Preventive maintenance service',
            'created_by' => $manager->id,
        ]);

        // 11. Sample Orders across statuses (Completed, Preparing, Pending, Ready)
        if (Order::count() === 0) {
            $sampleOrders = [
                [
                    'num' => 'ORD-1001', 'inv' => 'INV-1001', 'type' => 'dine_in', 'table' => $tables[1]->id,
                    'cust' => $cust1, 'status' => 'completed', 'pay_status' => 'paid', 'method' => 'upi',
                    'items' => [[$menuItems[3], 2], [$menuItems[13], 2]], 'days_ago' => 0,
                ],
                [
                    'num' => 'ORD-1002', 'inv' => 'INV-1002', 'type' => 'takeaway', 'table' => null,
                    'cust' => $cust2, 'status' => 'ready', 'pay_status' => 'paid', 'method' => 'card',
                    'items' => [[$menuItems[4], 1], [$menuItems[11], 1]], 'days_ago' => 0,
                ],
                [
                    'num' => 'ORD-1003', 'inv' => 'INV-1003', 'type' => 'dine_in', 'table' => $tables[3]->id,
                    'cust' => $cust3, 'status' => 'preparing', 'pay_status' => 'unpaid', 'method' => null,
                    'items' => [[$menuItems[6], 1], [$menuItems[9], 1], [$menuItems[14], 2]], 'days_ago' => 0,
                ],
                [
                    'num' => 'ORD-1004', 'inv' => 'INV-1004', 'type' => 'takeaway', 'table' => null,
                    'cust' => $cust1, 'status' => 'pending', 'pay_status' => 'paid', 'method' => 'cash',
                    'items' => [[$menuItems[0], 2], [$menuItems[7], 1]], 'days_ago' => 0,
                ],
                [
                    'num' => 'ORD-0998', 'inv' => 'INV-0998', 'type' => 'dine_in', 'table' => $tables[0]->id,
                    'cust' => $cust2, 'status' => 'completed', 'pay_status' => 'paid', 'method' => 'card',
                    'items' => [[$menuItems[8], 2], [$menuItems[12], 2]], 'days_ago' => 1,
                ],
                [
                    'num' => 'ORD-0997', 'inv' => 'INV-0997', 'type' => 'dine_in', 'table' => $tables[2]->id,
                    'cust' => $cust3, 'status' => 'completed', 'pay_status' => 'paid', 'method' => 'cash',
                    'items' => [[$menuItems[5], 2], [$menuItems[13], 3]], 'days_ago' => 2,
                ],
            ];

            foreach ($sampleOrders as $so) {
                $subtotal = 0;
                foreach ($so['items'] as [$mi, $qty]) {
                    $subtotal += $mi->price * $qty;
                }
                $taxAmount = round($subtotal * 0.05, 2);
                $grandTotal = $subtotal + $taxAmount;
                $createdAt = now()->subDays($so['days_ago']);

                $order = Order::create([
                    'order_number' => $so['num'],
                    'invoice_number' => $so['inv'],
                    'order_type' => $so['type'],
                    'order_source' => 'pos',
                    'restaurant_table_id' => $so['table'],
                    'customer_id' => $so['cust']->id,
                    'customer_name' => $so['cust']->name,
                    'customer_phone' => $so['cust']->phone,
                    'cashier_id' => $cashier->id,
                    'chef_id' => in_array($so['status'], ['preparing', 'ready', 'completed']) ? $chef->id : null,
                    'status' => $so['status'],
                    'payment_status' => $so['pay_status'],
                    'subtotal' => $subtotal,
                    'discount_type' => 'none',
                    'discount_value' => 0,
                    'discount_amount' => 0,
                    'tax_rate' => 5.00,
                    'tax_amount' => $taxAmount,
                    'grand_total' => $grandTotal,
                    'paid_amount' => $so['pay_status'] === 'paid' ? $grandTotal : 0,
                    'priority' => $so['status'] === 'pending' ? 'high' : 'normal',
                    'created_at' => $createdAt,
                    'updated_at' => $createdAt,
                ]);

                foreach ($so['items'] as [$mi, $qty]) {
                    $oi = OrderItem::create([
                        'order_id' => $order->id,
                        'menu_item_id' => $mi->id,
                        'item_name' => $mi->name,
                        'unit_price' => $mi->price,
                        'quantity' => $qty,
                        'addons_total' => 0,
                        'line_total' => $mi->price * $qty,
                        'kitchen_status' => $so['status'] === 'ready' || $so['status'] === 'completed' ? 'ready' : ($so['status'] === 'preparing' ? 'preparing' : 'pending'),
                    ]);
                    if ($mi->id === $menuItems[3]->id) {
                        OrderItemAddon::create([
                            'order_item_id' => $oi->id,
                            'menu_addon_id' => $addons[0]->id,
                            'addon_name' => $addons[0]->name,
                            'price' => $addons[0]->price,
                            'quantity' => 1,
                        ]);
                    }
                }

                OrderStatusHistory::create([
                    'order_id' => $order->id,
                    'from_status' => null,
                    'to_status' => $so['status'],
                    'changed_by' => $cashier->id,
                    'notes' => 'Order initialized',
                    'created_at' => $createdAt,
                ]);

                if ($so['pay_status'] === 'paid') {
                    Payment::create([
                        'order_id' => $order->id,
                        'payment_number' => 'PAY-' . str_replace('ORD-', '', $so['num']),
                        'payment_method' => $so['method'],
                        'amount' => $grandTotal,
                        'status' => 'completed',
                        'transaction_reference' => strtoupper($so['method']) . '-' . rand(100000, 999999),
                        'received_by' => $cashier->id,
                        'paid_at' => $createdAt,
                    ]);
                }
            }
        }

        // 12. Notifications & Activity Logs
        Notification::firstOrCreate(['title' => 'Low Stock Alert: Fresh Buffalo Mozzarella'], [
            'role_slug' => 'restaurant_manager',
            'type' => 'low_stock',
            'message' => 'Current stock (3.500 kg) is below minimum threshold (5.000 kg).',
            'data' => ['inventory_item_id' => $invMozz->id],
        ]);
        Notification::firstOrCreate(['title' => 'Low Stock Alert: Black Truffle Oil'], [
            'role_slug' => 'restaurant_manager',
            'type' => 'low_stock',
            'message' => 'Current stock (1.200 l) is below minimum threshold (2.000 l).',
            'data' => ['inventory_item_id' => $invTruffle->id],
        ]);
        Notification::firstOrCreate(['title' => 'New Kitchen Order ORD-1004'], [
            'role_slug' => 'kitchen_chef',
            'type' => 'new_order',
            'message' => 'Takeaway order ORD-1004 is waiting for kitchen acceptance.',
        ]);

        ActivityLog::firstOrCreate(['description' => 'System initialized with Phase 1 ERP baseline data'], [
            'user_id' => $admin->id,
            'action' => 'system.seeded',
            'module' => 'system',
            'ip_address' => '127.0.0.1',
            'created_at' => now(),
        ]);
    }
}
