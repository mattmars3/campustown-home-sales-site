# College-town home sales

## What this site is for

This site helps readers compare sale prices and time on market across the college towns in the College-town home sales dataset. It is intended as a concise overview for anyone comparing housing markets around college campuses.

The site is a static HTML, CSS, and JavaScript page. It reads `data/site_summary.json`, which keeps the browser from processing the full CSV.

## Live site

Enable GitHub Pages with the `GitHub Actions` source in repository settings. The existing workflow publishes the repository root.

## Data notes

- Total sales counts include every row in the CSV; rows are not deduplicated by street address.
- Median sale price excludes sales below `$1,000`, which the data description identifies as implausible.
- Days on market is `contract_date - list_date` and is calculated only when both dates are present. A missing date is not treated as zero.
- The site uses medians rather than averages because the data includes extreme sale prices and long days-on-market values.
- The source values were collected in March 2026 and were not independently verified. `home_type` is not used because it is unreliable.

Regenerate the summary with:

```bash
uv run --project scripts python scripts/create_summary.py
```

## Tools we used

Plain HTML, CSS, and JavaScript; Python standard library; and `uv` for running the summary script.

## Citation

College-town home sales dataset, version 1.0 (2026). University of Illinois-Deloitte Foundation Center for Business Emerging Technologies. Data collected March 2026.
