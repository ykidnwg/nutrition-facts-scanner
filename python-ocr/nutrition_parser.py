import re
import unicodedata


def normalize_text(text: str) -> str:
    """
    Menormalisasi teks OCR dan alias agar lebih mudah dicocokkan.
    """
    text = unicodedata.normalize("NFKC", text)
    text = text.lower()
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def find_nutrient_aliases(text: str, aliases: list) -> list:
    """
    Mencari label nutrisi berdasarkan alias dari database.
    Alias yang lebih panjang diprioritaskan.
    """
    matches = []

    for line in text.splitlines():
        normalized_line = normalize_text(line)

        if not normalized_line:
            continue

        # Hindari salah mengenali "Energi dari lemak"
        if re.search(r"\benergi\s+dari\s+lemak\b", normalized_line):
            continue

        line_matches = []

        for item in aliases:
            alias = normalize_text(item["alias"])

            pattern = (
                r"(?<!\w)"
                + re.escape(alias)
                + r"(?!\w)"
            )

            for match in re.finditer(pattern, normalized_line):
                line_matches.append({
                    "code": item["code"],
                    "alias": item["alias"],
                    "line": line.strip(),
                    "start": match.start(),
                    "end": match.end(),
                })

        # Prioritaskan alias terpanjang.
        line_matches.sort(
            key=lambda item: item["end"] - item["start"],
            reverse=True,
        )

        selected = []

        for candidate in line_matches:
            overlaps = any(
                candidate["start"] < existing["end"]
                and candidate["end"] > existing["start"]
                for existing in selected
            )

            if not overlaps:
                selected.append(candidate)

        matches.extend(selected)

    return matches


def extract_nutrient_value(match: dict) -> dict:
    """
    Mengekstrak nilai dan satuan nutrisi dari baris OCR.
    """
    line = normalize_text(match["line"])
    alias = normalize_text(match["alias"])

    # Ambil teks setelah label nutrisi.
    label_pattern = (
        r"(?<!\w)"
        + re.escape(alias)
        + r"(?!\w)"
    )

    value_text = re.sub(
        label_pattern,
        "",
        line,
        count=1,
    ).strip()

    # Cari angka yang diikuti satuan nutrisi.
    value_pattern = re.compile(
        r"(?<![\w.])"
        r"(\d+(?:[.,]\d+)?)"
        r"\s*"
        r"(kkal|kcal|kj|mg|mcg|µg|ug|g)"
        r"(?!\w)",
        re.IGNORECASE,
    )

    value_match = value_pattern.search(value_text)

    if not value_match:
        return {
            "code": match["code"],
            "value": None,
            "unit": None,
            "status": "not_found",
        }

    raw_value = value_match.group(1)
    unit = value_match.group(2).lower()

    # Normalisasi satuan.
    if unit == "kkal":
        unit = "kcal"

    if unit == "ug":
        unit = "mcg"

    # Hindari menebak angka dengan format titik ambigu.
    if re.fullmatch(r"\d{1,3}(?:[.]\d{3})+", raw_value):
        return {
            "code": match["code"],
            "value": None,
            "unit": unit,
            "status": "ambiguous",
        }

    raw_value = raw_value.replace(",", ".")

    return {
        "code": match["code"],
        "value": float(raw_value),
        "unit": unit,
        "status": "matched",
    }

# ---------------------------------------------------------------------------
# Takaran saji dan jumlah sajian per kemasan
# ---------------------------------------------------------------------------

_SERVING_SIZE_LABEL = re.compile(
    r"(?:takaran\s+saji|takaran\s+penyajian|ukuran\s+(?:saji|sajian|penyajian|porsi)"
    r"|serving\s+size)",
)

_SERVINGS_PER_PACKAGE_LABEL = re.compile(
    r"(?:jumlah\s+)?(?:sajian|penyajian|porsi|servings?)\s+per\s+"
    r"(?:kemasan|bungkus|sachet|botol|container|package|pack)"
    r"\s*[:=\-]?\s*(?:±|sekitar|kira-kira|kira\s+kira|~|about)?\s*"
    r"(\d+(?:[.,]\d+)?)",
)

_SERVINGS_NUMBER_FIRST = re.compile(
    r"(\d+(?:[.,]\d+)?)\s*(?:sajian|penyajian|porsi|servings?)\s+per\s+"
    r"(?:kemasan|bungkus|sachet|botol|container|package|pack)",
)

_AMOUNT_WITH_UNIT = re.compile(
    r"(?<![\w.,])(\d+(?:[.,]\d+)?)\s*(gram|gr|g|ml)(?![a-z0-9])",
    re.IGNORECASE,
)


def _to_number(raw: str):
    """
    Mengubah '2,5' / '2.5' menjadi float.
    Angka dengan pola pemisah ribuan ('1.000') dianggap ambigu -> None.
    """
    if re.fullmatch(r"\d{1,3}(?:[.]\d{3})+", raw):
        return None

    return float(raw.replace(",", "."))


def extract_serving_info(text: str) -> dict:
    """
    Mencari takaran saji (angka + satuan g/mL) dan jumlah sajian per
    kemasan dari teks hasil OCR. Nilai yang tidak ditemukan bernilai None
    supaya bisa diisi pengguna pada tahap verifikasi.
    """
    size = None
    unit = None
    per_package = None
    size_line = None
    per_package_line = None

    for line in text.splitlines():
        normalized = normalize_text(line)

        if not normalized:
            continue

        if size is None and _SERVING_SIZE_LABEL.search(normalized):
            after_label = _SERVING_SIZE_LABEL.split(normalized, maxsplit=1)[-1]
            amount = _AMOUNT_WITH_UNIT.search(after_label)

            if amount:
                number = _to_number(amount.group(1))

                if number is not None:
                    raw_unit = amount.group(2).lower()
                    size = number
                    unit = "mL" if raw_unit == "ml" else "g"
                    size_line = line.strip()

        if per_package is None:
            found = (
                _SERVINGS_PER_PACKAGE_LABEL.search(normalized)
                or _SERVINGS_NUMBER_FIRST.search(normalized)
            )

            if found:
                number = _to_number(found.group(1))

                if number is not None and number > 0:
                    per_package = number
                    per_package_line = line.strip()

    return {
        "size": size,
        "unit": unit,
        "per_package": per_package,
        "size_line": size_line,
        "per_package_line": per_package_line,
    }
