# CampusTown Home Sales

## What this site answers

CampusTown Home Sales is an interactive report about 35,442 completed home sales around college campuses. It answers ten questions about city prices, campus-area changes, days on market, property taxes, bedroom counts, monthly sales, and distance to campus.

**[View the live site](https://mattmars3.github.io/campustown-home-sales-site/)**

The site also includes filters for city, campus area, year, bedrooms, price, living area, garage, basement, and fireplace. Visitors can compare filtered results, select a location on the map, switch themes, and copy a URL containing their current filter settings.

## Run locally

The site is static and needs a local web server so the browser can load the CSV. With Python installed:

```bash
make serve
```

Then open <http://localhost:8000>.

You can choose another port with `make serve PORT=8080`.

## Data and methods

- The source is `data/college_town_home_sales.csv`.
- Valid-price questions use sale prices from `$10,000` through `$5,000,000`, inclusive.
- Q2 and the all-row portion of Q3 intentionally use all rows.
- Days on market is `contract_date - list_date`, and rows missing either date are excluded.
- `listing_id` is the row key; repeated street addresses are retained.
- Blank garage, basement, and fireplace fields are treated as unknown rather than no.
- The source values were collected in March 2026 and were not independently verified.

The fixed Q1–Q6 results are generated with:

```bash
uv run --project scripts python scripts/calculate_part1.py
```

That command writes `data/part1_answers.json`. The original dataset files are never modified.

Validate representative Q7–Q10 calculations independently with:

```bash
uv run --project scripts python scripts/validate_dynamic.py
```

## Technology

The site uses plain HTML, CSS, and JavaScript, with Python standard-library scripts for reproducible calculations. It uses Papa Parse as an optional CSV loader with a built-in fallback parser, and a lightweight SVG location map rendered from the dataset’s median city coordinates.

## Citation

College-town home sales dataset, version 1.0 (2026). University of Illinois-Deloitte Foundation Center for Business Emerging Technologies. Data collected March 2026.
