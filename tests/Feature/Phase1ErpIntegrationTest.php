<?php

namespace Tests\Feature;

use App\Models\FoodCategory;
use App\Models\InventoryCategory;
use App\Models\InventoryItem;
use App\Models\MenuItem;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class Phase1ErpIntegrationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_authentication_and_role_based_access_control(): void
    {
        // Invalid login
        $this->postJson('/api/auth/login', [
            'email' => 'admin@aureliaerp.com',
            'password' => 'wrong-password',
        ])->assertStatus(422);

        // Valid Super Admin login
        $adminLogin = $this->postJson('/api/auth/login', [
            'email' => 'admin@aureliaerp.com',
            'password' => 'Password@123',
        ])->assertOk()->json();

        $this->assertEquals('/admin/dashboard', $adminLogin['user']['dashboard_route']);

        // Unauthenticated request blocked
        $this->getJson('/api/admin/dashboard')->assertStatus(401);

        // Cashier login & forbidden check on Admin route
        $cashierLogin = $this->postJson('/api/auth/login', [
            'email' => 'cashier@aureliaerp.com',
            'password' => 'Password@123',
        ])->assertOk()->json();

        $this->withToken($cashierLogin['token'])
            ->getJson('/api/admin/dashboard')
            ->assertStatus(403);

        // Phase 2 Customer role blocked from Phase 1 staff login
        $customerRole = Role::where('slug', 'customer')->firstOrFail();
        $custUser = User::create([
            'name' => 'Phase2 Customer',
            'email' => 'phase2cust@example.com',
            'password' => Hash::make('Password@123'),
            'status' => 'active',
        ]);
        $custUser->roles()->sync([$customerRole->id]);

        $this->postJson('/api/auth/login', [
            'email' => 'phase2cust@example.com',
            'password' => 'Password@123',
        ])->assertStatus(403);

        // Logout revokes token
        $this->withToken($adminLogin['token'])
            ->postJson('/api/auth/logout')
            ->assertOk();
    }

    public function test_super_admin_panel_workflows(): void
    {
        $token = $this->postJson('/api/auth/login', [
            'email' => 'admin@aureliaerp.com',
            'password' => 'Password@123',
        ])->json('token');

        $this->withToken($token)->getJson('/api/admin/dashboard')->assertOk()
            ->assertJsonStructure(['kpis', 'sales_chart', 'top_selling', 'recent_orders']);

        $this->withToken($token)->getJson('/api/admin/roles')->assertOk();
        $this->withToken($token)->getJson('/api/admin/reports')->assertOk();
        $this->withToken($token)->getJson('/api/admin/audit-logs')->assertOk();

        $roleId = Role::where('slug', 'pos_cashier')->value('id');
        $this->withToken($token)->postJson('/api/admin/users', [
            'name' => 'New Cashier',
            'email' => 'newcashier@aureliaerp.com',
            'password' => 'Password@123',
            'status' => 'active',
            'role_id' => $roleId,
        ])->assertStatus(201);
    }

    public function test_end_to_end_manager_pos_kitchen_inventory_integration(): void
    {
        $managerToken = $this->postJson('/api/auth/login', [
            'email' => 'manager@aureliaerp.com',
            'password' => 'Password@123',
        ])->json('token');

        $cashierToken = $this->postJson('/api/auth/login', [
            'email' => 'cashier@aureliaerp.com',
            'password' => 'Password@123',
        ])->json('token');

        $chefToken = $this->postJson('/api/auth/login', [
            'email' => 'chef@aureliaerp.com',
            'password' => 'Password@123',
        ])->json('token');

        // 1. Manager creates inventory ingredient & menu item with recipe
        $invCat = InventoryCategory::first();
        $invRes = $this->withToken($managerToken)->postJson('/api/inventory/items', [
            'inventory_category_id' => $invCat->id,
            'name' => 'Test Saffron',
            'sku' => 'TST-SAF-99',
            'unit' => 'g',
            'current_stock' => 100,
            'minimum_stock' => 10,
            'unit_cost' => 50,
        ])->assertStatus(201)->json('item');

        $foodCat = FoodCategory::first();
        $menuRes = $this->withToken($managerToken)->postJson('/api/menu/items', [
            'food_category_id' => $foodCat->id,
            'name' => 'Saffron Risotto',
            'price' => 500,
            'cost_price' => 150,
            'dietary_type' => 'veg',
            'is_available' => true,
        ])->assertStatus(201)->json('item');

        $this->withToken($managerToken)->postJson('/api/inventory/recipes', [
            'menu_item_id' => $menuRes['id'],
            'yield_quantity' => 1,
            'auto_deduct' => true,
            'ingredients' => [
                ['inventory_item_id' => $invRes['id'], 'quantity' => 5, 'unit' => 'g'],
            ],
        ])->assertOk();

        // 2. POS sees the item & creates an order with 10% discount + UPI payment
        $this->app['auth']->forgetGuards();
        $this->withToken($cashierToken)->getJson('/api/menu/items')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Saffron Risotto']);

        $orderRes = $this->withToken($cashierToken)->postJson('/api/orders', [
            'order_type' => 'takeaway',
            'customer_name' => 'Integration Guest',
            'discount_type' => 'percentage',
            'discount_value' => 10,
            'items' => [
                ['menu_item_id' => $menuRes['id'], 'quantity' => 2],
            ],
            'payment' => [
                'payment_method' => 'upi',
                'amount' => 945.00, // 1000 - 10% = 900 + 5% GST (45) = 945
                'transaction_reference' => 'UPI-TEST-999',
            ],
        ])->assertStatus(201)->json('order');

        $this->assertEquals('945.00', $orderRes['grand_total']);
        $this->assertEquals('paid', $orderRes['payment_status']);

        // Inventory auto-deducted: 100 - (5 * 2) = 90
        $this->assertEquals(90.0, (float) InventoryItem::find($invRes['id'])->current_stock);

        // 3. Kitchen receives order & transitions status
        $this->app['auth']->forgetGuards();
        $this->withToken($chefToken)->getJson('/api/kitchen/orders')
            ->assertOk()
            ->assertJsonFragment(['order_number' => $orderRes['order_number']]);

        // Invalid jump pending -> completed should be rejected
        $this->withToken($chefToken)->postJson("/api/kitchen/orders/{$orderRes['id']}/status", [
            'status' => 'completed',
        ])->assertStatus(422);

        // Valid transitions: pending -> accepted -> preparing -> ready -> completed
        foreach (['accepted', 'preparing', 'ready', 'completed'] as $st) {
            $this->withToken($chefToken)->postJson("/api/kitchen/orders/{$orderRes['id']}/status", [
                'status' => $st,
            ])->assertOk()->assertJsonPath('order.status', $st);
        }

        // 4. Manager sees updated order & dashboard
        $this->app['auth']->forgetGuards();
        $this->withToken($managerToken)->getJson("/api/orders/{$orderRes['id']}")
            ->assertOk()
            ->assertJsonPath('order.status', 'completed');

        $this->withToken($managerToken)->getJson('/api/manager/dashboard')->assertOk();
    }
}
