
from pathlib import Path

import cv2
import pytesseract
from PIL import Image, ImageOps
import numpy as np

SAMPLES_DIR = Path("test_samples")

PSM_CONFIGS = {
    "PSM 6": "--oem 3 --psm 6",
    "PSM 11": "--oem 3 --psm 11",
}


def preprocess(image):
    rgb = np.array(image)
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)

    if gray.shape[0] < 1200:
        gray = cv2.resize(
            gray,
            None,
            fx=2,
            fy=2,
            interpolation=cv2.INTER_CUBIC,
        )

    clahe = cv2.createCLAHE(
        clipLimit=2.0,
        tileGridSize=(8, 8),
    )

    return clahe.apply(gray)


for path in sorted(SAMPLES_DIR.glob("*.jpg")):
    with Image.open(path) as image:
        image = ImageOps.exif_transpose(image).convert("RGB")
        prepared = preprocess(image)

    print(f"\n{'=' * 60}")
    print(f"SAMPLE: {path.name}")
    print("=" * 60)

    for label, config in PSM_CONFIGS.items():
        text = pytesseract.image_to_string(
            prepared,
            lang="ind+eng",
            config=config,
        )

        print(f"\n--- {label} ---")
        print(text.strip() or "[TIDAK ADA TEKS TERBACA]")
