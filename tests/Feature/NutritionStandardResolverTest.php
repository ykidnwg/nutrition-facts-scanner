<?php

use App\Services\NutritionStandardResolver;
use Database\Seeders\DatabaseSeeder;
use InvalidArgumentException;

beforeEach(function () {
    $this->seed(DatabaseSeeder::class);

    $this->resolver = app(NutritionStandardResolver::class);
});

it('resolves nutrition standards for adult male', function () {
    $result = $this->resolver->resolve(25, 'male');

    expect($result['akg']['energy']->reference_value)->toEqual('2650.00')
        ->and($result['akg']['protein']->reference_value)->toEqual('65.00')
        ->and($result['sugar']['total_sugars']->reference_value)->toEqual('50.00');
});

it('resolves child standards regardless of sex', function () {
    $result = $this->resolver->resolve(5, 'male');

    expect($result['akg']['energy']->reference_value)->toEqual('1400.00')
        ->and($result['sugar']['total_sugars']->reference_value)->toEqual('31.25');
});

it('resolves female standards correctly', function () {
    $result = $this->resolver->resolve(13, 'female');

    expect($result['akg']['energy']->reference_value)->toEqual('2050.00')
        ->and($result['sugar']['total_sugars']->reference_value)->toEqual('50.00');
});

it('resolves the age boundary at 81 years', function () {
    $result = $this->resolver->resolve(81, 'male');

    expect($result['akg']['energy']->reference_value)->toEqual('1600.00');
});

it('rejects users below 5 years old', function () {
    $this->resolver->resolve(4, 'male');
})->throws(InvalidArgumentException::class);

it('rejects invalid sex', function () {
    $this->resolver->resolve(25, 'other');
})->throws(InvalidArgumentException::class);
