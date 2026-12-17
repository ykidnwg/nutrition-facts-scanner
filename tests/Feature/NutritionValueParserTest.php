<?php

use App\Services\NutritionValueParser;

beforeEach(function () {
    $this->parser = app(NutritionValueParser::class);
});

it('parses integer values', function () {
    expect($this->parser->parse('1500 mg'))
        ->toBe(['value' => 1500.0, 'unit' => 'mg']);
});

it('parses decimal values with dot or comma', function () {
    expect($this->parser->parse('0.5 g'))
        ->toBe(['value' => 0.5, 'unit' => 'g']);

    expect($this->parser->parse('1,5 g'))
        ->toBe(['value' => 1.5, 'unit' => 'g']);
});

it('normalizes supported units', function () {
    expect($this->parser->parse('120 kcal')['unit'])
        ->toBe('kcal');

    expect($this->parser->parse('8g')['unit'])
        ->toBe('g');

    expect($this->parser->parse('150 mg')['unit'])
        ->toBe('mg');

    expect($this->parser->parse('100 mcg')['unit'])
        ->toBe('mcg');

    expect($this->parser->parse('100 µg')['unit'])
        ->toBe('mcg');
});

it('rejects ambiguous thousand separators', function () {
    expect($this->parser->parse('1.500 mg'))->toBeNull();
    expect($this->parser->parse('1,500 mg'))->toBeNull();
});

it('returns null for unreadable or empty text', function () {
    expect($this->parser->parse('tidak terbaca'))->toBeNull();
    expect($this->parser->parse(''))->toBeNull();
});

it('rejects negative values', function () {
    expect($this->parser->parse('-5 g'))->toBeNull();
});
