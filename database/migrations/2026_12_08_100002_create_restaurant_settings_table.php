<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('restaurant_settings', function (Blueprint $table) {
            $table->id();
            $table->string('restaurant_name')->default('Aurelia Bistro & Kitchen');
            $table->string('tagline')->nullable();
            $table->string('logo')->nullable();
            $table->string('email')->nullable();
            $table->string('phone', 30)->nullable();
            $table->text('address')->nullable();
            $table->string('city', 100)->nullable();
            $table->string('state', 100)->nullable();
            $table->string('postal_code', 30)->nullable();
            $table->string('country', 100)->default('India');
            $table->json('opening_hours')->nullable();
            $table->string('currency_code', 10)->default('INR');
            $table->string('currency_symbol', 10)->default('₹');
            $table->string('tax_name', 50)->default('GST');
            $table->decimal('tax_rate', 5, 2)->default(5.00);
            $table->boolean('tax_enabled')->default(true);
            $table->decimal('service_charge_rate', 5, 2)->default(0.00);
            $table->string('invoice_prefix', 20)->default('INV-');
            $table->string('order_prefix', 20)->default('ORD-');
            $table->text('invoice_footer')->nullable();
            $table->json('system_preferences')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('restaurant_settings');
    }
};
