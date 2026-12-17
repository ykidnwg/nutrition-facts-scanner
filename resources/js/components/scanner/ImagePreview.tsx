
import { Crop, LoaderCircle, RefreshCw, ScanText, X } from 'lucide-react';

interface ImagePreviewProps {
    imageSrc: string;
    fileName: string;
    onCrop: () => void;
    onChangeImage: () => void;
    onRemove: () => void;
    onProcess: () => void;
    isProcessing: boolean;
}

export default function ImagePreview({
    imageSrc,
    fileName,
    onCrop,
    onChangeImage,
    onRemove,
    onProcess,
    isProcessing,
}: ImagePreviewProps) {
    return (
        <div className="selected-file-view">
            <button
                type="button"
                className="clear-image"
                onClick={onRemove}
                aria-label="Hapus gambar"
                disabled={isProcessing}
            >
                <X size={18} />
            </button>

            <img
                src={imageSrc}
                alt="Preview tabel informasi gizi"
                className="image-preview"
            />

            <h2>Gambar Berhasil Dipilih</h2>

            <p className="selected-file-name">
                {fileName}
            </p>

            <div className="upload-actions">
                <button
                    type="button"
                    className="secondary-upload-button"
                    onClick={onChangeImage}
                    disabled={isProcessing}
                >
                    <RefreshCw size={19} />
                    Ganti Gambar
                </button>

                <button
                    type="button"
                    className="primary-upload-button"
                    onClick={onCrop}
                    disabled={isProcessing}
                >
                    <Crop size={19} />
                    Crop Gambar
                </button>
            </div>

            <button
                type="button"
                className="primary-upload-button process-upload-button"
                onClick={onProcess}
                disabled={isProcessing}
            >
                {isProcessing ? (
                    <>
                        <LoaderCircle size={19} className="animate-spin" />
                        Memproses Gambar...
                    </>
                ) : (
                    <>
                        <ScanText size={19} />
                        Proses Gambar
                    </>
                )}
            </button>
        </div>
    );
}
