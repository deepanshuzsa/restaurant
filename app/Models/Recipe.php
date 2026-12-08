<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Recipe extends Model
{
    protected $fillable = ['menu_item_id', 'yield_quantity', 'estimated_cost', 'instructions', 'auto_deduct'];

    protected function casts(): array
    {
        return [
            'yield_quantity' => 'decimal:2',
            'estimated_cost' => 'decimal:2',
            'auto_deduct' => 'boolean',
        ];
    }

    public function menuItem(): BelongsTo
    {
        return $this->belongsTo(MenuItem::class);
    }

    public function ingredients(): HasMany
    {
        return $this->hasMany(RecipeIngredient::class);
    }
}
