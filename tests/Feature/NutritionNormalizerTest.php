<?php

use App\Models\Nutrient;
use App\Services\NutritionNormalizer;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
    $this->normalizer = app(NutritionNormalizer::class);
});

it('recognizes nutrient names using aliases', function () {
    expect($this->normalizer->find('TOTAL FAT')?->code)
        ->toBe('total_fat');

    expect($this->normalizer->find('Sodium')?->code)
        ->toBe('sodium');

    expect($this->normalizer->find('Gula Total')?->code)
        ->toBe('total_sugars');
});

it('normalizes punctuation and whitespace', function () {
    expect($this->normalizer->find('Total-Fat')?->code)
        ->toBe('total_fat');

    expect($this->normalizer->find('  gula   total  ')?->code)
        ->toBe('total_sugars');

    expect($this->normalizer->find('SODIUM:')?->code)
        ->toBe('sodium');
});

it('returns null for unknown nutrient names', function () {
    expect($this->normalizer->find('Unknown Nutrient'))
        ->toBeNull();

    expect($this->normalizer->find('Added Sugars'))
        ->toBeNull();
});

it('returns null for empty text', function () {
    expect($this->normalizer->find(''))
        ->toBeNull();

    expect($this->normalizer->find('   '))
        ->toBeNull();
});
