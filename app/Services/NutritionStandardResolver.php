<?php

namespace App\Services;

use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class NutritionStandardResolver
{
    public function resolve(int $age, string $sex): array
    {
        if ($age < 5) {
            throw new InvalidArgumentException(
                'Usia minimum pengguna adalah 5 tahun.'
            );
        }

        if (! in_array($sex, ['male', 'female'], true)) {
            throw new InvalidArgumentException(
                'Jenis kelamin tidak valid.'
            );
        }

        return [
            'akg' => $this->resolveStandard(
                'AKG_2019',
                $age,
                $sex
            ),
            'sugar' => $this->resolveStandard(
                'SUGAR_CLICKDOKTER',
                $age,
                null
            ),
        ];
    }

    private function resolveStandard(
        string $standardCode,
        int $age,
        ?string $sex
    ): Collection {
        $standard = DB::table('nutrition_standards')
            ->where('code', $standardCode)
            ->first();

        if (! $standard) {
            throw new InvalidArgumentException(
                "Standar {$standardCode} tidak ditemukan."
            );
        }

        $ageGroup = DB::table('age_groups')
            ->where('standard_id', $standard->id)
            ->where('min_age_years', '<=', $age)
            ->where(function ($query) use ($age) {
                $query->whereNull('max_age_years')
                    ->orWhere('max_age_years', '>=', $age);
            })
            ->first();

        if (! $ageGroup) {
            throw new InvalidArgumentException(
                "Kelompok usia {$age} tahun tidak ditemukan."
            );
        }

        return DB::table('nutrition_standard_values as values')
            ->join('nutrients', 'values.nutrient_id', '=', 'nutrients.id')
            ->join('nutrition_units', 'values.unit_id', '=', 'nutrition_units.id')
            ->where('values.standard_id', $standard->id)
            ->where('values.age_group_id', $ageGroup->id)
            ->where(function ($query) use ($sex) {
                if ($sex === null) {
                    $query->whereNull('values.sex');
                } else {
                    $query->where('values.sex', $sex)
                        ->orWhereNull('values.sex');
                }
            })
            ->select(
                'nutrients.code as nutrient',
                'nutrients.name',
                'values.reference_value',
                'nutrition_units.symbol as unit',
                'values.comparison_type',
                'values.basis'
            )
            ->get()
            ->keyBy('nutrient');
    }
}
