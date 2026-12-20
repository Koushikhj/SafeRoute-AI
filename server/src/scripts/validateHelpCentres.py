
import json
import math
from pathlib import Path
from collections import Counter

DATA_DIR = Path(__file__).resolve().parents[2] / "data"

INPUT_FILE = DATA_DIR / "help-centres.json"
OUTPUT_FILE = DATA_DIR / "help-centres-validated.json"

VALID_TYPES = {
    "hospital",
    "police_station",
    "fire_station"
}

with INPUT_FILE.open("r", encoding="utf-8") as file:
    records = json.load(file)

validated = []
seen = set()

invalid = 0
duplicates = 0

for centre in records:
    name = centre.get("name", "").strip()
    facility_type = centre.get("type")

    coordinates = centre.get(
        "location", {}
    ).get("coordinates", [])

    if (
        not name
        or facility_type not in VALID_TYPES
        or len(coordinates) != 2
        or not all(
            isinstance(c, (int, float))
            and math.isfinite(c)
            for c in coordinates
        )
    ):
        invalid += 1
        continue

    lon, lat = coordinates

    if not (-180 <= lon <= 180 and -90 <= lat <= 90):
        invalid += 1
        continue

    key = (
        name.casefold(),
        facility_type,
        round(lon, 4),
        round(lat, 4)
    )

    if key in seen:
        duplicates += 1
        continue

    seen.add(key)
    centre["name"] = name
    validated.append(centre)

with OUTPUT_FILE.open("w", encoding="utf-8") as file:
    json.dump(
        validated,
        file,
        ensure_ascii=False,
        indent=2
    )

counts = Counter(c["type"] for c in validated)

print("\nValidation completed!")
print("-" * 40)
print(f"Original records: {len(records)}")
print(f"Invalid records removed: {invalid}")
print(f"Duplicate records removed: {duplicates}")
print(f"Valid records: {len(validated)}")

print("\nFacility breakdown:")

for facility_type, count in counts.items():
    print(f"{facility_type}: {count}")

print(f"\nSaved to: {OUTPUT_FILE}")
