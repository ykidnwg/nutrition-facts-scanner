<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Nutrient extends Model
{
    protected $fillable = [
        'code',
        'name',
    ];

    public function aliases(): HasMany
    {
        return $this->hasMany(NutrientAlias::class);
    }
}
