<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class NutritionStandard extends Model
{
    protected $fillable = [
        'code',
        'name',
        'source_organization',
        'publication_year',
        'source_url',
        'notes',
    ];

    public function ageGroups(): HasMany
    {
        return $this->hasMany(AgeGroup::class, 'standard_id');
    }

    public function values(): HasMany
    {
        return $this->hasMany(NutritionStandardValue::class, 'standard_id');
    }
}
