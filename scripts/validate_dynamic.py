"""Independently validate the data rules used by interactive Q7-Q10.

Run from the repository root with:

    uv run --project scripts python scripts/validate_dynamic.py

This script does not write to the dataset or website files.
"""

from __future__ import annotations

import csv
from collections import defaultdict
from datetime import date
from pathlib import Path
from statistics import median


ROOT = Path(__file__).resolve().parents[1]
CSV_PATH = ROOT / "data" / "college_town_home_sales.csv"
MIN_PRICE = 10_000
MAX_PRICE = 5_000_000


def city(row: dict[str, str]) -> str:
    return f'{row["city"]}, {row["state"]}'


def price(row: dict[str, str]) -> int:
    return int(row["sale_price"])


def valid(row: dict[str, str]) -> bool:
    return MIN_PRICE <= price(row) <= MAX_PRICE


def days(row: dict[str, str]) -> int | None:
    if not row["list_date"] or not row["contract_date"]:
        return None
    return (date.fromisoformat(row["contract_date"]) - date.fromisoformat(row["list_date"])).days


def grouped_by_city(rows: list[dict[str, str]]) -> dict[str, list[dict[str, str]]]:
    groups: dict[str, list[dict[str, str]]] = defaultdict(list)
    for row in rows:
        groups[city(row)].append(row)
    return groups


def q7(rows: list[dict[str, str]], bedrooms: int) -> tuple[str, float, int]:
    groups = grouped_by_city([row for row in rows if valid(row) and int(row["beds"]) == bedrooms])
    summaries = [(name, median([price(row) for row in group]), len(group)) for name, group in groups.items()]
    return min(summaries, key=lambda item: (item[1], item[0]))


def q8(rows: list[dict[str, str]], minimum: int, maximum: int) -> tuple[str, float, int]:
    selected = [row for row in rows if valid(row) and minimum <= price(row) <= min(maximum, MAX_PRICE)]
    groups = grouped_by_city(selected)
    summaries = []
    for name, group in groups.items():
        market_days = [value for row in group if (value := days(row)) is not None]
        if market_days:
            summaries.append((name, median(market_days), len(market_days)))
    return min(summaries, key=lambda item: (item[1], item[0]))


def q9(rows: list[dict[str, str]], selected_city: str, year: str) -> tuple[int, int]:
    counts = [
        sum(1 for row in rows if city(row) == selected_city and row["sale_date"].startswith(year) and row["sale_date"][5:7] == f"{month:02d}")
        for month in range(1, 13)
    ]
    return counts.index(max(counts)) + 1, max(counts)


def q10(rows: list[dict[str, str]], campus: str, budget: int, bedrooms: int) -> tuple[float, int]:
    selected = [
        row for row in rows
        if valid(row) and row["university"] == campus and price(row) <= min(budget, MAX_PRICE) and int(row["beds"]) >= bedrooms
    ]
    return median([float(row["miles_to_campus"]) for row in selected]), len(selected)


def main() -> None:
    with CSV_PATH.open(newline="", encoding="utf-8") as source:
        rows = list(csv.DictReader(source))

    q7_result = q7(rows, 3)
    q8_result = q8(rows, MIN_PRICE, MAX_PRICE)
    q9_result = q9(rows, "Gainesville, FL", "2025")
    q10_result = q10(rows, "University of Florida", 400_000, 2)

    assert q7_result[2] > 0
    assert q8_result[2] > 0
    assert 1 <= q9_result[0] <= 12
    assert q9_result[1] >= 0
    assert q10_result[1] > 0
    assert q10_result[0] >= 0

    print(f"Q7, 3 bedrooms: {q7_result[0]} — median ${q7_result[1]:,.0f}, {q7_result[2]:,} sales")
    print(f"Q8, ${MIN_PRICE:,}-${MAX_PRICE:,}: {q8_result[0]} — median {q8_result[1]:,.1f} days, {q8_result[2]:,} sales")
    print(f"Q9, Gainesville, FL in 2025: month {q9_result[0]} — {q9_result[1]:,} sales")
    print(f"Q10, University of Florida, <=$400,000, 2+ bedrooms: {q10_result[0]:,.1f} miles, {q10_result[1]:,} sales")
    print("Dynamic-question validation passed.")


if __name__ == "__main__":
    main()
