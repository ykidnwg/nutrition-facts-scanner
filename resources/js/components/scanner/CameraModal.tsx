
import { Camera, X, RefreshCw } from 'lucide-react';

interface CameraModalProps {
    videoRef: React.RefObject<HTMLVideoElement | null>;
    error: string;
    onClose: () => void;
    onCapture: () => void;
    onRetry: () => void;
}

export default function CameraModal({
    videoRef,
    error,
    onClose,
    onCapture,
    onRetry,
}: CameraModalProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
            <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-zinc-900">

                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-zinc-700">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Ambil Foto
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-zinc-400">
                            Arahkan kamera ke tabel informasi gizi.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-zinc-800"
                        aria-label="Tutup kamera"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Camera Preview */}
                <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-black">
                    {error ? (
                        <div className="flex flex-col items-center gap-3 px-6 text-center">
                            <Camera size={40} className="text-zinc-500" />

                            <p className="text-sm text-white">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={onRetry}
                                className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-700"
                            >
                                <RefreshCw size={16} />
                                Coba Lagi
                            </button>
                        </div>
                    ) : (
                        <>
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                className="h-full w-full object-cover"
                            />

                            {/* Frame panduan */}
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                <div className="h-[70%] w-[65%] rounded-xl border-2 border-dashed border-white/80" />
                            </div>
                        </>
                    )}
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse gap-3 p-4 sm:flex-row sm:justify-between">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                        Batal
                    </button>

                    <button
                        type="button"
                        onClick={onCapture}
                        disabled={!!error}
                        className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Camera size={18} />
                        Ambil Gambar
                    </button>
                </div>
            </div>
        </div>
    );
}
