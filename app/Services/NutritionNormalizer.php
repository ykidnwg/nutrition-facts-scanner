<?php

namespace App\Services;

use App\Models\Nutrient;
use Illuminate\Support\Collection;

class NutritionNormalizer
{
    private Collection $aliases;

    public function __construct()
    {
        $this->aliases = Nutrient::query()
            ->with('aliases')
            ->get()
            ->flatMap(function (Nutrient $nutrient) {
                return $nutrient->aliases->map(function ($alias) use ($nutrient) {
                    return [
                        'normalized_alias' => $this->normalizeText($alias->alias),
                        'nutrient' => $nutrient,
                    ];
                });
            });
    }

    public function find(string $text): ?Nutrient
    {
        $normalizedText = $this->normalizeText($text);

        if ($normalizedText === '') {
            return null;
        }

        $match = $this->aliases->first(
            fn (array $item) => $item['normalized_alias'] === $normalizedText
        );

        return $match['nutrient'] ?? null;
    }

    private function normalizeText(string $text): string
    {
        $text = mb_strtolower(trim($text));

        $text = preg_replace('/[^\p{L}\p{N}]+/u', ' ', $text);

        return trim(preg_replace('/\s+/', ' ', $text));
    }
}
