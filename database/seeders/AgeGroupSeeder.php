<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class AgeGroupSeeder extends Seeder
{
    public function run(): void
    {
        $standards = DB::table('nutrition_standards')
            ->pluck('id', 'code');

        $ageGroups = [
            'AKG_2019' => [
                ['name' => '4–6 tahun', 'min' => 4, 'max' => 6],
                ['name' => '7–9 tahun', 'min' => 7, 'max' => 9],
                ['name' => '10–12 tahun', 'min' => 10, 'max' => 12],
                ['name' => '13–15 tahun', 'min' => 13, 'max' => 15],
                ['name' => '16–18 tahun', 'min' => 16, 'max' => 18],
                ['name' => '19–29 tahun', 'min' => 19, 'max' => 29],
                ['name' => '30–49 tahun', 'min' => 30, 'max' => 49],
                ['name' => '50–64 tahun', 'min' => 50, 'max' => 64],
                ['name' => '65–80 tahun', 'min' => 65, 'max' => 80],
                ['name' => '81+ tahun', 'min' => 81, 'max' => null],
            ],

            'SUGAR_CLICKDOKTER' => [
                ['name' => '5–6 tahun', 'min' => 5, 'max' => 6],
                ['name' => '7–9 tahun', 'min' => 7, 'max' => 9],
                ['name' => '10–18 tahun', 'min' => 10, 'max' => 18],
                ['name' => '19+ tahun', 'min' => 19, 'max' => null],
            ],
        ];

        foreach ($ageGroups as $standardCode => $groups) {
            $standardId = $standards[$standardCode] ?? null;

            if (!$standardId) {
                throw new \RuntimeException(
                    "Standar '{$standardCode}' belum tersedia. Jalankan NutritionStandardSeeder terlebih dahulu."
                );
            }

            foreach ($groups as $group) {
                DB::table('age_groups')->updateOrInsert(
                    [
                        'standard_id' => $standardId,
                        'min_age_years' => $group['min'],
                    ],
                    [
                        'name' => $group['name'],
                        'max_age_years' => $group['max'],
                        'updated_at' => now(),
                        'created_at' => now(),
                    ]
                );
            }
        }
    }
}
