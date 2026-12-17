<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class NutritionAnalysisRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'age' => [
                'required',
                'integer',
                'min:'.config('nutrition.age.min'),
                'max:'.config('nutrition.age.max'),
            ],
            'sex' => ['required', Rule::in(['male', 'female'])],

            'serving_size' => ['required', 'numeric', 'gt:0', 'max:100000'],
            'serving_unit' => ['required', Rule::in(config('nutrition.serving_units'))],
            'servings_per_package' => ['required', 'numeric', 'gt:0', 'max:10000'],

            'nutrients' => ['required', 'array', 'min:1', 'max:20'],
            'nutrients.*.code' => [
                'required',
                'string',
                'distinct',
                'exists:nutrients,code',
            ],
            'nutrients.*.value' => ['required', 'numeric', 'min:0', 'max:1000000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'age.required' => 'Umur wajib diisi.',
            'age.integer' => 'Umur harus berupa bilangan bulat.',
            'age.min' => 'Umur minimal :min tahun.',
            'age.max' => 'Umur maksimal :max tahun.',
            'sex.required' => 'Jenis kelamin wajib dipilih.',
            'sex.in' => 'Jenis kelamin tidak valid.',
            'serving_size.required' => 'Takaran saji wajib diisi.',
            'serving_size.numeric' => 'Takaran saji harus berupa angka.',
            'serving_size.gt' => 'Takaran saji harus lebih dari 0.',
            'serving_unit.required' => 'Satuan takaran saji wajib dipilih.',
            'serving_unit.in' => 'Satuan takaran saji tidak valid.',
            'servings_per_package.required' => 'Jumlah sajian per kemasan wajib diisi.',
            'servings_per_package.numeric' => 'Jumlah sajian per kemasan harus berupa angka.',
            'servings_per_package.gt' => 'Jumlah sajian per kemasan harus lebih dari 0.',
            'nutrients.required' => 'Tambahkan minimal satu nutrisi.',
            'nutrients.min' => 'Tambahkan minimal satu nutrisi.',
            'nutrients.*.code.required' => 'Nama nutrisi wajib dipilih.',
            'nutrients.*.code.distinct' => 'Ada nutrisi yang dipilih lebih dari sekali.',
            'nutrients.*.code.exists' => 'Nutrisi tidak dikenal.',
            'nutrients.*.value.required' => 'Nilai nutrisi wajib diisi.',
            'nutrients.*.value.numeric' => 'Nilai nutrisi harus berupa angka.',
            'nutrients.*.value.min' => 'Nilai nutrisi tidak boleh negatif.',
        ];
    }
}
