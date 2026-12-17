
import cv2
import numpy as np

from quality_config import (
    MIN_IMAGE_WIDTH,
    MIN_IMAGE_HEIGHT,
    BLUR_VARIANCE_MIN,
    BRIGHTNESS_MIN,
    BRIGHTNESS_MAX,
    GLARE_BRIGHTNESS_MIN,
    GLARE_SATURATION_MAX,
    GLARE_RATIO_MAX,
)


def analyze_image_quality(image):
    # Konversi gambar menjadi array RGB.
    rgb = np.array(image.convert("RGB"))

    # Ambil dimensi gambar.
    height, width = rgb.shape[:2]

    # Konversi RGB ke grayscale.
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)

    # 1. Periksa resolusi.
    resolution_ok = (
        width >= MIN_IMAGE_WIDTH
        and height >= MIN_IMAGE_HEIGHT
    )

    # 2. Deteksi blur menggunakan Variance of Laplacian.
    blur_score = cv2.Laplacian(
        gray,
        cv2.CV_64F,
    ).var()

    blur_ok = blur_score >= BLUR_VARIANCE_MIN

    # 3. Periksa tingkat kecerahan.
    brightness = float(np.mean(gray))

    brightness_ok = (
        BRIGHTNESS_MIN <= brightness <= BRIGHTNESS_MAX
    )

    # 4. Deteksi kandidat pantulan cahaya menggunakan HSV.
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV)

    saturation = hsv[:, :, 1]
    value = hsv[:, :, 2]

    glare_mask = (
        (value >= GLARE_BRIGHTNESS_MIN)
        & (saturation <= GLARE_SATURATION_MAX)
    )

    glare_ratio = float(np.mean(glare_mask))

    glare_ok = glare_ratio <= GLARE_RATIO_MAX

    # Kumpulkan masalah yang ditemukan.
    issues = []

    if not resolution_ok:
        issues.append("Resolusi gambar terlalu rendah.")

    if not blur_ok:
        issues.append("Gambar terdeteksi buram.")

    if not brightness_ok:
        issues.append("Pencahayaan gambar kurang optimal.")

    if not glare_ok:
        issues.append("Terdapat terlalu banyak area yang diduga pantulan cahaya.")

    # Status sementara untuk evaluasi.
    status = "good" if not issues else "warning"

    return {
        "status": status,
        "image_size": {
            "width": width,
            "height": height,
        },
        "metrics": {
            "blur_score": round(float(blur_score), 2),
            "brightness": round(brightness, 2),
            "glare_ratio": round(glare_ratio * 100, 2),
        },
        "checks": {
            "resolution": bool(resolution_ok),
            "blur": bool(blur_ok),
            "brightness": bool(brightness_ok),
            "glare": bool(glare_ok),
        },
        "issues": issues,
    }
