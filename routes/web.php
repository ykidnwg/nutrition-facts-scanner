<?php

use App\Http\Controllers\NutritionAnalysisController;
use App\Http\Controllers\OcrController;
use App\Http\Controllers\ScannerController;
use Illuminate\Support\Facades\Route;

Route::get('/', ScannerController::class)->name('home');
Route::post('/ocr', OcrController::class)->name('ocr.process');
Route::post('/analysis', NutritionAnalysisController::class)->name('analysis.process');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';
