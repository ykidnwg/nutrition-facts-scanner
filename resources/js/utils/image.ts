
import type { Area } from 'react-easy-crop';

/**
 * Memuat gambar dari URL menjadi HTMLImageElement.
 */
function createImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new Image();

        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error('Gagal memuat gambar.'));

        image.src = url;
    });
}

/**
 * Memotong gambar berdasarkan koordinat hasil react-easy-crop.
 * Hasilnya berupa File JPEG yang siap dikirim ke backend OCR.
 */
export async function getCroppedImage(
    imageSrc: string,
    pixelCrop: Area,
    fileName = 'nutrition-label.jpg',
): Promise<File> {
    const image = await createImage(imageSrc);

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    if (!context) {
        throw new Error('Browser tidak mendukung pemrosesan gambar.');
    }

    canvas.width = Math.round(pixelCrop.width);
    canvas.height = Math.round(pixelCrop.height);

    // Mengisi latar putih agar transparansi PNG tidak menjadi hitam.
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        canvas.width,
        canvas.height,
    );

    const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
            (result) => {
                if (result) {
                    resolve(result);
                } else {
                    reject(new Error('Gagal memproses hasil crop.'));
                }
            },
            'image/jpeg',
            0.92,
        );
    });

    return new File([blob], fileName, {
        type: 'image/jpeg',
        lastModified: Date.now(),
    });
}
