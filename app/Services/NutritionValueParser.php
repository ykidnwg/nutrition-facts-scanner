<?php

namespace App\Services;

class NutritionValueParser
{
    public function parse(string $text): ?array
    {
        $text = trim($text);

        if ($text === '') {
            return null;
        }

        $pattern = '/(?<![\d.,-])(\d+(?:[.,]\d+)?)\s*(kcal|mg|mcg|µg|ug|g)\b/i';

        if (! preg_match($pattern, $text, $matches)) {
            return null;
        }

        $number = $matches[1];

        // Tolak angka yang berpotensi menggunakan pemisah ribuan.
        if (preg_match('/[.,]\d{3}$/', $number)) {
            return null;
        }

        $value = (float) str_replace(',', '.', $number);

        $unit = strtolower($matches[2]);

        if ($unit === 'µg' || $unit === 'ug') {
            $unit = 'mcg';
        }

        return [
            'value' => $value,
            'unit' => $unit,
        ];
    }
}
