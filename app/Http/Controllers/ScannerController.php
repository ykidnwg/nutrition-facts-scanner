<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ScannerController extends Controller
{
    /**
     * Halaman utama scanner. Daftar nutrisi dan satuan takaran saji
     * dikirim sebagai props agar dropdown verifikasi memakai data database.
     */
    public function __invoke(): Response
    {
        $nutrientUnits = DB::table('nutrition_standard_values')
            ->join('nutrition_units', 'nutrition_standard_values.unit_id', '=', 'nutrition_units.id')
            ->select('nutrition_standard_values.nutrient_id', 'nutrition_units.symbol')
            ->distinct()
            ->pluck('nutrition_units.symbol', 'nutrition_standard_values.nutrient_id');

        $nutrients = DB::table('nutrients')
            ->orderBy('id')
            ->get(['id', 'code', 'name'])
            ->map(fn ($nutrient) => [
                'code' => $nutrient->code,
                'name' => $nutrient->name,
                // Lemak jenuh belum punya acuan di standar, satuannya gram.
                'unit' => $nutrientUnits[$nutrient->id] ?? 'g',
            ])
            ->values();

        $servingUnits = DB::table('nutrition_units')
            ->whereIn('symbol', config('nutrition.serving_units'))
            ->orderBy('id')
            ->get(['symbol', 'name'])
            ->map(fn ($unit) => [
                'symbol' => $unit->symbol,
                'name' => $unit->name,
            ])
            ->values();

        return Inertia::render('welcome', [
            'nutrients' => $nutrients,
            'servingUnits' => $servingUnits,
            'age' => config('nutrition.age'),
        ]);
    }
}
