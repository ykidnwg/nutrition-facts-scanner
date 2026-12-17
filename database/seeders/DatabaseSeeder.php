<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            NutrientSeeder::class,
            NutrientAliasSeeder::class,
            NutritionUnitSeeder::class,
            NutritionStandardSeeder::class,
            AgeGroupSeeder::class,
            NutritionStandardValueSeeder::class,
        ]);
    }
}
