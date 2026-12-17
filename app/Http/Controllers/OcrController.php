<?php

namespace App\Http\Controllers;

use App\Models\NutrientAlias;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class OcrController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'image' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png', 'max:10240'],
        ]);

        $image = $validated['image'];
        $ocrUrl = rtrim((string) config('ocr.url'), '/');

        if ($ocrUrl === '') {
            return response()->json([
                'success' => false,
                'message' => 'URL layanan OCR belum dikonfigurasi.',
            ], 503);
        }

        $aliases = NutrientAlias::with('nutrient:id,code')
            ->get(['id', 'nutrient_id', 'alias', 'language'])
            ->map(fn ($item) => [
                'code' => $item->nutrient->code,
                'alias' => $item->alias,
                'language' => $item->language,
            ])
            ->values()
            ->all();

        try {
            $response = Http::timeout(90)
                ->acceptJson()
                ->attach(
                    'image',
                    file_get_contents($image->getRealPath()),
                    $image->getClientOriginalName(),
                )
                ->post($ocrUrl . '/ocr', [
                    'aliases' => json_encode($aliases),
                ]);

            if (!$response->successful()) {
                Log::warning('OCR service returned an unsuccessful response.', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);

                return response()->json([
                    'success' => false,
                    'message' => 'Layanan OCR gagal memproses gambar.',
                ], 502);
            }

            $data = $response->json();

            if (
                !is_array($data) ||
                !is_int($data['alias_count'] ?? null) ||
                !is_array($data['matches'] ?? null) ||
                !is_string($data['text'] ?? null) ||
                !is_array($data['words'] ?? null) ||
                !is_array($data['image'] ?? null) ||
                !is_array($data['quality'] ?? null)
            ) {
                return response()->json([
                    'success' => false,
                    'message' => 'Format respons dari layanan OCR tidak valid.',
                ], 502);
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'text' => $data['text'],
                    'words' => $data['words'],
                    'image' => $data['image'],
                    'quality' => $data['quality'],
                    'alias_count' => $data['alias_count'],
                    'matches' => $data['matches'],
                    'serving' => is_array($data['serving'] ?? null) ? $data['serving'] : null,
                ],
            ]);
        } catch (Throwable $exception) {
            Log::error('Could not reach OCR service.', [
                'message' => $exception->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Tidak dapat menghubungi layanan OCR. Pastikan layanan Python sedang berjalan.',
            ], 503);
        }
    }
}
