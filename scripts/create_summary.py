"""Create the small JSON summary used by the home-sales website.

Run from the repository root with:

    uv run --project scripts python scripts/create_summary.py
"""

from __future__ import annotations

import csv
import json
from collections import defaultdict
from datetime import date
from pathlib import Path
from statistics import median


REPOSITORY_ROOT = Path(__file__).resolve().parents[1]
INPUT_PATH = REPOSITORY_ROOT / "data" / "college_town_home_sales.csv"
OUTPUT_PATH = REPOSITORY_ROOT / "data" / "site_summary.json"


def clean_median(values: list[int]) -> int | float | None:
    """Return a JSON-friendly median, or None when there are no values."""
    if not values:
        return None
    result = median(values)
    return int(result) if result.is_integer() else result


def days_between(start: str, end: str) -> int | None:
    if not start or not end:
        return None
    return (date.fromisoformat(end) - date.fromisoformat(start)).days


def summarize(rows: list[dict[str, str]]) -> dict[str, object]:
    price_eligible = [int(row["sale_price"]) for row in rows if int(row["sale_price"]) >= 1000]
    days_on_market = [
        days
        for row in rows
        if (days := days_between(row["list_date"], row["contract_date"])) is not None
    ]

    city_rows: dict[tuple[str, str], list[dict[str, str]]] = defaultdict(list)
    for row in rows:
        city_rows[(row["city"], row["state"])].append(row)

    cities = []
    for (city, state), group in sorted(city_rows.items()):
        prices = [int(row["sale_price"]) for row in group if int(row["sale_price"]) >= 1000]
        group_days = [
            days
            for row in group
            if (days := days_between(row["list_date"], row["contract_date"])) is not None
        ]
        cities.append(
            {
                "city": city,
                "state": state,
                "sales_count": len(group),
                "price_eligible_sales": len(prices),
                "median_sale_price": clean_median(prices),
                "days_on_market_sales": len(group_days),
                "median_days_on_market": clean_median(group_days),
            }
        )

    return {
        "source": "data/college_town_home_sales.csv",
        "total_sales": len(rows),
        "cities_count": len({row["city"] for row in rows}),
        "states_count": len({row["state"] for row in rows}),
        "universities_count": len({row["university"] for row in rows}),
        "price_eligible_sales": len(price_eligible),
        "median_sale_price": clean_median(price_eligible),
        "days_on_market_sales": len(days_on_market),
        "median_days_on_market": clean_median(days_on_market),
        "missing_list_date": sum(not row["list_date"] for row in rows),
        "missing_contract_date": sum(not row["contract_date"] for row in rows),
        "missing_sale_date": sum(not row["sale_date"] for row in rows),
        "sales_below_1000": sum(int(row["sale_price"]) < 1000 for row in rows),
        "cities": cities,
    }


def main() -> None:
    with INPUT_PATH.open(newline="", encoding="utf-8") as csv_file:
        rows = list(csv.DictReader(csv_file))

    summary = summarize(rows)
    OUTPUT_PATH.write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {OUTPUT_PATH.relative_to(REPOSITORY_ROOT)} for {len(rows):,} sales.")


if __name__ == "__main__":
    main()
