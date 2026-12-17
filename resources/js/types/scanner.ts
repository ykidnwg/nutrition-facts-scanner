export type NutrientRef = {
    code: string;
    name: string;
    unit: string;
};

export type ServingUnit = {
    symbol: string;
    name: string;
};

export type AgeRange = {
    min: number;
    max: number;
};

export type OcrMatch = {
    code: string;
    alias: string;
    line: string;
    value: number | null;
    unit: string | null;
    status: 'matched' | 'not_found' | 'ambiguous';
};

export type OcrServing = {
    size: number | null;
    unit: string | null;
    per_package: number | null;
};

export type OcrQuality = {
    status: string;
    issues: string[];
};

export type OcrResult = {
    text: string;
    quality: OcrQuality | null;
    matches: OcrMatch[];
    serving: OcrServing | null;
};

export type NutrientRow = {
    id: string;
    code: string;
    value: string;
    hint: string;
};

export type Sex = '' | 'male' | 'female';

export type VerificationDraft = {
    servingSize: string;
    servingUnit: string;
    servingsPerPackage: string;
    servingHint: string;
    packageHint: string;
    age: string;
    sex: Sex;
    rows: NutrientRow[];
};

export type AnalysisPayload = {
    age: number;
    sex: 'male' | 'female';
    serving_size: number;
    serving_unit: string;
    servings_per_package: number;
    nutrients: { code: string; value: number }[];
};

export type Level = 'low' | 'medium' | 'high';

export type Measure = {
    amount: number;
    percent: number | null;
    level: Level | null;
};

export type AnalysisItem = {
    code: string;
    name: string;
    unit: string;
    is_limit: boolean;
    reference: {
        value: number;
        unit: string;
        source: string;
        comparison_type: string;
    } | null;
    per_serving: Measure;
    per_package: Measure;
};

export type AnalysisData = {
    profile: { age: number; sex: 'male' | 'female' };
    serving: { size: number; unit: string; per_package: number };
    thresholds: { low_max: number; high_min: number };
    results: AnalysisItem[];
};
