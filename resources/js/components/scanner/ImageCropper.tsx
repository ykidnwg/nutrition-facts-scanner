
import { useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { X, ZoomIn, ZoomOut, Crop } from 'lucide-react';
import { getCroppedImage } from '@/utils/image';

interface ImageCropperProps {
    imageSrc: string;
    onCancel: () => void;
    onCropComplete: (file: File) => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const aspectOptions = [
    { label: 'Portrait', value: 3 / 4 },
    { label: 'Landscape', value: 4 / 3 },
    { label: 'Persegi', value: 1 },
];

export default function ImageCropper({
    imageSrc,
    onCancel,
    onCropComplete,
}: ImageCropperProps) {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [aspect, setAspect] = useState(3 / 4);
    const [croppedAreaPixels, setCroppedAreaPixels] =
        useState<Area | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');

    const handleCropComplete = (
        _croppedArea: Area,
        croppedAreaPixels: Area,
    ) => {
        setCroppedAreaPixels(croppedAreaPixels);
    };

    const handleSaveCrop = async () => {
        if (!croppedAreaPixels) return;

        try {
            setIsProcessing(true);
            setError('');

            const croppedFile = await getCroppedImage(
                imageSrc,
                croppedAreaPixels,
            );

            if (croppedFile.size > MAX_FILE_SIZE) {
                setError('Ukuran gambar hasil crop melebihi 10 MB.');
                return;
            }

            onCropComplete(croppedFile);
        } catch (err) {
            console.error('Crop error:', err);
            setError('Gagal memproses gambar. Silakan coba lagi.');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-zinc-900">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-zinc-700">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Crop Gambar
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-zinc-400">
                            Sesuaikan area tabel informasi gizi.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-zinc-800"
                        aria-label="Tutup crop"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Crop Area */}
                <div className="relative h-[50vh] min-h-[280px] bg-zinc-950">
                    <Cropper
                        image={imageSrc}
                        crop={crop}
                        zoom={zoom}
                        aspect={aspect}
                        minZoom={1}
                        maxZoom={3}
                        onCropChange={setCrop}
                        onZoomChange={setZoom}
                        onCropComplete={handleCropComplete}
                    />
                </div>

                {/* Controls */}
                <div className="space-y-5 p-5">
                    {/* Aspect Ratio */}
                    <div>
                        <p className="mb-2 text-sm font-medium text-gray-700 dark:text-zinc-300">
                            Rasio area crop
                        </p>

                        <div className="flex flex-wrap gap-2">
                            {aspectOptions.map((option) => (
                                <button
                                    key={option.label}
                                    type="button"
                                    onClick={() => setAspect(option.value)}
                                    className={`rounded-lg border px-4 py-2 text-sm transition ${
                                        aspect === option.value
                                            ? 'border-teal-600 bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300'
                                            : 'border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800'
                                    }`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Zoom */}
                    <div>
                        <div className="mb-2 flex items-center justify-between">
                            <label
                                htmlFor="crop-zoom"
                                className="text-sm font-medium text-gray-700 dark:text-zinc-300"
                            >
                                Zoom
                            </label>
                            <span className="text-sm text-gray-500 dark:text-zinc-400">
                                {zoom.toFixed(1)}x
                            </span>
                        </div>

                        <div className="flex items-center gap-3">
                            <ZoomOut size={18} className="text-gray-500" />

                            <input
                                id="crop-zoom"
                                type="range"
                                min={1}
                                max={3}
                                step={0.1}
                                value={zoom}
                                onChange={(e) =>
                                    setZoom(Number(e.target.value))
                                }
                                className="w-full accent-teal-600"
                            />

                            <ZoomIn size={18} className="text-gray-500" />
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <p className="text-sm text-red-500">{error}</p>
                    )}

                    {/* Actions */}
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={isProcessing}
                            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                            Batal
                        </button>

                        <button
                            type="button"
                            onClick={handleSaveCrop}
                            disabled={isProcessing || !croppedAreaPixels}
                            className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Crop size={18} />
                            {isProcessing ? 'Memproses...' : 'Gunakan Gambar Ini'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
