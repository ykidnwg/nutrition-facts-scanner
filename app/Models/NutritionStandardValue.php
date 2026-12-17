<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NutritionStandardValue extends Model
{
    protected $fillable = [
        'standard_id',
        'nutrient_id',
        'unit_id',
        'age_group_id',
        'sex',
        'reference_value',
        'comparison_type',
        'basis',
        'population_scope',
    ];

    protected function casts(): array
    {
        return [
            'reference_value' => 'decimal:2',
        ];
    }

    public function standard(): BelongsTo
    {
        return $this->belongsTo(NutritionStandard::class, 'standard_id');
    }

    public function nutrient(): BelongsTo
    {
        return $this->belongsTo(Nutrient::class);
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(NutritionUnit::class, 'unit_id');
    }

    public function ageGroup(): BelongsTo
    {
        return $this->belongsTo(AgeGroup::class);
    }
}
