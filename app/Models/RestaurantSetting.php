<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class RestaurantSetting extends Model
{
    protected $fillable = [
        'restaurant_name', 'tagline', 'logo', 'email', 'phone',
        'address', 'city', 'state', 'postal_code', 'country',
        'opening_hours', 'currency_code', 'currency_symbol',
        'tax_name', 'tax_rate', 'tax_enabled', 'service_charge_rate',
        'invoice_prefix', 'order_prefix', 'invoice_footer', 'system_preferences',
    ];

    protected function casts(): array
    {
        return [
            'opening_hours' => 'array',
            'system_preferences' => 'array',
            'tax_enabled' => 'boolean',
            'tax_rate' => 'decimal:2',
            'service_charge_rate' => 'decimal:2',
        ];
    }

    public static function current(): self
    {
        return static::firstOrCreate([], [
            'restaurant_name' => 'Aurelia Bistro & Kitchen',
            'tagline' => 'Modern Culinary Craft',
            'currency_code' => 'INR',
            'currency_symbol' => '₹',
            'tax_name' => 'GST',
            'tax_rate' => 5.00,
            'tax_enabled' => true,
            'invoice_prefix' => 'INV-',
            'order_prefix' => 'ORD-',
        ]);
    }
}
