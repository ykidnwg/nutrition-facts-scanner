<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class NutritionUnitSeeder extends Seeder
{
    public function run(): void
    {
        $units = [
            [
                'name' => 'Kilokalori',
                'symbol' => 'kcal',
            ],
            [
                'name' => 'Gram',
                'symbol' => 'g',
            ],
            [
                'name' => 'Miligram',
                'symbol' => 'mg',
            ],
            [
                'name' => 'Mililiter',
                'symbol' => 'mL',
            ],
        ];

        foreach ($units as $unit) {
            DB::table('nutrition_units')->updateOrInsert(
                ['symbol' => $unit['symbol']],
                [
                    'name' => $unit['name'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }
    }
}
