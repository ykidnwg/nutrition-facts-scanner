import { Pencil, RotateCcw } from 'lucide-react';

import type { AnalysisData, AnalysisItem, Level, Measure } from '@/types/scanner';
import { formatNumber } from '@/utils/nutrition';

interface AnalysisResultProps {
    data: AnalysisData;
    onEdit: () => void;
    onReset: () => void;
}

type Tone = 'good' | 'warn' | 'bad' | 'neutral';

const LEVEL_LABEL: Record<Level, string> = {
    low: 'Rendah',
    medium: 'Sedang',
    high: 'Tinggi',
};

const SEX_LABEL = { male: 'Laki-laki', female: 'Perempuan' } as const;

/** Nutrisi yang dibatasi: rendah = baik, tinggi = perlu diwaspadai. */
function toneFor(item: AnalysisItem, level: Level | null): Tone {
    if (!level || !item.is_limit) return 'neutral';

    return level === 'low' ? 'good' : level === 'medium' ? 'warn' : 'bad';
}

function AnalysisPanel({
    title,
    caption,
    kind,
    items,
}: {
    title: string;
    caption: string;
    kind: 'per_serving' | 'per_package';
    items: AnalysisItem[];
}) {
    return (
        <section className="analysis-panel" aria-label={title}>
            <header>
                <h3>{title}</h3>
                <p>{caption}</p>
            </header>

            <ul className="analysis-list">
                {items.map((item) => {
                    const measure: Measure = item[kind];
                    const tone = toneFor(item, measure.level);
                    const percent = measure.percent;

                    return (
                        <li className="analysis-item" key={item.code}>
                            <div className="analysis-item-head">
                                <span className="analysis-name">{item.name}</span>
                                {measure.level ? (
                                    <span className={`level-badge tone-${tone}`}>
                                        {LEVEL_LABEL[measure.level]}
                                    </span>
                                ) : (
                                    <span className="level-badge tone-none">
                                        Tanpa acuan
                                    </span>
                                )}
                            </div>

                            <p className="analysis-amount">
                                <strong>
                                    {formatNumber(measure.amount)} {item.unit}
                                </strong>
                                {percent !== null && item.reference && (
                                    <span>
                                        {' '}
                                        = {formatNumber(percent, 1)}% dari acuan
                                        harian ({formatNumber(item.reference.value)}{' '}
                                        {item.reference.unit})
                                    </span>
                                )}
                                {percent === null && (
                                    <span>
                                        {' '}
                                        Belum ada acuan harian untuk nutrisi ini.
                                    </span>
                                )}
                            </p>

                            {percent !== null && (
                                <div
                                    className="analysis-bar"
                                    role="img"
                                    aria-label={`${formatNumber(percent, 1)} persen dari acuan harian`}
                                >
                                    <span
                                        className={`tone-${tone}`}
                                        style={{
                                            width: `${Math.min(100, percent)}%`,
                                        }}
                                    />
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

export default function AnalysisResult({
    data,
    onEdit,
    onReset,
}: AnalysisResultProps) {
    const { profile, serving, thresholds, results } = data;

    const sources = Array.from(
        new Set(
            results
                .map((item) => item.reference?.source)
                .filter((source): source is string => !!source),
        ),
    );

    return (
        <div className="flow-panel">
            <header className="flow-header">
                <h2>Hasil Analisis Gizi</h2>
                <p>
                    Untuk {SEX_LABEL[profile.sex].toLowerCase()} usia{' '}
                    {profile.age} tahun. Takaran saji {formatNumber(serving.size)}{' '}
                    {serving.unit}, {formatNumber(serving.per_package)} sajian
                    per kemasan.
                </p>
            </header>

            <div className="analysis-grid">
                <AnalysisPanel
                    title="Per Sajian"
                    caption={`1 sajian (${formatNumber(serving.size)} ${serving.unit})`}
                    kind="per_serving"
                    items={results}
                />
                <AnalysisPanel
                    title="Per Kemasan"
                    caption={`${formatNumber(serving.per_package)} sajian (${formatNumber(
                        serving.size * serving.per_package,
                    )} ${serving.unit})`}
                    kind="per_package"
                    items={results}
                />
            </div>

            <p className="analysis-legend">
                Rendah: {formatNumber(thresholds.low_max)}% atau kurang dari
                acuan harian. Tinggi: {formatNumber(thresholds.high_min)}% atau
                lebih. Sedang: di antaranya.
                {sources.length > 0 && <> Acuan: {sources.join(' dan ')}.</>}{' '}
                Hasil ini hanya gambaran umum, bukan pengganti saran dokter atau
                ahli gizi.
            </p>

            <div className="upload-actions flow-actions">
                <button
                    type="button"
                    className="secondary-upload-button"
                    onClick={onEdit}
                >
                    <Pencil size={19} />
                    Ubah Verifikasi
                </button>

                <button
                    type="button"
                    className="primary-upload-button"
                    onClick={onReset}
                >
                    <RotateCcw size={19} />
                    Scan Label Lain
                </button>
            </div>
        </div>
    );
}
