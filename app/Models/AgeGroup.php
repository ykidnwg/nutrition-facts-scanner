<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AgeGroup extends Model
{
    protected $fillable = [
        'standard_id',
        'name',
        'min_age_years',
        'max_age_years',
    ];

    public function standard(): BelongsTo
    {
        return $this->belongsTo(NutritionStandard::class, 'standard_id');
    }

    public function values(): HasMany
    {
        return $this->hasMany(NutritionStandardValue::class);
    }
}
