<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('age_groups', function (Blueprint $table) {
            $table->id();

            $table->foreignId('standard_id')
                ->constrained('nutrition_standards')
                ->cascadeOnDelete();

            $table->string('name');
            $table->unsignedTinyInteger('min_age_years');
            $table->unsignedTinyInteger('max_age_years')->nullable();

            $table->timestamps();

            $table->unique(
                ['standard_id', 'min_age_years', 'max_age_years'],
                'age_groups_standard_age_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('age_groups');
    }
};
