
import { useCallback, useEffect, useRef, useState } from 'react';

interface UseCameraReturn {
    videoRef: React.RefObject<HTMLVideoElement | null>;
    isOpen: boolean;
    error: string;
    openCamera: () => Promise<void>;
    stopCamera: () => void;
    capturePhoto: () => Promise<File | null>;
}

export function useCamera(): UseCameraReturn {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const [isOpen, setIsOpen] = useState(false);
    const [error, setError] = useState('');

    const stopCamera = useCallback(() => {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;

        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }

        setIsOpen(false);
    }, []);

    const openCamera = useCallback(async () => {
        try {
            setError('');

            if (!navigator.mediaDevices?.getUserMedia) {
                throw new Error('Browser tidak mendukung akses kamera.');
            }

            // Hentikan stream sebelumnya jika masih aktif.
            streamRef.current?.getTracks().forEach((track) => track.stop());

            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: { ideal: 'environment' },
                },
                audio: false,
            });

            streamRef.current = stream;
            setIsOpen(true);
        } catch (err) {
            console.error('Camera error:', err);

            if (err instanceof DOMException) {
                if (err.name === 'NotAllowedError') {
                    setError('Izin kamera ditolak. Periksa pengaturan browser.');
                } else if (err.name === 'NotFoundError') {
                    setError('Kamera tidak ditemukan pada perangkat ini.');
                } else {
                    setError('Tidak dapat mengakses kamera.');
                }
            } else {
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Terjadi kesalahan saat membuka kamera.',
                );
            }
        }
    }, []);

    // Hubungkan stream ke elemen video setelah modal tampil.
    useEffect(() => {
        if (!isOpen || !videoRef.current || !streamRef.current) return;

        videoRef.current.srcObject = streamRef.current;

        videoRef.current.play().catch((err) => {
            console.error('Video playback error:', err);
            setError('Gagal menampilkan video kamera.');
        });
    }, [isOpen]);

    const capturePhoto = useCallback(async (): Promise<File | null> => {
        const video = videoRef.current;

        if (!video || !video.videoWidth || !video.videoHeight) {
            setError('Kamera belum siap. Silakan coba lagi.');
            return null;
        }

        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const context = canvas.getContext('2d');

        if (!context) {
            setError('Browser tidak mendukung pemrosesan gambar.');
            return null;
        }

        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        try {
            const blob = await new Promise<Blob>((resolve, reject) => {
                canvas.toBlob(
                    (result) => {
                        if (result) {
                            resolve(result);
                        } else {
                            reject(new Error('Gagal mengambil gambar.'));
                        }
                    },
                    'image/jpeg',
                    0.92,
                );
            });

            return new File([blob], 'camera-capture.jpg', {
                type: 'image/jpeg',
                lastModified: Date.now(),
            });
        } catch (err) {
            console.error('Capture error:', err);
            setError('Gagal mengambil gambar dari kamera.');
            return null;
        }
    }, []);

    // Pastikan kamera berhenti ketika komponen pemilik hook dilepas.
    useEffect(() => {
        return () => {
            streamRef.current?.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        };
    }, []);

    return {
        videoRef,
        isOpen,
        error,
        openCamera,
        stopCamera,
        capturePhoto,
    };
}
