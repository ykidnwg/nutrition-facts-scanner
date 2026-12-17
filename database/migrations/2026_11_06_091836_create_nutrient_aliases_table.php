<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('nutrient_aliases', function (Blueprint $table) {
            $table->id();

            $table->foreignId('nutrient_id')
                ->constrained('nutrients')
                ->cascadeOnDelete();

            $table->string('alias');
            $table->string('language', 10)->default('en');

            $table->timestamps();

            $table->unique(['nutrient_id', 'alias']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nutrient_aliases');
    }
};
