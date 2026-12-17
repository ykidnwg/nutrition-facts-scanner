<?php

use App\Services\NutritionUnitValidator;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
    $this->validator = app(NutritionUnitValidator::class);
});

it('accepts the correct unit for each nutrient', function () {
    expect($this->validator->validate('energy', 'kcal'))->toBeTrue();
    expect($this->validator->validate('total_fat', 'g'))->toBeTrue();
    expect($this->validator->validate('saturated_fat', 'g'))->toBeTrue();
    expect($this->validator->validate('protein', 'g'))->toBeTrue();
    expect($this->validator->validate('total_carbs', 'g'))->toBeTrue();
    expect($this->validator->validate('total_sugars', 'g'))->toBeTrue();
    expect($this->validator->validate('sodium', 'mg'))->toBeTrue();
});

it('rejects incorrect units', function () {
    expect($this->validator->validate('sodium', 'g'))->toBeFalse();
    expect($this->validator->validate('energy', 'g'))->toBeFalse();
    expect($this->validator->validate('protein', 'mg'))->toBeFalse();
});

it('rejects unknown nutrient codes', function () {
    expect($this->validator->validate('unknown', 'g'))->toBeFalse();
});

it('ignores letter case and surrounding whitespace', function () {
    expect($this->validator->validate('total_fat', ' G '))->toBeTrue();
    expect($this->validator->validate('sodium', 'MG'))->toBeTrue();
});
