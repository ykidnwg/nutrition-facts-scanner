"""Tes cepat untuk extract_serving_info. Jalankan: python test_serving_parser.py"""

from nutrition_parser import extract_serving_info

CASES = [
    (
        "Takaran saji 30 g (1 sachet)\nJumlah sajian per kemasan 10",
        (30.0, "g", 10.0),
    ),
    ("Takaran Saji: 250 ml\nSajian per kemasan : 2,5", (250.0, "mL", 2.5)),
    ("Takaran saji 1 sachet (30 g)\n5 sajian per kemasan", (30.0, "g", 5.0)),
    ("Serving size 45g\nServings per container about 8", (45.0, "g", 8.0)),
    ("Ukuran porsi 1.000 ml\nJumlah penyajian per kemasan ± 4", (None, None, 4.0)),
    ("Energi total 120 kkal\nGula 12 g", (None, None, None)),
]

for text, expected in CASES:
    result = extract_serving_info(text)
    actual = (result["size"], result["unit"], result["per_package"])
    assert actual == expected, f"{text!r}: {actual} != {expected}"

print("OK:", len(CASES), "kasus lulus")
