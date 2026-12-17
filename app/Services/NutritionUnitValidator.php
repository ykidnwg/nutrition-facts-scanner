<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

class NutritionUnitValidator
{
    public function validate(string $nutrientCode, string $unit): bool
    {
        $unit = strtolower(trim($unit));

        // Satuan saturated fat belum tersedia di standar AKG.
        if ($nutrientCode === 'saturated_fat') {
            return $unit === 'g';
        }

        $expectedUnits = DB::table('nutrition_standard_values')
            ->join(
                'nutrients',
                'nutrition_standard_values.nutrient_id',
                '=',
                'nutrients.id'
            )
            ->join(
                'nutrition_units',
                'nutrition_standard_values.unit_id',
                '=',
                'nutrition_units.id'
            )
            ->where('nutrients.code', $nutrientCode)
            ->pluck('nutrition_units.symbol')
            ->unique();

        if ($expectedUnits->isEmpty()) {
            return false;
        }

        return $expectedUnits->contains(
            fn ($expectedUnit) => strtolower($expectedUnit) === $unit
        );
    }
}
