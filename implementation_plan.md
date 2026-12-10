# Part 2 Implementation Plan

## Project goal

Turn the existing Part 1 summary page into a polished, public, interactive website that answers Q1–Q10 from the college-town home sales dataset, explains two data and workflow insights, and satisfies the required filtering, comparison, map, responsive-design, and accessibility features.

The site will remain a static HTML, CSS, and JavaScript application. GitHub Pages will publish the repository root without a build step.

## Current starting point

- `index.html`, `styles.css`, and `script.js` contain the Part 1 site.
- `data/college_town_home_sales.csv` is the authoritative dataset.
- `data/site_summary.json` is the existing Part 1 derived summary and uses the old `$1,000+` price rule.
- `scripts/calculate_part1.py` now calculates the fixed full-dataset answers for Q1–Q6.
- `data/part1_answers.json` contains the derived Q1–Q6 results.
- The original dataset files will not be edited.

## Data and calculation strategy

1. Read `docs/data_description_sheet.md` before adding analysis logic.
2. Keep `zipcode`, `county_fips`, and `parcel_number` as text when parsing data.
3. Use `listing_id` as the row key and never deduplicate by street address.
4. Apply the required valid-price scope of `$10,000` through `$5,000,000`, inclusive, for Q1, Q4, Q6, Q7, Q8, and Q10.
5. Use all rows for Q2, Q3's all-row ranking, and Q9 as specified.
6. Calculate days on market only when both `list_date` and `contract_date` are present:
   `contract_date - list_date`.
7. Derive year and month from `sale_date`.
8. Use medians unless a question explicitly requests means.
9. Keep calculation helpers shared by written answers, charts, key metrics, and tables so displayed numbers cannot disagree.
10. Use Python scripts under `scripts/` for reproducible validation and derived files. Use browser-side JavaScript for settings-dependent Q7–Q10 calculations.

## Phase 1: Finish the data foundation

- Review and validate `data/part1_answers.json` independently against the CSV.
- Extend the Python analysis tooling with validation checks for:
  - row counts and unique `listing_id` values;
  - valid-price counts;
  - missing dates;
  - Q1–Q6 winners and ties;
  - rank changes in Q3;
  - tax filtering for Q6.
- Decide whether the browser should load the CSV directly or use a generated derived data file. Prefer a generated browser-ready data file if it improves load time while preserving all fields needed for dynamic filters and questions.
- Document how to regenerate every derived file.

## Phase 2: Build the new page structure

Replace the small Part 1 layout with a report-style page containing:

1. Header and short explanation of the dataset.
2. Global filters and live key numbers.
3. Interactive map.
4. Q1–Q6 fixed analysis sections.
5. Q7–Q10 interactive analysis sections.
6. Insights section.
7. Side-by-side comparison section.
8. Sortable filtered-results table.
9. Data and methods section.
10. Source and footer information.

Every question section will be labeled clearly (`Q1` through `Q10`) and will contain both a written answer and a chart.

## Phase 3: Implement Q1–Q6

Use the generated Q1–Q6 results as the initial source for the fixed sections, with charts styled consistently with the rest of the site.

- **Q1:** City median sale prices; highlight the highest city.
- **Q2:** City mean, median, and percentage gap using all rows; explain the largest gap and its likely extreme-price cause.
- **Q3:** Two mean-price rankings, one with all rows and one with valid prices; show cities whose ranks change and the number of positions.
- **Q4:** Campus-area median prices in 2024 and 2025, percentage changes, largest increase, and decreases.
- **Q5:** Campus-area median days on market; identify slowest and fastest areas.
- **Q6:** Campus-area total annual tax divided by total sale price after the required tax and price filters; identify highest and lowest burden.

Planned chart types include bar charts, grouped bars, slope/rank charts, and a change chart. Values will be formatted as dollars, percentages, and days rather than raw decimals.

## Phase 4: Implement global filters and live metrics

Add controls for:

- campus area;
- city;
- year;
- number of bedrooms;
- price range;
- a range filter with synchronized minimum/maximum number inputs and draggable sliders for living area, distance to campus, or year built;
- garage, basement, or fireplace status with `Any`, `Yes`, `No`, and `Unknown` choices.

The explore section will update automatically with:

- number of matching sales;
- median sale price;
- median days on market where dates exist;
- other useful context such as selected filters and eligible counts.

Q1–Q6 will remain fixed when global filters change. The explore area and Q7–Q10 will respond to the selected settings.

## Phase 5: Implement Q7–Q10 dynamic questions

Each question will recalculate both its written answer and chart whenever its controls change.

- **Q7:** Selected exact bedroom count; city median sale prices and number of sales; identify the lowest city.
- **Q8:** User-entered inclusive minimum and maximum price; city median days on market and number of sales; identify the shortest city.
- **Q9:** Selected city and year; monthly sales counts from January through December using all rows with a sale date; identify the busiest month.
- **Q10:** Selected campus area, maximum budget, and minimum bedrooms; median miles to campus and number of matching sales.

Q8 and Q10 will use number inputs that accept arbitrary amounts, not only preset choices. Boundary values will be inclusive, and Q7, Q8, and Q10 will enforce the `$10,000–$5,000,000` scope.

## Phase 6: Add the map and linked interactions

> **Deferred issue:** The current map implementation is not reliable in the browser and should not be considered complete. Revisit it in a dedicated pass after the rest of the site is stable. Verify the rendered markers visually, test the map at desktop and mobile widths, and choose the simplest reliable implementation—an accessible city list with a visual location plot is acceptable if a geographic map remains fragile.

- Add an interactive lightweight SVG map using aggregated latitude and longitude from the dataset.
- Place one labeled city marker for each city using its median latitude and longitude; avoid external tile dependencies so the map remains reliable on GitHub Pages.
- Confirm that all 18 cities are visible and selectable before treating this feature as complete.
- Selecting a marker will update the related city or campus filter, charts, and key numbers.
- Make the map usable in both light and dark modes.
- Add clear selected-marker styling and an accessible fallback list of locations.

## Phase 7: Add comparison, table, and shareable state

- Add two selectors for comparing cities or campus areas.
- Show at least median sale price and number of sales side by side.
- Add a filtered results table with clickable sortable column headers.
- Use proper sort indicators and accessible labels rather than text arrow characters.
- Store current filter, comparison, question-control, and theme settings in URL query parameters.
- Restore the same view when a copied URL is opened.

## Phase 8: Add insights and methods

### Insights

- **P1 Data quality:** Use one documented issue, such as impossible prices or missing listing dates. Show before-and-after values and include a chart or table demonstrating the effect.
- **P2 Coding-agent experience:** Describe the actual workflow, including a faster step, a mistake or discrepancy that was caught, validation work, and the preferred method compared with pandas or SQL.

Both narratives will be reviewed against the final site values before completion.

### Data and methods

State clearly:

- the valid-price rule;
- which questions use all rows;
- how days on market is computed;
- how missing dates and feature values are handled;
- that unknown feature blanks are not treated as `No`;
- that duplicate addresses are retained by `listing_id`;
- the dataset citation and collection date.

## Phase 9: Responsive design, accessibility, and polish

- Use a free open-source web font.
- Establish a defined color palette for light and dark modes.
- Ensure charts, controls, map, tables, and tooltips remain readable in both themes.
- Make the layout work on desktop, tablet, and phone without sideways scrolling.
- Add visible keyboard focus states and sensible labels.
- Add loading, error, and no-matching-sales messages.
- Add a real browser title and remove all placeholder or outdated Part 1 wording.
- Keep chart titles, axis labels, captions, legends, and number formatting consistent.

## Phase 10: Validation and testing

Run the following checks before the final release:

1. Re-run the Python calculations from the source CSV.
2. Independently check selected Q1–Q6 values with Python.
3. Test ties in Q1, Q4, Q5, and Q6.
4. Test Q7 with several exact bedroom counts.
5. Test Q8 with arbitrary price ranges and exact boundary prices.
6. Test Q9 for multiple cities and years, including months with zero sales.
7. Test Q10 with different campuses, budgets, and bedroom minimums.
8. Test empty-result combinations and verify friendly messaging.
9. Confirm Q1–Q6 do not change under global filters.
10. Confirm URL sharing restores all relevant settings.
11. Test keyboard navigation, dark mode, and phone-sized layouts.
12. Check the browser console for errors and verify all GitHub Pages paths are relative.

## Design and commit rounds

Make the required improvements in separate commits so the history shows the site evolving:

1. **Working analysis:** data foundation, page structure, Q1–Q10, and initial charts.
2. **Interactive exploration:** global filters, dynamic questions, map, comparison, table, and URL state.
3. **Visual polish:** typography, color system, dark mode, responsive layout, accessibility, loading states, and refined charts.
4. **Final verification and documentation:** insights, methods, README, test fixes, and final cleanup.

After each round, record what changed and how it can be checked in the browser or pull request.

## Repository deliverables

- Updated `index.html`, `styles.css`, and `script.js`.
- Reproducible scripts under `scripts/`.
- Derived files under new names in `data/`; never modify the five original dataset files.
- Updated `README.md` with the site purpose, live-site link, methods, and regeneration instructions.
- Finalized `Insights` and `Data and methods` sections.
- A commit history showing at least three post-first-draft design rounds.
- A public GitHub Pages URL listed in the repository About section.
