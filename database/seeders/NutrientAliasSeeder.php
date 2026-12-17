<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class NutrientAliasSeeder extends Seeder
{
    public function run(): void
    {
        $aliases = [
            'energy' => [
                ['alias' => 'Energy', 'language' => 'en'],
                ['alias' => 'Calories', 'language' => 'en'],
                ['alias' => 'Energi', 'language' => 'id'],
                ['alias' => 'Kalori', 'language' => 'id'],
		['alias' => 'Total Energy', 'language' => 'en'],
		['alias' => 'Energi Total', 'language' => 'id'],
            ],

            'total_fat' => [
                ['alias' => 'Total Fat', 'language' => 'en'],
                ['alias' => 'Fat', 'language' => 'en'],
                ['alias' => 'Lemak Total', 'language' => 'id'],
                ['alias' => 'Lemak', 'language' => 'id'],
            ],

            'saturated_fat' => [
                ['alias' => 'Saturated Fat', 'language' => 'en'],
                ['alias' => 'Lemak Jenuh', 'language' => 'id'],
            ],

            'protein' => [
                ['alias' => 'Protein', 'language' => 'en'],
            ],

            'total_carbs' => [
                ['alias' => 'Total Carbohydrate', 'language' => 'en'],
                ['alias' => 'Total Carbohydrates', 'language' => 'en'],
                ['alias' => 'Carbohydrate', 'language' => 'en'],
                ['alias' => 'Carbohydrates', 'language' => 'en'],
                ['alias' => 'Karbohidrat Total', 'language' => 'id'],
                ['alias' => 'Karbohidrat', 'language' => 'id'],
		['alias' => 'Total Carbs', 'language' => 'en'],
		['alias' => 'Karbohidrat Total', 'language' => 'id'],
            ],

            'total_sugars' => [
                ['alias' => 'Total Sugars', 'language' => 'en'],
                ['alias' => 'Sugars', 'language' => 'en'],
                ['alias' => 'Sugar', 'language' => 'en'],
                ['alias' => 'Gula Total', 'language' => 'id'],
                ['alias' => 'Gula', 'language' => 'id'],
            ],

            'sodium' => [
                ['alias' => 'Sodium', 'language' => 'en'],
                ['alias' => 'Natrium', 'language' => 'id'],
		['alias' => 'Garam (Natrium)', 'language' => 'id'],
            ],
        ];

        foreach ($aliases as $nutrientCode => $items) {
            $nutrientId = DB::table('nutrients')
                ->where('code', $nutrientCode)
                ->value('id');

            if (!$nutrientId) {
                throw new \RuntimeException(
                    "Nutrient '{$nutrientCode}' belum tersedia. Jalankan NutrientSeeder terlebih dahulu."
                );
            }

            foreach ($items as $item) {
                DB::table('nutrient_aliases')->updateOrInsert(
                    [
                        'nutrient_id' => $nutrientId,
                        'alias' => $item['alias'],
                    ],
                    [
                        'language' => $item['language'],
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]
                );
            }
        }
    }
}
