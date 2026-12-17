<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Batas kategori rendah / sedang / tinggi
    |--------------------------------------------------------------------------
    |
    | Dihitung dari persentase kontribusi terhadap acuan harian
    | (AKG 2019 atau acuan gula operasional).
    |
    |   persen <= low_max          => rendah
    |   persen >= high_min         => tinggi
    |   di antara keduanya         => sedang
    |
    | Angka 5% dan 20% mengikuti aturan praktis %DV yang umum dipakai pada
    | label gizi (5% atau kurang = rendah, 20% atau lebih = tinggi).
    | Ubah di sini jika PRD / dosen memakai batas lain.
    |
    */
    'levels' => [
        'low_max' => 5,
        'high_min' => 20,
    ],

    /*
    |--------------------------------------------------------------------------
    | Nutrisi yang sebaiknya dibatasi
    |--------------------------------------------------------------------------
    |
    | Untuk nutrisi ini, kategori "tinggi" ditampilkan sebagai peringatan.
    | Nutrisi lain (energi, protein, karbohidrat) hanya ditampilkan netral.
    |
    */
    'limit_nutrients' => [
        'total_fat',
        'saturated_fat',
        'total_sugars',
        'sodium',
    ],

    /*
    |--------------------------------------------------------------------------
    | Satuan takaran saji yang boleh dipilih pengguna
    |--------------------------------------------------------------------------
    |
    | Diambil dari tabel nutrition_units (simbol).
    |
    */
    'serving_units' => ['g', 'mL'],

    'age' => [
        'min' => 5,
        'max' => 120,
    ],
];
