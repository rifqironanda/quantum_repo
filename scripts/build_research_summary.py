"""Build the chart data from a quantum_research.csv export."""

import argparse
import csv
import json
from collections import Counter, defaultdict
from pathlib import Path

OUTPUT = Path(__file__).resolve().parents[1] / "src/data/researchSummary.json"


def summarize(csv_path):
    publications = set()
    categories = defaultdict(set)
    trend = defaultdict(lambda: defaultdict(set))
    keywords = Counter()

    with csv_path.open(encoding="utf-8-sig", newline="") as source:
        rows = csv.DictReader(source)
        required = {"openalex_id", "year", "categories", "keywords"}
        if not required.issubset(rows.fieldnames or []):
            raise ValueError("CSV requires openalex_id, year, categories and keywords.")

        for row in rows:
            publication_id = (row["openalex_id"] or "").strip()
            if publication_id:
                publications.add(publication_id)

            keywords.update(
                keyword.strip().lower()
                for keyword in (row["keywords"] or "").split(";")
                if keyword.strip()
            )

            try:
                year_value = float(row["year"] or "")
            except ValueError:
                continue
            if not year_value.is_integer():
                continue
            year = int(year_value)

            for category in (row["categories"] or "").split(";"):
                category = category.strip()
                if category:
                    year_ids = trend[year][category]
                    category_ids = categories[category]
                    if publication_id:
                        year_ids.add(publication_id)
                        category_ids.add(publication_id)

    if not trend:
        raise ValueError("CSV contains no publication years with categories.")

    return {
        "uniquePublications": len(publications),
        "categoryCounts": [
            {"id": category, "count": len(ids)}
            for category, ids in sorted(categories.items(), key=lambda item: (-len(item[1]), item[0]))
        ],
        "points": [
            {
                "year": year,
                "counts": {category: len(series.get(category, ())) for category in sorted(categories)},
            }
            for year, series in sorted(trend.items())
        ],
        "topKeywords": [{"label": label, "count": count} for label, count in keywords.most_common(15)],
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv_path", type=Path)
    args = parser.parse_args()
    OUTPUT.write_text(json.dumps(summarize(args.csv_path), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
