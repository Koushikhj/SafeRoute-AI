
import osmium
import json
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parents[2] / "data"

INPUT_FILE = DATA_DIR / "india-latest.osm.pbf"
OUTPUT_FILE = DATA_DIR / "help-centres.json"

FACILITY_TYPES = {
    "hospital": "hospital",
    "police": "police_station",
    "fire_station": "fire_station"
}


class HelpCentreExtractor(osmium.SimpleHandler):

    def __init__(self):
        super().__init__()
        self.centres = []

    def add_centre(self, obj, lat, lon, osm_type):
        tags = obj.tags
        amenity = tags.get("amenity")

        if amenity not in FACILITY_TYPES:
            return

        name = tags.get("name") or tags.get("name:en")

        if not name:
            return

        address = ", ".join(filter(None, [
            tags.get("addr:housenumber"),
            tags.get("addr:street"),
            tags.get("addr:suburb"),
            tags.get("addr:city"),
            tags.get("addr:state"),
            tags.get("addr:postcode")
        ]))

        self.centres.append({
            "name": name,
            "type": FACILITY_TYPES[amenity],
            "address": address or "Address unavailable",
            "phone": tags.get("phone") or tags.get("contact:phone"),
            "location": {
                "type": "Point",
                "coordinates": [lon, lat]
            },
            "isAvailable": True,
            "osmId": f"{osm_type}/{obj.id}"
        })

    def node(self, n):
        if n.tags.get("amenity") in FACILITY_TYPES:
            if n.location.valid():
                self.add_centre(
                    n, n.location.lat, n.location.lon, "node"
                )

    def way(self, w):
        if w.tags.get("amenity") not in FACILITY_TYPES:
            return

        points = [
            (n.location.lat, n.location.lon)
            for n in w.nodes
            if n.location.valid()
        ]

        if points:
            lat = sum(p[0] for p in points) / len(points)
            lon = sum(p[1] for p in points) / len(points)

            self.add_centre(w, lat, lon, "way")


if not INPUT_FILE.exists():
    raise FileNotFoundError(INPUT_FILE)

print("Processing India OSM dataset...")
print("Please wait. This may take several minutes.")

extractor = HelpCentreExtractor()

extractor.apply_file(
    str(INPUT_FILE),
    locations=True,
    idx="sparse_file_array"
)

with OUTPUT_FILE.open("w", encoding="utf-8") as file:
    json.dump(
        extractor.centres,
        file,
        ensure_ascii=False,
        indent=2
    )

print("\nExtraction completed!")

for facility_type in FACILITY_TYPES.values():
    count = sum(
        c["type"] == facility_type
        for c in extractor.centres
    )
    print(f"{facility_type}: {count}")

print(f"Total facilities: {len(extractor.centres)}")
print(f"Saved to: {OUTPUT_FILE}")
