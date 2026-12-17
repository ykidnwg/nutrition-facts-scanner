<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('nutrition_standard_values', function (Blueprint $table) {
            $table->id();

            $table->foreignId('standard_id')
                ->constrained('nutrition_standards')
                ->cascadeOnDelete();

            $table->foreignId('nutrient_id')
                ->constrained('nutrients')
                ->cascadeOnDelete();

            $table->foreignId('unit_id')
                ->constrained('nutrition_units')
                ->restrictOnDelete();

            $table->foreignId('age_group_id')
                ->nullable()
                ->constrained('age_groups')
                ->restrictOnDelete();

            $table->enum('sex', ['male', 'female'])->nullable();

            $table->decimal('reference_value', 10, 2);

            $table->string('comparison_type', 50);
            $table->string('basis', 50)->default('daily');
            $table->string('population_scope', 100)->default('all_population');

            $table->timestamps();

            $table->index(
                ['standard_id', 'nutrient_id', 'age_group_id', 'sex'],
                'nutrition_values_lookup_index'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nutrition_standard_values');
    }
};
