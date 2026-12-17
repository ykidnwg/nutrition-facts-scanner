from image_quality import analyze_image_quality
from pathlib import Path
from io import BytesIO
from datetime import datetime

import json
import cv2
import numpy as np
import pytesseract
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from PIL import Image, ImageOps, UnidentifiedImageError
from nutrition_parser import (
    find_nutrient_aliases,
    extract_nutrient_value,
    extract_serving_info,
)

app = FastAPI(title="Nutrition Facts OCR Service", version="0.1.0")


@app.get("/health")
def health():
    return {"status": "ok"}


def preprocess_image(image: Image.Image):
    # Konversi gambar RGB menjadi grayscale.
    rgb = np.array(image)
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)

    # Perbesar gambar jika resolusinya terlalu kecil.
    if gray.shape[0] < 1200:
        gray = cv2.resize(
            gray,
            None,
            fx=2,
            fy=2,
            interpolation=cv2.INTER_CUBIC,
        )

    # Tingkatkan kontras menggunakan CLAHE.
    clahe = cv2.createCLAHE(
        clipLimit=2.0,
        tileGridSize=(8, 8),
    )
    enhanced = clahe.apply(gray)

    return enhanced


@app.post("/ocr")
async def extract_text(
    image: UploadFile = File(...),
    aliases: str = Form(...),
):
    try:
        alias_list = json.loads(aliases)
    except json.JSONDecodeError:
        raise HTTPException(
            status_code=400,
            detail="Format aliases tidak valid.",
        )

    if not isinstance(alias_list, list):
        raise HTTPException(
            status_code=400,
            detail="Data aliases harus berupa list.",
        )

    for item in alias_list:
        if not isinstance(item, dict) or not all(
            isinstance(item.get(key), str) and item[key].strip()
            for key in ("code", "alias", "language")
        ):
            raise HTTPException(
                status_code=400,
                detail="Struktur data aliases tidak valid.",
            )

    allowed_types = {"image/jpeg", "image/png"}

    if image.content_type not in allowed_types:
        raise HTTPException(
            status_code=415,
            detail="Only JPG and PNG images are supported.",
        )

    content = await image.read()

    if not content:
        raise HTTPException(status_code=400, detail="Uploaded image is empty.")

    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image exceeds 10 MB.")

    try:
        with Image.open(BytesIO(content)) as source:
            original = ImageOps.exif_transpose(source).convert("RGB")

            quality = analyze_image_quality(original)

            prepared = preprocess_image(original)

            filename = datetime.now().strftime(
                "debug_preprocessed_%Y%m%d_%H%M%S_%f.png"
            )

            cv2.imwrite(
                str(Path(__file__).parent / filename),
                prepared,
            )

            ocr_config = "--oem 3 --psm 6"

            text = pytesseract.image_to_string(
                prepared,
                lang="ind+eng",
                config=ocr_config,
            )

            matches = [
                {
                    **match,
                    **extract_nutrient_value(match),
                }
                for match in find_nutrient_aliases(text, alias_list)
            ]

            serving = extract_serving_info(text)

            ocr_data = pytesseract.image_to_data(
                prepared,
                lang="ind+eng",
                config=ocr_config,
                output_type=pytesseract.Output.DICT,
            )

            words = []

            for i, word in enumerate(ocr_data["text"]):
                if not word.strip():
                    continue

                words.append({
                    "text": word,
                    "left": ocr_data["left"][i],
                    "top": ocr_data["top"][i],
                    "width": ocr_data["width"][i],
                    "height": ocr_data["height"][i],
                    "confidence": float(ocr_data["conf"][i]),
                    "block_num": ocr_data["block_num"][i],
                    "par_num": ocr_data["par_num"][i],
                    "line_num": ocr_data["line_num"][i],
                })

    except UnidentifiedImageError as exc:
        raise HTTPException(
            status_code=400,
            detail="Invalid image file.",
        ) from exc

    except pytesseract.TesseractNotFoundError as exc:
        raise HTTPException(
            status_code=503,
            detail="Tesseract executable is not installed.",
        ) from exc

    return {
        "text": text.strip(),
        "words": words,
        "image": {
            "width": int(prepared.shape[1]),
            "height": int(prepared.shape[0]),
        },
        "quality": quality,
        "alias_count": len(alias_list),
        "matches": matches,
        "serving": serving,
    }