import {
    ArrowLeft,
    ChartNoAxesColumnIncreasing,
    LoaderCircle,
    Plus,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';

import type {
    AgeRange,
    AnalysisPayload,
    NutrientRef,
    NutrientRow,
    OcrResult,
    ServingUnit,
    Sex,
    VerificationDraft,
} from '@/types/scanner';
import {
    newRowId,
    validateDraft,
    type FormErrors,
} from '@/utils/nutrition';

interface VerificationFormProps {
    draft: VerificationDraft;
    onChange: (draft: VerificationDraft) => void;
    nutrients: NutrientRef[];
    servingUnits: ServingUnit[];
    ageRange: AgeRange;
    ocr: OcrResult;
    serverError: string;
    isSubmitting: boolean;
    onSubmit: (payload: AnalysisPayload) => void;
    onBack: () => void;
}

const SEX_OPTIONS: { value: Exclude<Sex, ''>; label: string }[] = [
    { value: 'male', label: 'Laki-laki' },
    { value: 'female', label: 'Perempuan' },
];

export default function VerificationForm({
    draft,
    onChange,
    nutrients,
    servingUnits,
    ageRange,
    ocr,
    serverError,
    isSubmitting,
    onSubmit,
    onBack,
}: VerificationFormProps) {
    const [errors, setErrors] = useState<FormErrors>({ row: {} });

    const nutrientByCode = new Map(nutrients.map((item) => [item.code, item]));
    const usedCodes = new Set(draft.rows.map((row) => row.code));
    const canAddRow = draft.rows.length < nutrients.length;
    const qualityIssues = ocr.quality?.issues ?? [];

    const update = (patch: Partial<VerificationDraft>) =>
        onChange({ ...draft, ...patch });

    const updateRow = (id: string, patch: Partial<NutrientRow>) =>
        update({
            rows: draft.rows.map((row) =>
                row.id === id ? { ...row, ...patch } : row,
            ),
        });

    const removeRow = (id: string) =>
        update({ rows: draft.rows.filter((row) => row.id !== id) });

    const addRow = () => {
        const next = nutrients.find((item) => !usedCodes.has(item.code));

        if (!next) return;

        update({
            rows: [
                ...draft.rows,
                { id: newRowId(), code: next.code, value: '', hint: '' },
            ],
        });
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();

        if (isSubmitting) return;

        const result = validateDraft(draft, servingUnits, ageRange);

        setErrors(result.errors);

        if (result.payload) {
            onSubmit(result.payload);
        }
    };

    return (
        <form className="flow-panel" onSubmit={handleSubmit} noValidate>
            <header className="flow-header">
                <h2>Verifikasi Hasil Pembacaan</h2>
                <p>
                    Periksa data yang terbaca dari label. Perbaiki nilai yang
                    keliru, hapus nutrisi yang tidak sesuai, atau tambahkan
                    yang belum terbaca.
                </p>
            </header>

            {qualityIssues.length > 0 && (
                <div className="flow-notice" role="status">
                    <strong>Kualitas foto kurang optimal.</strong>
                    <ul>
                        {qualityIssues.map((issue) => (
                            <li key={issue}>{issue}</li>
                        ))}
                    </ul>
                    <span>Periksa kembali setiap nilai dengan teliti.</span>
                </div>
            )}

            <fieldset className="flow-section">
                <legend>Takaran saji</legend>

                <div className="field-grid">
                    <div className="field">
                        <label htmlFor="serving-size">Takaran saji</label>
                        <div className="field-inline">
                            <input
                                id="serving-size"
                                type="text"
                                inputMode="decimal"
                                autoComplete="off"
                                placeholder="Contoh: 30"
                                value={draft.servingSize}
                                aria-invalid={!!errors.servingSize}
                                onChange={(event) =>
                                    update({ servingSize: event.target.value })
                                }
                            />
                            <select
                                aria-label="Satuan takaran saji"
                                value={draft.servingUnit}
                                aria-invalid={!!errors.servingUnit}
                                onChange={(event) =>
                                    update({ servingUnit: event.target.value })
                                }
                            >
                                {servingUnits.map((unit) => (
                                    <option key={unit.symbol} value={unit.symbol}>
                                        {unit.symbol}
                                    </option>
                                ))}
                            </select>
                        </div>
                        {draft.servingHint && !errors.servingSize && (
                            <p className="field-hint">{draft.servingHint}</p>
                        )}
                        {(errors.servingSize || errors.servingUnit) && (
                            <p className="field-error" role="alert">
                                {errors.servingSize ?? errors.servingUnit}
                            </p>
                        )}
                    </div>

                    <div className="field">
                        <label htmlFor="servings-per-package">
                            Jumlah sajian per kemasan
                        </label>
                        <input
                            id="servings-per-package"
                            type="text"
                            inputMode="decimal"
                            autoComplete="off"
                            placeholder="Contoh: 2,5"
                            value={draft.servingsPerPackage}
                            aria-invalid={!!errors.servingsPerPackage}
                            onChange={(event) =>
                                update({
                                    servingsPerPackage: event.target.value,
                                })
                            }
                        />
                        {draft.packageHint && !errors.servingsPerPackage && (
                            <p className="field-hint">{draft.packageHint}</p>
                        )}
                        {errors.servingsPerPackage && (
                            <p className="field-error" role="alert">
                                {errors.servingsPerPackage}
                            </p>
                        )}
                    </div>
                </div>
            </fieldset>

            <fieldset className="flow-section">
                <legend>Data pengguna</legend>

                <div className="field-grid">
                    <div className="field">
                        <label htmlFor="user-age">Umur (tahun)</label>
                        <input
                            id="user-age"
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            placeholder={`${ageRange.min} sampai ${ageRange.max}`}
                            value={draft.age}
                            aria-invalid={!!errors.age}
                            onChange={(event) =>
                                update({ age: event.target.value })
                            }
                        />
                        {errors.age && (
                            <p className="field-error" role="alert">
                                {errors.age}
                            </p>
                        )}
                    </div>

                    <div className="field">
                        <span className="field-label" id="sex-label">
                            Jenis kelamin
                        </span>
                        <div
                            className="choice-group"
                            role="radiogroup"
                            aria-labelledby="sex-label"
                        >
                            {SEX_OPTIONS.map((option) => (
                                <label className="choice-chip" key={option.value}>
                                    <input
                                        type="radio"
                                        name="sex"
                                        value={option.value}
                                        checked={draft.sex === option.value}
                                        onChange={() =>
                                            update({ sex: option.value })
                                        }
                                    />
                                    <span>{option.label}</span>
                                </label>
                            ))}
                        </div>
                        {errors.sex && (
                            <p className="field-error" role="alert">
                                {errors.sex}
                            </p>
                        )}
                    </div>
                </div>
            </fieldset>

            <fieldset className="flow-section">
                <legend>Kandungan gizi per sajian</legend>

                {draft.rows.length > 0 && (
                    <div className="nutrient-head" aria-hidden="true">
                        <span>Nama gizi</span>
                        <span>Nilai</span>
                        <span />
                    </div>
                )}

                <ul className="nutrient-list">
                    {draft.rows.map((row, index) => {
                        const rowErrors = errors.row[row.id];
                        const unit = nutrientByCode.get(row.code)?.unit;

                        return (
                            <li className="nutrient-row" key={row.id}>
                                <div className="nutrient-cell">
                                    <select
                                        aria-label={`Nama gizi baris ${index + 1}`}
                                        value={row.code}
                                        aria-invalid={!!rowErrors?.code}
                                        onChange={(event) =>
                                            updateRow(row.id, {
                                                code: event.target.value,
                                            })
                                        }
                                    >
                                        {row.code === '' && (
                                            <option value="">Pilih nutrisi</option>
                                        )}
                                        {nutrients
                                            .filter(
                                                (item) =>
                                                    item.code === row.code ||
                                                    !usedCodes.has(item.code),
                                            )
                                            .map((item) => (
                                                <option
                                                    key={item.code}
                                                    value={item.code}
                                                >
                                                    {item.name}
                                                </option>
                                            ))}
                                    </select>
                                </div>

                                <div className="nutrient-cell">
                                    <div className="field-inline field-suffix">
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            autoComplete="off"
                                            aria-label={`Nilai gizi baris ${index + 1}`}
                                            placeholder="0"
                                            value={row.value}
                                            aria-invalid={!!rowErrors?.value}
                                            onChange={(event) =>
                                                updateRow(row.id, {
                                                    value: event.target.value,
                                                    hint: '',
                                                })
                                            }
                                        />
                                        <span className="unit-tag">
                                            {unit ?? '-'}
                                        </span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    className="icon-button"
                                    onClick={() => removeRow(row.id)}
                                    aria-label={`Hapus baris ${index + 1}`}
                                >
                                    <Trash2 size={18} />
                                </button>

                                {(row.hint ||
                                    rowErrors?.code ||
                                    rowErrors?.value) && (
                                    <div className="nutrient-note">
                                        {rowErrors?.code || rowErrors?.value ? (
                                            <p className="field-error" role="alert">
                                                {rowErrors.code ?? rowErrors.value}
                                            </p>
                                        ) : (
                                            <p className="field-hint">
                                                {row.hint}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>

                {draft.rows.length === 0 && (
                    <p className="field-hint">
                        Belum ada nutrisi yang terbaca. Tambahkan secara
                        manual.
                    </p>
                )}

                {errors.rows && (
                    <p className="field-error" role="alert">
                        {errors.rows}
                    </p>
                )}

                <button
                    type="button"
                    className="add-row-button"
                    onClick={addRow}
                    disabled={!canAddRow}
                >
                    <Plus size={18} />
                    Tambah nutrisi
                </button>
            </fieldset>

            <details className="ocr-raw">
                <summary>Lihat teks hasil OCR</summary>
                <pre>{ocr.text || 'Tidak ada teks yang terbaca.'}</pre>
            </details>

            {serverError && (
                <p className="upload-error" role="alert">
                    {serverError}
                </p>
            )}

            <div className="upload-actions flow-actions">
                <button
                    type="button"
                    className="secondary-upload-button"
                    onClick={onBack}
                    disabled={isSubmitting}
                >
                    <ArrowLeft size={19} />
                    Kembali ke Gambar
                </button>

                <button
                    type="submit"
                    className="primary-upload-button"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <>
                            <LoaderCircle size={19} className="animate-spin" />
                            Menganalisis...
                        </>
                    ) : (
                        <>
                            <ChartNoAxesColumnIncreasing size={19} />
                            Analisis Gizi
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}
