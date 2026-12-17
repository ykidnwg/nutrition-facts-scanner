<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class NutritionStandardValueSeeder extends Seeder
{
    public function run(): void
    {
        $standards = DB::table('nutrition_standards')
            ->pluck('id', 'code');

        $nutrients = DB::table('nutrients')
            ->pluck('id', 'code');

        $units = DB::table('nutrition_units')
            ->pluck('id', 'symbol');

        $ageGroups = DB::table('age_groups')
            ->get()
            ->keyBy(fn ($group) => $group->standard_id . '_' . $group->min_age_years);

        $insertValue = function (
            string $standardCode,
            string $nutrientCode,
            string $unitSymbol,
            int $minAge,
            ?string $sex,
            float $value,
            string $comparisonType
        ) use ($standards, $nutrients, $units, $ageGroups) {

            $standardId = $standards[$standardCode] ?? null;
            $nutrientId = $nutrients[$nutrientCode] ?? null;
            $unitId = $units[$unitSymbol] ?? null;

            if (!$standardId || !$nutrientId || !$unitId) {
                throw new \RuntimeException(
                    "Data referensi tidak lengkap: {$standardCode}, {$nutrientCode}, {$unitSymbol}"
                );
            }

            $groupKey = $standardId . '_' . $minAge;
            $ageGroup = $ageGroups[$groupKey] ?? null;

            if (!$ageGroup) {
                throw new \RuntimeException(
                    "Kelompok umur tidak ditemukan: {$standardCode}, usia {$minAge}"
                );
            }

            DB::table('nutrition_standard_values')->updateOrInsert(
                [
                    'standard_id' => $standardId,
                    'nutrient_id' => $nutrientId,
                    'unit_id' => $unitId,
                    'age_group_id' => $ageGroup->id,
                    'sex' => $sex,
                ],
                [
                    'reference_value' => $value,
                    'comparison_type' => $comparisonType,
                    'basis' => 'daily',
                    'population_scope' => 'all_population',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        };

        /*
         * AKG 2019
         *
         * Urutan nilai:
         * energy, protein, total_fat, total_carbs, sodium
         */

        $akgValues = [
            // Anak-anak: berlaku untuk semua jenis kelamin.
            [
                'age' => 4,
                'sex' => null,
                'values' => [1400, 25, 50, 220, 900],
            ],
            [
                'age' => 7,
                'sex' => null,
                'values' => [1650, 40, 55, 250, 1000],
            ],

            // Laki-laki.
            [
                'age' => 10,
                'sex' => 'male',
                'values' => [2000, 50, 65, 300, 1300],
            ],
            [
                'age' => 13,
                'sex' => 'male',
                'values' => [2400, 70, 80, 350, 1500],
            ],
            [
                'age' => 16,
                'sex' => 'male',
                'values' => [2650, 75, 85, 400, 1700],
            ],
            [
                'age' => 19,
                'sex' => 'male',
                'values' => [2650, 65, 75, 430, 1500],
            ],
            [
                'age' => 30,
                'sex' => 'male',
                'values' => [2550, 65, 70, 415, 1500],
            ],
            [
                'age' => 50,
                'sex' => 'male',
                'values' => [2150, 65, 60, 340, 1300],
            ],
            [
                'age' => 65,
                'sex' => 'male',
                'values' => [1800, 64, 50, 275, 1100],
            ],
            [
                'age' => 81,
                'sex' => 'male',
                'values' => [1600, 64, 45, 235, 1000],
            ],

            // Perempuan.
            [
                'age' => 10,
                'sex' => 'female',
                'values' => [1900, 55, 65, 280, 1400],
            ],
            [
                'age' => 13,
                'sex' => 'female',
                'values' => [2050, 65, 70, 300, 1500],
            ],
            [
                'age' => 16,
                'sex' => 'female',
                'values' => [2100, 65, 70, 300, 1600],
            ],
            [
                'age' => 19,
                'sex' => 'female',
                'values' => [2250, 60, 65, 360, 1500],
            ],
            [
                'age' => 30,
                'sex' => 'female',
                'values' => [2150, 60, 60, 340, 1500],
            ],
            [
                'age' => 50,
                'sex' => 'female',
                'values' => [1800, 60, 50, 280, 1400],
            ],
            [
                'age' => 65,
                'sex' => 'female',
                'values' => [1550, 58, 45, 230, 1200],
            ],
            [
                'age' => 81,
                'sex' => 'female',
                'values' => [1400, 58, 40, 200, 1000],
            ],
        ];

        $akgNutrients = [
            ['code' => 'energy', 'unit' => 'kcal'],
            ['code' => 'protein', 'unit' => 'g'],
            ['code' => 'total_fat', 'unit' => 'g'],
            ['code' => 'total_carbs', 'unit' => 'g'],
            ['code' => 'sodium', 'unit' => 'mg'],
        ];

        foreach ($akgValues as $group) {
            foreach ($akgNutrients as $index => $nutrient) {
                $insertValue(
                    'AKG_2019',
                    $nutrient['code'],
                    $nutrient['unit'],
                    $group['age'],
                    $group['sex'],
                    $group['values'][$index],
                    'recommended_intake'
                );
            }
        }

        /*
         * Acuan operasional gula harian.
         *
         * Nilai usia 10-18 tahun menggunakan
         * 50 gram sebagai penyederhanaan aplikasi.
         */

        $sugarValues = [
            ['age' => 5, 'value' => 31.25],
            ['age' => 7, 'value' => 37.50],
            ['age' => 10, 'value' => 50.00],
            ['age' => 19, 'value' => 50.00],
        ];

        foreach ($sugarValues as $sugar) {
            $insertValue(
                'SUGAR_CLICKDOKTER',
                'total_sugars',
                'g',
                $sugar['age'],
                null,
                $sugar['value'],
                'operational_limit'
            );
        }
    }
}
