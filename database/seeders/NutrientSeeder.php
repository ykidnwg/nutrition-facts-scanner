<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class NutrientSeeder extends Seeder
{
    public function run(): void
    {
        $nutrients = [
            [
                'code' => 'energy',
                'name' => 'Energi Total',
            ],
            [
                'code' => 'total_fat',
                'name' => 'Lemak Total',
            ],
            [
                'code' => 'saturated_fat',
                'name' => 'Lemak Jenuh',
            ],
            [
                'code' => 'protein',
                'name' => 'Protein',
            ],
            [
                'code' => 'total_carbs',
                'name' => 'Karbohidrat Total',
            ],
            [
                'code' => 'total_sugars',
                'name' => 'Gula Total',
            ],
            [
                'code' => 'sodium',
                'name' => 'Natrium',
            ],
        ];

        foreach ($nutrients as $nutrient) {
            DB::table('nutrients')->updateOrInsert(
                ['code' => $nutrient['code']],
                [
                    'name' => $nutrient['name'],
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );
        }
    }
}
