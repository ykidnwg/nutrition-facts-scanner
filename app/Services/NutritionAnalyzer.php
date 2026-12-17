<?php

namespace App\Services;

use App\Models\Nutrient;

class NutritionAnalyzer
{
    public function __construct(
        private readonly NutritionStandardResolver $resolver,
    ) {}

    /**
     * Analisis nilai gizi yang sudah diverifikasi pengguna.
     *
     * Nilai gizi pada label dianggap PER SAJIAN. Nilai per kemasan
     * dihitung dari nilai per sajian x jumlah sajian per kemasan.
     *
     * @param  array<int, array{code: string, value: float|int}>  $items
     * @return array<string, mixed>
     *
     * @throws \InvalidArgumentException jika umur / jenis kelamin tidak punya acuan
     */
    public function analyze(
        int $age,
        string $sex,
        float $servingSize,
        string $servingUnit,
        float $servingsPerPackage,
        array $items,
    ): array {
        $standards = $this->resolver->resolve($age, $sex);

        $nutrients = Nutrient::query()
            ->whereIn('code', array_column($items, 'code'))
            ->get()
            ->keyBy('code');

        $results = [];

        foreach ($items as $item) {
            $nutrient = $nutrients[$item['code']] ?? null;

            if (! $nutrient) {
                continue;
            }

            $reference = $this->findReference($item['code'], $standards);
            $value = (float) $item['value'];

            $results[] = [
                'code' => $nutrient->code,
                'name' => $nutrient->name,
                'unit' => $reference['unit'] ?? $this->fallbackUnit($nutrient->code),
                'is_limit' => in_array(
                    $nutrient->code,
                    config('nutrition.limit_nutrients', []),
                    true
                ),
                'reference' => $reference,
                'per_serving' => $this->measure($value, $reference),
                'per_package' => $this->measure(
                    $value * $servingsPerPackage,
                    $reference
                ),
            ];
        }

        return [
            'profile' => [
                'age' => $age,
                'sex' => $sex,
            ],
            'serving' => [
                'size' => $servingSize,
                'unit' => $servingUnit,
                'per_package' => $servingsPerPackage,
            ],
            'thresholds' => [
                'low_max' => (float) config('nutrition.levels.low_max'),
                'high_min' => (float) config('nutrition.levels.high_min'),
            ],
            'results' => $results,
        ];
    }

    /**
     * Cari acuan untuk satu nutrisi. Gula memakai acuan gula harian,
     * nutrisi lain memakai AKG. Lemak jenuh belum punya acuan di database.
     *
     * @return array<string, mixed>|null
     */
    private function findReference(string $code, array $standards): ?array
    {
        $row = null;
        $source = null;

        if ($code === 'total_sugars') {
            $row = $standards['sugar'][$code] ?? null;
            $source = 'Acuan gula harian (KlikDokter)';
        }

        if (! $row) {
            $row = $standards['akg'][$code] ?? null;
            $source = 'AKG 2019 (Kemenkes RI)';
        }

        if (! $row) {
            return null;
        }

        return [
            'value' => (float) $row->reference_value,
            'unit' => $row->unit,
            'source' => $source,
            'comparison_type' => $row->comparison_type,
        ];
    }

    /**
     * @return array{amount: float, percent: float|null, level: string|null}
     */
    private function measure(float $amount, ?array $reference): array
    {
        if (! $reference || $reference['value'] <= 0) {
            return [
                'amount' => round($amount, 2),
                'percent' => null,
                'level' => null,
            ];
        }

        $percent = $amount / $reference['value'] * 100;

        return [
            'amount' => round($amount, 2),
            'percent' => round($percent, 1),
            // Dibulatkan dulu agar nilai tepat di batas (mis. 20%) tidak
            // bergeser karena pembulatan desimal floating point.
            'level' => $this->level(round($percent, 4)),
        ];
    }

    private function level(float $percent): string
    {
        if ($percent <= (float) config('nutrition.levels.low_max')) {
            return 'low';
        }

        if ($percent >= (float) config('nutrition.levels.high_min')) {
            return 'high';
        }

        return 'medium';
    }

    private function fallbackUnit(string $code): string
    {
        return match ($code) {
            'energy' => 'kcal',
            'sodium' => 'mg',
            default => 'g',
        };
    }
}
