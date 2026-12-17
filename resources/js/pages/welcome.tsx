
import { Head } from '@inertiajs/react';
import {
    ChartNoAxesColumnIncreasing,
    Moon,
    ShieldCheck,
    Sun,
    Zap,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

import UploadSection from '@/components/scanner/UploadSection';
import ImagePreview from '@/components/scanner/ImagePreview';
import ImageCropper from '@/components/scanner/ImageCropper';
import CameraModal from '@/components/scanner/CameraModal';
import VerificationForm from '@/components/scanner/VerificationForm';
import AnalysisResult from '@/components/scanner/AnalysisResult';
import { useCamera } from '@/hooks/useCamera';
import type {
    AgeRange,
    AnalysisData,
    AnalysisPayload,
    NutrientRef,
    OcrResult,
    ServingUnit,
    VerificationDraft,
} from '@/types/scanner';
import { buildDraft } from '@/utils/nutrition';

type Stage = 'upload' | 'verify' | 'result';

type WelcomeProps = {
    nutrients: NutrientRef[];
    servingUnits: ServingUnit[];
    age: AgeRange;
};

type SelectedImage = {
    file: File;
    preview: string;
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const benefits = [
    {
        title: 'Cepat & Mudah',
        description: 'Dapatkan hasil analisis dalam hitungan detik',
        icon: Zap,
        color: 'blue',
    },
    {
        title: 'Analisis Gizi',
        description: 'Lihat kandungan nutrisi dan persentase AKG',
        icon: ChartNoAxesColumnIncreasing,
        color: 'green',
    },
    {
        title: 'Saran Sehat',
        description: 'Dapatkan rekomendasi untuk pola makan lebih baik',
        icon: ShieldCheck,
        color: 'purple',
    },
];

function firstErrorMessage(result: unknown, fallback: string): string {
    if (typeof result !== 'object' || result === null) return fallback;

    const body = result as {
        message?: string;
        errors?: Record<string, string[]>;
    };

    const firstValidation = body.errors
        ? Object.values(body.errors)[0]?.[0]
        : undefined;

    return firstValidation || body.message || fallback;
}

export default function Welcome({
    nutrients = [],
    servingUnits = [],
    age = { min: 5, max: 120 },
}: WelcomeProps) {
    const cameraInputRef = useRef<HTMLInputElement>(null);
    const previousPreviewRef = useRef<string | null>(null);
    const cardRef = useRef<HTMLElement>(null);

    const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);
    const [error, setError] = useState('');
    const [cropOpen, setCropOpen] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [stage, setStage] = useState<Stage>('upload');
    const [ocrResult, setOcrResult] = useState<OcrResult | null>(null);
    const [draft, setDraft] = useState<VerificationDraft | null>(null);
    const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisError, setAnalysisError] = useState('');

    const [darkMode, setDarkMode] = useState(
        typeof document !== 'undefined' &&
            document.documentElement.classList.contains('dark'),
    );

    const {
        videoRef,
        isOpen: cameraOpen,
        error: cameraError,
        openCamera,
        stopCamera,
        capturePhoto,
    } = useCamera();

    // Menggulir ke kartu utama setiap kali tahap berganti.
    useEffect(() => {
        if (stage === 'upload') return;

        const reduceMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        cardRef.current?.scrollIntoView({
            behavior: reduceMotion ? 'auto' : 'smooth',
            block: 'start',
        });
    }, [stage]);

    const resetFlow = () => {
        setStage('upload');
        setOcrResult(null);
        setDraft(null);
        setAnalysis(null);
        setAnalysisError('');
    };

    // Membersihkan preview lama dan preview terakhir saat komponen dilepas.
    useEffect(() => {
        return () => {
            if (previousPreviewRef.current) {
                URL.revokeObjectURL(previousPreviewRef.current);
            }
        };
    }, []);

    // Mengganti gambar sekaligus mengelola Object URL.
    const updateSelectedImage = (file: File): boolean => {
        const acceptedTypes = ['image/jpeg', 'image/png'];

        if (!acceptedTypes.includes(file.type)) {
            setError('Format gambar harus JPG atau PNG.');
            return false;
        }

        if (file.size > MAX_FILE_SIZE) {
            setError('Ukuran gambar maksimal 10 MB.');
            return false;
        }

        const preview = URL.createObjectURL(file);

        if (previousPreviewRef.current) {
            URL.revokeObjectURL(previousPreviewRef.current);
        }

        previousPreviewRef.current = preview;
        setSelectedImage({ file, preview });

        resetFlow();

        setError('');

        return true;
    };

    const handleImageSelected = (file: File) => {
        updateSelectedImage(file);
    };

    const handleCameraCapture = async () => {
        const file = await capturePhoto();

        if (!file) return;

        if (updateSelectedImage(file)) {
            stopCamera();
        }
    };

    const handleCropComplete = (croppedFile: File) => {
        if (updateSelectedImage(croppedFile)) {
            setCropOpen(false);
        }
    };


    const handleProcessOcr = async () => {
        if (!selectedImage || isProcessing) return;

        setIsProcessing(true);
        setError('');
        resetFlow();

        try {
            const csrfToken = document.querySelector<HTMLMetaElement>(
                'meta[name="csrf-token"]',
            )?.content;

            if (!csrfToken) {
                throw new Error('Token keamanan tidak ditemukan.');
            }

            const formData = new FormData();
            formData.append('image', selectedImage.file);

            const response = await fetch('/ocr', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: formData,
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || 'Gagal memproses gambar.',
                );
            }

            if (typeof result.data?.text !== 'string') {
                throw new Error('Hasil OCR tidak valid.');
            }

            const ocr: OcrResult = {
                text: result.data.text,
                quality: result.data.quality ?? null,
                matches: Array.isArray(result.data.matches)
                    ? result.data.matches
                    : [],
                serving: result.data.serving ?? null,
            };

            setOcrResult(ocr);
            setDraft(buildDraft(ocr, nutrients, servingUnits));
            setStage('verify');
        } catch (exception) {
            setError(
                exception instanceof Error
                    ? exception.message
                    : 'Terjadi kesalahan saat memproses gambar.',
            );
        } finally {
            setIsProcessing(false);
        }
    };


    const handleSubmitAnalysis = async (payload: AnalysisPayload) => {
        if (isAnalyzing) return;

        setIsAnalyzing(true);
        setAnalysisError('');

        try {
            const csrfToken = document.querySelector<HTMLMetaElement>(
                'meta[name="csrf-token"]',
            )?.content;

            if (!csrfToken) {
                throw new Error('Token keamanan tidak ditemukan.');
            }

            const response = await fetch('/analysis', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json().catch(() => null);

            if (!response.ok || !result?.success) {
                throw new Error(
                    firstErrorMessage(result, 'Gagal menganalisis data gizi.'),
                );
            }

            setAnalysis(result.data as AnalysisData);
            setStage('result');
        } catch (exception) {
            setAnalysisError(
                exception instanceof Error
                    ? exception.message
                    : 'Terjadi kesalahan saat menganalisis data gizi.',
            );
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleRemoveImage = () => {
        if (previousPreviewRef.current) {
            URL.revokeObjectURL(previousPreviewRef.current);
            previousPreviewRef.current = null;
        }

        setSelectedImage(null);
        resetFlow();
        setError('');
        setCropOpen(false);

        if (cameraInputRef.current) {
            cameraInputRef.current.value = '';
        }
    };

    const handleFallbackCamera = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const file = event.target.files?.[0];

        if (file) {
            updateSelectedImage(file);
        }

        event.target.value = '';
    };

    const toggleTheme = () => {
        const nextMode = !darkMode;

        setDarkMode(nextMode);
        document.documentElement.classList.toggle('dark', nextMode);
    };

    return (
        <>
            <Head title="Nutrition Facts Scanner" />

            <main className="scanner-home min-h-screen overflow-hidden">
                <header className="scanner-header">
                    <a
                        href="/"
                        className="scanner-brand"
                        aria-label="Nutrition Facts Scanner home"
                    >
                        <span className="brand-mark" aria-hidden="true">
                            <svg viewBox="0 0 48 48" fill="none">
                                <path
                                    d="M41.5 5.5C25.8 5.8 11.1 11.1 7.1 23.2 4.6 30.8 8.5 39.1 16.2 41.3 28.8 44.9 40.8 31.1 41.5 5.5Z"
                                    fill="currentColor"
                                />
                                <path
                                    d="M11 12.5C17.5 19.2 21.8 27.4 23.4 38M22.8 28.2C27.1 21.7 32.5 16.9 39.3 12.8"
                                    stroke="white"
                                    strokeWidth="2.4"
                                    strokeLinecap="round"
                                />
                            </svg>
                        </span>
                        <span>Nutrition Facts Scanner</span>
                    </a>

                    <button
                        type="button"
                        className="theme-toggle"
                        onClick={toggleTheme}
                        aria-label={
                            darkMode
                                ? 'Aktifkan mode terang'
                                : 'Aktifkan mode gelap'
                        }
                    >
                        {darkMode ? <Moon size={19} /> : <Sun size={20} />}
                    </button>
                </header>

                <div className="scanner-content">
                    <section
                        className={`hero-section${stage === 'upload' ? '' : ' hero-compact'}`}
                        aria-labelledby="hero-title"
                    >
                        <div className="hero-copy">
                            <h1 id="hero-title">
                                Nutrition Facts
                                <span>Scanner</span>
                            </h1>

                            <p>
                                Pindai label nutrisi pada kemasan makanan,
                                <br className="desktop-break" /> dan dapatkan
                                analisis gizi dengan mudah.
                            </p>
                        </div>

                        <div className="hero-decoration" aria-hidden="true">
                            <span className="hero-blob hero-blob-one" />
                            <span className="hero-blob hero-blob-two" />
                        </div>
                    </section>

                    <section
                        ref={cardRef}
                        className="upload-card"
                        aria-label="Unggah foto label nutrisi"
                    >
                        {stage === 'upload' && (
                        <div className="upload-card-inner">
                            {selectedImage ? (
                                <ImagePreview
                                    imageSrc={selectedImage.preview}
                                    fileName={selectedImage.file.name}
                                    onCrop={() => setCropOpen(true)}
                                    onChangeImage={() =>
                                        document
                                            .getElementById('scanner-file-input')
                                            ?.click()
                                    }
                                    onRemove={handleRemoveImage}
                                    onProcess={handleProcessOcr}
                                    isProcessing={isProcessing}
                                />
                            ) : (
                                <UploadSection
                                    onImageSelected={handleImageSelected}
                                    onOpenCamera={openCamera}
                                />
                            )}
                        </div>
                        )}

                        {stage === 'verify' && ocrResult && draft && (
                            <VerificationForm
                                draft={draft}
                                onChange={setDraft}
                                nutrients={nutrients}
                                servingUnits={servingUnits}
                                ageRange={age}
                                ocr={ocrResult}
                                serverError={analysisError}
                                isSubmitting={isAnalyzing}
                                onSubmit={handleSubmitAnalysis}
                                onBack={() => {
                                    setAnalysisError('');
                                    setStage('upload');
                                }}
                            />
                        )}

                        {stage === 'result' && analysis && (
                            <AnalysisResult
                                data={analysis}
                                onEdit={() => setStage('verify')}
                                onReset={handleRemoveImage}
                            />
                        )}

                        {stage === 'upload' && error && (
                            <p className="upload-error" role="alert">
                                {error}
                            </p>
                        )}

                        {cameraError && (
                            <div className="upload-error" role="alert">
                                <p>{cameraError}</p>

                                <button
                                    type="button"
                                    className="secondary-upload-button mt-3"
                                    onClick={() => cameraInputRef.current?.click()}
                                >
                                    Gunakan Kamera Perangkat
                                </button>
                            </div>
                        )}

                        <input
                            id="scanner-file-input"
                            type="file"
                            accept="image/jpeg,image/png"
                            className="hidden"
                            onChange={(event) => {
                                const file = event.target.files?.[0];

                                if (file) {
                                    if (!['image/jpeg', 'image/png'].includes(file.type)) {
                                        setError('Format gambar harus JPG atau PNG.');
                                    } else if (file.size > MAX_FILE_SIZE) {
                                        setError('Ukuran gambar maksimal 10 MB.');
                                    } else {
                                        handleImageSelected(file);
                                    }
                                }

                                event.target.value = '';
                            }}
                        />

                        <input
                            ref={cameraInputRef}
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            onChange={handleFallbackCamera}
                        />
                    </section>

                    <section
                        className="benefits-section"
                        aria-label="Keunggulan Nutrition Facts Scanner"
                    >
                        {benefits.map(
                            ({ title, description, icon: Icon, color }) => (
                                <article className="benefit-item" key={title}>
                                    <div
                                        className={`benefit-icon benefit-icon-${color}`}
                                    >
                                        <Icon size={34} strokeWidth={2.8} />
                                    </div>

                                    <h3>{title}</h3>
                                    <p>{description}</p>
                                </article>
                            ),
                        )}
                    </section>
                </div>

                <div className="bottom-wave" aria-hidden="true" />
            </main>

            {cameraOpen && (
                <CameraModal
                    videoRef={videoRef}
                    error={cameraError}
                    onClose={stopCamera}
                    onCapture={handleCameraCapture}
                    onRetry={openCamera}
                />
            )}

            {cropOpen && selectedImage && (
                <ImageCropper
                    imageSrc={selectedImage.preview}
                    onCancel={() => setCropOpen(false)}
                    onCropComplete={handleCropComplete}
                />
            )}
        </>
    );
}
