"""Calculate the fixed, full-dataset answers for Part 2 questions Q1-Q6.

Run from the repository root with:

    uv run --project scripts python scripts/calculate_part1.py

The output is a derived data file for the website. The source CSV is never
modified.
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
OUTPUT_PATH = REPOSITORY_ROOT / "data" / "part1_answers.json"
MIN_VALID_PRICE = 10_000
MAX_VALID_PRICE = 5_000_000


def numeric_median(values: list[float | int]) -> float | int | None:
    if not values:
        return None
    result = median(values)
    return int(result) if result.is_integer() else result


def days_on_market(row: dict[str, str]) -> int | None:
    if not row["list_date"] or not row["contract_date"]:
        return None
    return (date.fromisoformat(row["contract_date"]) - date.fromisoformat(row["list_date"])).days


def sale_price(row: dict[str, str]) -> int:
    return int(row["sale_price"])


def valid_price(row: dict[str, str]) -> bool:
    price = sale_price(row)
    return MIN_VALID_PRICE <= price <= MAX_VALID_PRICE


def city_name(row: dict[str, str]) -> str:
    return f'{row["city"]}, {row["state"]}'


def campus_groups(rows: list[dict[str, str]]) -> dict[str, list[dict[str, str]]]:
    grouped: dict[str, list[dict[str, str]]] = defaultdict(list)
    for row in rows:
        grouped[row["university"]].append(row)
    return dict(sorted(grouped.items()))


def city_groups(rows: list[dict[str, str]]) -> dict[str, list[dict[str, str]]]:
    grouped: dict[str, list[dict[str, str]]] = defaultdict(list)
    for row in rows:
        grouped[city_name(row)].append(row)
    return dict(sorted(grouped.items()))


def rank_descending(values: dict[str, float | int]) -> list[dict[str, object]]:
    ordered = sorted(values.items(), key=lambda item: (-item[1], item[0]))
    return [
        {"rank": index, "name": name, "value": value}
        for index, (name, value) in enumerate(ordered, start=1)
    ]


def question_1(rows: list[dict[str, str]]) -> dict[str, object]:
    values = {
        city: numeric_median([sale_price(row) for row in group if valid_price(row)])
        for city, group in city_groups(rows).items()
    }
    values = {city: value for city, value in values.items() if value is not None}
    highest = max(values.values())
    return {
        "answer": {"cities": [city for city, value in values.items() if value == highest], "median_sale_price": highest},
        "cities": [{"city": city, "median_sale_price": value} for city, value in sorted(values.items())],
    }


def question_2(rows: list[dict[str, str]]) -> dict[str, object]:
    city_results = []
    for city, group in city_groups(rows).items():
        prices = [sale_price(row) for row in group]
        mean = sum(prices) / len(prices)
        med = median(prices)
        gap = (mean - med) / med
        city_results.append({
            "city": city,
            "sales": len(prices),
            "mean_sale_price": mean,
            "median_sale_price": med,
            "gap_percent": gap * 100,
        })
    largest_gap = max(result["gap_percent"] for result in city_results)
    return {
        "answer": {
            "cities": [result["city"] for result in city_results if result["gap_percent"] == largest_gap],
            "gap_percent": largest_gap,
        },
        "cities": city_results,
    }


def question_3(rows: list[dict[str, str]]) -> dict[str, object]:
    all_means = {
        city: sum(sale_price(row) for row in group) / len(group)
        for city, group in city_groups(rows).items()
    }
    valid_means = {
        city: sum(sale_price(row) for row in group if valid_price(row))
        / sum(valid_price(row) for row in group)
        for city, group in city_groups(rows).items()
    }
    all_ranks = {item["name"]: item["rank"] for item in rank_descending(all_means)}
    valid_ranks = {item["name"]: item["rank"] for item in rank_descending(valid_means)}
    changes = [
        {
            "city": city,
            "all_rows_rank": all_ranks[city],
            "valid_price_rank": valid_ranks[city],
            "rank_change": valid_ranks[city] - all_ranks[city],
        }
        for city in sorted(all_ranks)
        if all_ranks[city] != valid_ranks[city]
    ]
    return {
        "all_rows": rank_descending(all_means),
        "valid_price_rows": rank_descending(valid_means),
        "cities_that_change_rank": changes,
    }


def question_4(rows: list[dict[str, str]]) -> dict[str, object]:
    results = []
    for campus, group in campus_groups(rows).items():
        prices_by_year = {
            year: [sale_price(row) for row in group if row["sale_date"].startswith(year) and valid_price(row)]
            for year in ("2024", "2025")
        }
        median_2024 = numeric_median(prices_by_year["2024"])
        median_2025 = numeric_median(prices_by_year["2025"])
        change = ((median_2025 - median_2024) / median_2024 * 100) if median_2024 and median_2025 else None
        results.append({
            "campus_area": campus,
            "median_2024": median_2024,
            "median_2025": median_2025,
            "percent_change": change,
            "sales_2024": len(prices_by_year["2024"]),
            "sales_2025": len(prices_by_year["2025"]),
        })
    changes = [result for result in results if result["percent_change"] is not None]
    largest = max(result["percent_change"] for result in changes)
    return {
        "answer": {
            "largest_increase": [result["campus_area"] for result in changes if result["percent_change"] == largest],
            "decreases": [result["campus_area"] for result in changes if result["percent_change"] < 0],
        },
        "campus_areas": results,
    }


def question_5(rows: list[dict[str, str]]) -> dict[str, object]:
    results = []
    for campus, group in campus_groups(rows).items():
        days = [value for row in group if valid_price(row) and (value := days_on_market(row)) is not None]
        results.append({"campus_area": campus, "median_days_on_market": numeric_median(days), "sales": len(days)})
    available = [result for result in results if result["median_days_on_market"] is not None]
    slowest = max(result["median_days_on_market"] for result in available)
    fastest = min(result["median_days_on_market"] for result in available)
    return {
        "answer": {
            "slowest": [result["campus_area"] for result in available if result["median_days_on_market"] == slowest],
            "fastest": [result["campus_area"] for result in available if result["median_days_on_market"] == fastest],
        },
        "campus_areas": results,
    }


def question_6(rows: list[dict[str, str]]) -> dict[str, object]:
    results = []
    for campus, group in campus_groups(rows).items():
        included = [
            row for row in group
            if valid_price(row)
            and row["tax_annual_amount"]
            and 0 < float(row["tax_annual_amount"]) < 0.1 * sale_price(row)
        ]
        total_tax = sum(float(row["tax_annual_amount"]) for row in included)
        total_price = sum(sale_price(row) for row in included)
        burden = total_tax / total_price * 100 if total_price else None
        results.append({
            "campus_area": campus,
            "tax_burden_percent": burden,
            "total_tax": total_tax,
            "total_sale_price": total_price,
            "sales": len(included),
        })
    available = [result for result in results if result["tax_burden_percent"] is not None]
    highest = max(result["tax_burden_percent"] for result in available)
    lowest = min(result["tax_burden_percent"] for result in available)
    return {
        "answer": {
            "highest": [result["campus_area"] for result in available if result["tax_burden_percent"] == highest],
            "lowest": [result["campus_area"] for result in available if result["tax_burden_percent"] == lowest],
        },
        "campus_areas": results,
    }


def main() -> None:
    with INPUT_PATH.open(newline="", encoding="utf-8") as csv_file:
        rows = list(csv.DictReader(csv_file))

    output = {
        "source": "data/college_town_home_sales.csv",
        "price_scope": {"minimum": MIN_VALID_PRICE, "maximum": MAX_VALID_PRICE, "inclusive": True},
        "questions": {
            "q1": question_1(rows),
            "q2": question_2(rows),
            "q3": question_3(rows),
            "q4": question_4(rows),
            "q5": question_5(rows),
            "q6": question_6(rows),
        },
    }
    OUTPUT_PATH.write_text(json.dumps(output, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {OUTPUT_PATH.relative_to(REPOSITORY_ROOT)} for {len(rows):,} sales.")


if __name__ == "__main__":
    main()
