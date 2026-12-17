<?php

use App\Services\NutritionAnalyzer;
use Database\Seeders\DatabaseSeeder;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);

    $this->analyzer = app(NutritionAnalyzer::class);
});

function analyzeAdultMale(object $test, array $items, float $perPackage = 3.0): array
{
    $result = $test->analyzer->analyze(25, 'male', 30.0, 'g', $perPackage, $items);

    return collect($result['results'])->keyBy('code')->all();
}

it('calculates percentage and level per serving and per package', function () {
    $items = analyzeAdultMale($this, [
        ['code' => 'energy', 'value' => 265],
        ['code' => 'total_sugars', 'value' => 2],
        ['code' => 'sodium', 'value' => 300],
    ]);

    // Energi: acuan 2650 kcal.
    expect($items['energy']['per_serving']['percent'])->toEqual(10.0)
        ->and($items['energy']['per_serving']['level'])->toBe('medium')
        ->and($items['energy']['per_package']['amount'])->toEqual(795.0)
        ->and($items['energy']['per_package']['percent'])->toEqual(30.0)
        ->and($items['energy']['per_package']['level'])->toBe('high')
        ->and($items['energy']['is_limit'])->toBeFalse();

    // Gula: acuan operasional 50 g.
    expect($items['total_sugars']['per_serving']['percent'])->toEqual(4.0)
        ->and($items['total_sugars']['per_serving']['level'])->toBe('low')
        ->and($items['total_sugars']['per_package']['percent'])->toEqual(12.0)
        ->and($items['total_sugars']['per_package']['level'])->toBe('medium')
        ->and($items['total_sugars']['is_limit'])->toBeTrue();

    // Natrium: acuan 1500 mg, tepat 20% dihitung tinggi.
    expect($items['sodium']['per_serving']['percent'])->toEqual(20.0)
        ->and($items['sodium']['per_serving']['level'])->toBe('high');
});

it('uses the sex and age specific reference', function () {
    $male = $this->analyzer->analyze(25, 'male', 30.0, 'g', 1.0, [
        ['code' => 'energy', 'value' => 100],
    ]);
    $female = $this->analyzer->analyze(25, 'female', 30.0, 'g', 1.0, [
        ['code' => 'energy', 'value' => 100],
    ]);

    expect($male['results'][0]['reference']['value'])->toEqual(2650.0)
        ->and($female['results'][0]['reference']['value'])->toEqual(2250.0);
});

it('supports decimal servings per package', function () {
    $items = analyzeAdultMale($this, [
        ['code' => 'total_sugars', 'value' => 10],
    ], 2.5);

    expect($items['total_sugars']['per_package']['amount'])->toEqual(25.0)
        ->and($items['total_sugars']['per_package']['percent'])->toEqual(50.0);
});

it('returns no reference for nutrients without a standard', function () {
    $items = analyzeAdultMale($this, [
        ['code' => 'saturated_fat', 'value' => 2],
    ]);

    expect($items['saturated_fat']['reference'])->toBeNull()
        ->and($items['saturated_fat']['unit'])->toBe('g')
        ->and($items['saturated_fat']['per_serving']['percent'])->toBeNull()
        ->and($items['saturated_fat']['per_serving']['level'])->toBeNull();
});

it('rejects ages below the minimum of the standards', function () {
    $this->analyzer->analyze(4, 'male', 30.0, 'g', 1.0, [
        ['code' => 'energy', 'value' => 100],
    ]);
})->throws(InvalidArgumentException::class);
