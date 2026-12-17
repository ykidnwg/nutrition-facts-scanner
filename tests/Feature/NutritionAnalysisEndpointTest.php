<?php

use Database\Seeders\DatabaseSeeder;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);
});

function analysisPayload(array $overrides = []): array
{
    return array_merge([
        'age' => 20,
        'sex' => 'male',
        'serving_size' => 30,
        'serving_unit' => 'g',
        'servings_per_package' => 2.5,
        'nutrients' => [
            ['code' => 'energy', 'value' => 120.5],
            ['code' => 'total_sugars', 'value' => 12],
        ],
    ], $overrides);
}

it('returns the analysis for a valid verification', function () {
    $response = $this->postJson('/analysis', analysisPayload());

    $response->assertOk()
        ->assertJsonPath('success', true)
        ->assertJsonPath('data.serving.per_package', 2.5)
        ->assertJsonCount(2, 'data.results')
        ->assertJsonStructure([
            'data' => [
                'profile' => ['age', 'sex'],
                'serving' => ['size', 'unit', 'per_package'],
                'thresholds' => ['low_max', 'high_min'],
                'results' => [[
                    'code', 'name', 'unit', 'is_limit', 'reference',
                    'per_serving' => ['amount', 'percent', 'level'],
                    'per_package' => ['amount', 'percent', 'level'],
                ]],
            ],
        ]);
});

it('validates the verification form', function (array $overrides, string $field) {
    $this->postJson('/analysis', analysisPayload($overrides))
        ->assertUnprocessable()
        ->assertJsonValidationErrors($field);
})->with([
    'age below minimum' => [['age' => 4], 'age'],
    'missing sex' => [['sex' => null], 'sex'],
    'invalid sex' => [['sex' => 'other'], 'sex'],
    'zero serving size' => [['serving_size' => 0], 'serving_size'],
    'invalid serving unit' => [['serving_unit' => 'kg'], 'serving_unit'],
    'zero servings per package' => [['servings_per_package' => 0], 'servings_per_package'],
    'no nutrients' => [['nutrients' => []], 'nutrients'],
    'unknown nutrient' => [['nutrients' => [['code' => 'unknown', 'value' => 1]]], 'nutrients.0.code'],
    'negative value' => [['nutrients' => [['code' => 'energy', 'value' => -1]]], 'nutrients.0.value'],
    'duplicate nutrient' => [[
        'nutrients' => [
            ['code' => 'energy', 'value' => 1],
            ['code' => 'energy', 'value' => 2],
        ],
    ], 'nutrients.0.code'],
]);

it('shares nutrient and serving unit options with the home page', function () {
    $this->get('/')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('welcome')
            ->has('nutrients', 7)
            ->has('servingUnits', 2)
            ->where('nutrients.0.code', 'energy')
            ->where('nutrients.0.unit', 'kcal')
        );
});
