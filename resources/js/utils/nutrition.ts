import type {
    AgeRange,
    AnalysisPayload,
    NutrientRef,
    NutrientRow,
    OcrMatch,
    OcrResult,
    ServingUnit,
    VerificationDraft,
} from '@/types/scanner';

let rowCounter = 0;

export function newRowId(): string {
    rowCounter += 1;

    return `row-${rowCounter}`;
}

/**
 * Mengubah input pengguna ("2,5" atau "2.5") menjadi angka.
 * Mengembalikan null jika bukan angka desimal yang valid.
 */
export function parseDecimal(input: string): number | null {
    const text = input.trim();

    if (!/^(\d+([.,]\d*)?|[.,]\d+)$/.test(text)) {
        return null;
    }

    const value = Number(text.replace(',', '.'));

    return Number.isFinite(value) ? value : null;
}

/** Angka -> teks input dengan koma desimal, contoh 2.5 menjadi "2,5". */
export function toInputString(value: number): string {
    return String(Math.round(value * 1000) / 1000).replace('.', ',');
}

/** Format tampilan angka gaya Indonesia (1.250,5). */
export function formatNumber(value: number, maxFractionDigits = 2): string {
    return new Intl.NumberFormat('id-ID', {
        maximumFractionDigits: maxFractionDigits,
    }).format(value);
}

/**
 * Konversi satuan hasil OCR ke satuan acuan nutrisi.
 * Mengembalikan null jika satuan tidak bisa dikonversi.
 */
function convertUnit(value: number, from: string, to: string): number | null {
    const source = from.toLowerCase();
    const target = to.toLowerCase();

    if (source === target) {
        return value;
    }

    if (source === 'g' && target === 'mg') return value * 1000;
    if (source === 'mg' && target === 'g') return value / 1000;
    if (source === 'kj' && target === 'kcal') return value / 4.184;

    return null;
}

function pickMatch(matches: OcrMatch[], code: string): OcrMatch | undefined {
    const candidates = matches.filter((match) => match.code === code);

    return (
        candidates.find(
            (match) => match.status === 'matched' && match.value !== null,
        ) ?? candidates[0]
    );
}

function rowFromMatch(match: OcrMatch, nutrient: NutrientRef): NutrientRow {
    const base = { id: newRowId(), code: nutrient.code };

    if (match.status === 'ambiguous') {
        return {
            ...base,
            value: '',
            hint: 'Angka terbaca ambigu, isi manual.',
        };
    }

    if (match.status !== 'matched' || match.value === null) {
        return {
            ...base,
            value: '',
            hint: 'Nama terbaca, tetapi nilainya tidak ditemukan. Isi manual.',
        };
    }

    const ocrUnit = match.unit ?? nutrient.unit;
    const converted = convertUnit(match.value, ocrUnit, nutrient.unit);

    if (converted === null) {
        return {
            ...base,
            value: '',
            hint: `Terbaca ${toInputString(match.value)} ${ocrUnit}, satuannya tidak sesuai. Isi manual dalam ${nutrient.unit}.`,
        };
    }

    const rounded = Math.round(converted * 100) / 100;
    const wasConverted = ocrUnit.toLowerCase() !== nutrient.unit.toLowerCase();

    return {
        ...base,
        value: toInputString(rounded),
        hint: wasConverted
            ? `Terbaca ${toInputString(match.value)} ${ocrUnit}, dikonversi ke ${nutrient.unit}.`
            : '',
    };
}

/** Susun draft verifikasi awal dari hasil OCR. */
export function buildDraft(
    ocr: OcrResult,
    nutrients: NutrientRef[],
    servingUnits: ServingUnit[],
): VerificationDraft {
    const rows: NutrientRow[] = [];

    for (const nutrient of nutrients) {
        const match = pickMatch(ocr.matches, nutrient.code);

        if (match) {
            rows.push(rowFromMatch(match, nutrient));
        }
    }

    const serving = ocr.serving;
    const unitSymbols = servingUnits.map((unit) => unit.symbol);

    const servingUnit =
        serving?.unit && unitSymbols.includes(serving.unit)
            ? serving.unit
            : (unitSymbols[0] ?? 'g');

    return {
        servingSize:
            serving?.size != null ? toInputString(serving.size) : '',
        servingUnit,
        servingsPerPackage:
            serving?.per_package != null
                ? toInputString(serving.per_package)
                : '',
        servingHint:
            serving?.size != null
                ? ''
                : 'Takaran saji tidak terbaca, isi manual.',
        packageHint:
            serving?.per_package != null
                ? ''
                : 'Jumlah sajian per kemasan tidak terbaca, isi manual.',
        age: '',
        sex: '',
        rows,
    };
}

export type FormErrors = {
    servingSize?: string;
    servingUnit?: string;
    servingsPerPackage?: string;
    age?: string;
    sex?: string;
    rows?: string;
    row: Record<string, { code?: string; value?: string }>;
};

export function validateDraft(
    draft: VerificationDraft,
    servingUnits: ServingUnit[],
    ageRange: AgeRange,
): { errors: FormErrors; payload: AnalysisPayload | null } {
    const errors: FormErrors = { row: {} };

    const servingSize = parseDecimal(draft.servingSize);
    if (servingSize === null || servingSize <= 0) {
        errors.servingSize = 'Isi takaran saji dengan angka lebih dari 0.';
    }

    if (!servingUnits.some((unit) => unit.symbol === draft.servingUnit)) {
        errors.servingUnit = 'Pilih satuan takaran saji.';
    }

    const perPackage = parseDecimal(draft.servingsPerPackage);
    if (perPackage === null || perPackage <= 0) {
        errors.servingsPerPackage =
            'Isi jumlah sajian per kemasan dengan angka lebih dari 0.';
    }

    const age = /^\d+$/.test(draft.age.trim()) ? Number(draft.age) : NaN;
    if (!Number.isInteger(age) || age < ageRange.min || age > ageRange.max) {
        errors.age = `Umur harus bilangan bulat ${ageRange.min} sampai ${ageRange.max} tahun.`;
    }

    if (draft.sex === '') {
        errors.sex = 'Pilih jenis kelamin.';
    }

    if (draft.rows.length === 0) {
        errors.rows = 'Tambahkan minimal satu nutrisi.';
    }

    const seen = new Set<string>();
    const values: { code: string; value: number }[] = [];

    for (const row of draft.rows) {
        const rowErrors: { code?: string; value?: string } = {};

        if (row.code === '') {
            rowErrors.code = 'Pilih nama gizi.';
        } else if (seen.has(row.code)) {
            rowErrors.code = 'Nutrisi ini sudah dipilih di baris lain.';
        }
        seen.add(row.code);

        const value = parseDecimal(row.value);
        if (value === null) {
            rowErrors.value = 'Isi nilai dengan angka (boleh desimal).';
        } else {
            values.push({ code: row.code, value });
        }

        if (rowErrors.code || rowErrors.value) {
            errors.row[row.id] = rowErrors;
        }
    }

    const hasError =
        Object.keys(errors).some(
            (key) => key !== 'row' && errors[key as keyof FormErrors],
        ) || Object.keys(errors.row).length > 0;

    if (hasError || servingSize === null || perPackage === null) {
        return { errors, payload: null };
    }

    return {
        errors,
        payload: {
            age,
            sex: draft.sex as 'male' | 'female',
            serving_size: servingSize,
            serving_unit: draft.servingUnit,
            servings_per_package: perPackage,
            nutrients: values,
        },
    };
}
