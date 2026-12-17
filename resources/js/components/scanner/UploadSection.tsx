
import { useRef, useState } from 'react';
import { Upload, Camera } from 'lucide-react';

interface UploadSectionProps {
    onImageSelected: (file: File) => void;
    onOpenCamera: () => void;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png'];

export default function UploadSection({
    onImageSelected,
    onOpenCamera,
}: UploadSectionProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [error, setError] = useState('');

    const handleFileChange = (file?: File) => {
        setError('');

        if (!file) return;

        if (!ACCEPTED_TYPES.includes(file.type)) {
            setError('Format gambar harus JPG, JPEG, atau PNG.');
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            setError('Ukuran gambar maksimal 10 MB.');
            return;
        }

        onImageSelected(file);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="upload-prompt">
            <div className="camera-icon-wrap">
                <Upload size={42} />
            </div>

            <h2>Unggah Tabel Informasi Gizi</h2>

            <p>
                Pilih gambar dari perangkat atau ambil foto secara langsung.
            </p>

            <div className="upload-actions">
                <button
                    type="button"
                    className="primary-upload-button"
                    onClick={() => fileInputRef.current?.click()}
                >
                    <Upload size={20} />
                    Pilih File
                </button>

                <button
                    type="button"
                    className="secondary-upload-button"
                    onClick={onOpenCamera}
                >
                    <Camera size={20} />
                    Ambil Foto
                </button>
            </div>

            <p className="file-hint">
                Format JPG, JPEG, PNG · Maksimal 10 MB
            </p>

            {error && (
                <p className="upload-error" role="alert">
                    {error}
                </p>
            )}

            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={(event) =>
                    handleFileChange(event.target.files?.[0])
                }
            />
        </div>
    );
}
