<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class NutritionStandardSeeder extends Seeder
{
    public function run(): void
    {
        $standards = [
            [
                'code' => 'AKG_2019',
                'name' => 'Angka Kecukupan Gizi (AKG) 2019',
                'source_organization' => 'Kementerian Kesehatan Republik Indonesia',
                'publication_year' => 2019,
                'source_url' => null,
                'notes' => 'Mengacu pada Permenkes No. 28 Tahun 2019 tentang Angka Kecukupan Gizi yang Dianjurkan untuk Masyarakat Indonesia.',
            ],
            [
                'code' => 'SUGAR_CLICKDOKTER',
                'name' => 'Acuan Operasional Gula Harian',
                'source_organization' => 'KlikDokter',
                'publication_year' => null,
                'source_url' => 'https://www.klikdokter.com/info-sehat/diabetes/menilik-kebutuhan-gula-harian-berdasarkan-usia',
                'notes' => 'Acuan operasional aplikasi berdasarkan kelompok umur. Untuk usia 10–18 tahun digunakan 50 gram sebagai penyederhanaan aplikasi. Nilai ini bukan batas resmi universal konsumsi gula total.',
            ],
        ];

        foreach ($standards as $standard) {
            DB::table('nutrition_standards')->updateOrInsert(
                ['code' => $standard['code']],
                [
                    'name' => $standard['name'],
                    'source_organization' => $standard['source_organization'],
                    'publication_year' => $standard['publication_year'],
                    'source_url' => $standard['source_url'],
                    'notes' => $standard['notes'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }
    }
}
