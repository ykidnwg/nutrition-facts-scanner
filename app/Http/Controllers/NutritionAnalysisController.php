<?php

namespace App\Http\Controllers;

use App\Http\Requests\NutritionAnalysisRequest;
use App\Services\NutritionAnalyzer;
use Illuminate\Http\JsonResponse;
use InvalidArgumentException;

class NutritionAnalysisController extends Controller
{
    public function __invoke(
        NutritionAnalysisRequest $request,
        NutritionAnalyzer $analyzer,
    ): JsonResponse {
        $data = $request->validated();

        try {
            $analysis = $analyzer->analyze(
                age: (int) $data['age'],
                sex: $data['sex'],
                servingSize: (float) $data['serving_size'],
                servingUnit: $data['serving_unit'],
                servingsPerPackage: (float) $data['servings_per_package'],
                items: $data['nutrients'],
            );
        } catch (InvalidArgumentException $exception) {
            return response()->json([
                'success' => false,
                'message' => $exception->getMessage(),
            ], 422);
        }

        return response()->json([
            'success' => true,
            'data' => $analysis,
        ]);
    }
}
