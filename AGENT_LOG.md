# Agent log

Add a dated entry each time you work with your AI coding agent, with the newest entry at the bottom. Each entry records what you asked the agent, what it produced, and what you checked or changed. Paste your key prompts in exactly as you typed them. Include at least one time the agent got something wrong, and how you caught it.

Copy this outline for each entry:

```markdown
## YYYY-MM-DD: What you worked on

- **Asked:** "Paste your prompt here."
- **Agent produced:** What it made or changed.
- **Checked or changed:** How you checked it, and what you fixed.
```

## 2026-11-19: Build the summary and comparison interface

- **Asked:** "Now that the summary script and data has been created, create a basic and clean interface to the data meeting all of the necessary features and requirements."
- **Agent produced:** Replaced the placeholder page with a responsive comparison interface, added sortable and searchable city results, added `styles.css` and `script.js`, and documented the project in `README.md`.
- **Checked or changed:** Used `uv run --project scripts python scripts/create_summary.py` to generate the summary, validated the expected totals, checked JavaScript syntax with `node --check script.js`, and served the files locally to verify that `index.html` and `data/site_summary.json` load through relative paths. The original dataset files and Pages workflow were not changed.

## 2026-12-11: Correct dynamic chart counts and simplify verification

- **Asked:** "Continue addressing each of the issues. Note to keep the map simple since there are already issues with viewing it"
- **Agent produced:** Corrected Q8's sales-used count so it counts only rows with both dates, updated the independent Q8 validator, made Q3 show both complete rankings with rank labels, added Q7 and Q8 sales counts to every chart value, and added the GitHub Pages link to the README. The existing dependency-free SVG location plot was retained.
- **Checked or changed:** Ran `node --check script.js`, regenerated `data/part1_answers.json`, ran `scripts/validate_dynamic.py`, and ran `git diff --check`. The checks passed; the default Q8 result is Ann Arbor, MI at 7.0 days using 2,448 sales with both dates.

## 2026-12-11: Make Q7–Q10 labels prominent

- **Asked:** "I don't see the questions 7-10. Can you label them? Are they supposed to be labelled?"
- **Agent produced:** Added a prominent `Q7–Q10` section label, explanatory copy, and visible Q7, Q8, Q9, and Q10 labels in each question heading.
- **Checked or changed:** Confirmed the labels are present in `index.html` and kept the existing dynamic controls and charts unchanged.

## 2026-12-11: Add a simple geographic map base layer

- **Asked:** "The map shows the locations of the schools, but not the underlying map. Help me fix this. Keep it as simple as possible"
- **Agent produced:** Replaced the grid-only SVG plot with a small Leaflet map using OpenStreetMap tiles. The existing city median-coordinate markers, tooltips, selected-city filtering, and relative static-site paths remain in place.
- **Checked or changed:** Kept the map dependency-free from the application code and avoided geocoding or a backend. Checked JavaScript syntax and preserved the existing map status message for cases where the external map library cannot load.

## 2026-12-11: Add the P1 data-quality comparison

- **Asked:** "Okay, refine the answer and add this to the website."
- **Agent produced:** Replaced the draft P1 insight with a refined explanation of extreme sale prices, verified the figures against the CSV, and added a before-and-after table showing sales, mean price, and median price.
- **Checked or changed:** Confirmed 35,442 all rows, 35,371 in-scope rows, means of $509,380 and $500,972, and medians of $410,000 in both groups. The table and narrative now show the $8,408 mean decrease and explain why Q2 and Q3 retain their all-row calculations where required.

## 2026-12-11: Refine the coding-agent insight

- **Asked:** "For part two, explain that I enjoyed using a coding agent to perform the analysis because I could focus on how I'd like to present the information to the user/viewer rather than focusing on the mechanical work of getting it done."
- **Agent produced:** Rewrote P2 to describe enjoying the coding-agent workflow, focusing on presentation and viewer experience while the agent handled repetitive implementation work, with specific examples of validation and debugging.
- **Checked or changed:** Kept the insight within the assignment’s requested length and preserved the concrete price-scope and CSV-loading examples.

## 2026-12-11: Remove duplicate dynamic-question labels

- **Asked:** "Deduplicate the markers for questions 7-10, keep only one next to the question itself"
- **Agent produced:** Removed the repeated Q7–Q10 tags from the control rows and retained one visible label beside each question title.
- **Checked or changed:** Kept all controls and question IDs unchanged so the dynamic behavior is unaffected.

## 2026-12-11: Improve the light/dark mode toggle

- **Asked:** "We still need to add a feature for toggling dark/light mode"
- **Agent produced:** Confirmed the existing theme toggle and improved it with an accessible pressed state and dynamic label for switching between light and dark modes. The existing local-storage and URL persistence remain enabled.
- **Checked or changed:** Kept the toggle in the exploration controls and made its visible text and ARIA state update together.

## 2026-12-11: Try a simple dark map treatment

- **Asked:** "Let's start with a simple option first and see how it works."
- **Agent produced:** Added a dark-mode CSS filter to the Leaflet tile layer so the underlying map changes appearance without changing the map implementation or markers.
- **Checked or changed:** Limited the filter to `.leaflet-tile-pane`, leaving markers, controls, tooltips, and attribution unaffected. This can be visually reviewed by switching themes in the browser.

## 2026-12-12: Design round 1 — strengthen chart answer highlights

- **Asked:** "Review the design and make changes that can improve the quality of the site or design. These changes can be small, but must satisfy the three design rounds. Be clear in your commit messages that these are design rounds."
- **Agent produced:** Muted non-answer bars in highlighted bar charts and added a legend that distinguishes the answer from other results.
- **Checked or changed:** Ran `node --check script.js` and `git diff --check`; both passed. Review by opening the Q1, Q4–Q8 charts in light and dark mode.

## 2026-12-12: Design round 2 — label chart scales

- **Asked:** "Review the design and make changes that can improve the quality of the site or design. These changes can be small, but must satisfy the three design rounds. Be clear in your commit messages that these are design rounds."
- **Agent produced:** Added gridlines, formatted scale ticks, and explicit axis titles to bar, comparison, and rank charts. Clarified the measures shown in the monthly and distance charts.
- **Checked or changed:** Ran `node --check script.js` and `git diff --check`; both passed. Review charts Q1–Q10 in light and dark mode.

## 2026-12-12: Design round 3 — improve chart scrolling and interaction polish

- **Asked:** "Review the design and make changes that can improve the quality of the site or design. These changes can be small, but must satisfy the three design rounds. Be clear in your commit messages that these are design rounds."
- **Agent produced:** Made full and mini charts horizontally scrollable, keyboard-focusable regions with descriptive labels; reserved room for comparison-chart value labels, added responsive distance-chart width, subtle button feedback, and reduced-motion support.
- **Checked or changed:** `node --check script.js`, `git diff --check`, and `python scripts/validate_dynamic.py` passed. Review by tabbing to charts and viewing Q1–Q10 at a phone-width viewport.

## 2026-12-12: Report tied dynamic answers and clarify Q3 scope wording

- **Asked:** "Ensure that you report ties. Implement that changes, additionally, fix the q3 wording. Next we will check the phone layout and q5 price scope."
- **Agent produced:** Updated Q7–Q9 to list tied winners/months and highlight each tied result; revised Q3 wording to describe the stated price scope rather than label excluded sales implausible.
- **Checked or changed:** `node --check script.js`, `python scripts/validate_dynamic.py`, and `git diff --check` passed. Confirmed the data's Q8 default-range tie (Champaign and Madison, 6 days) and Q9 tie (Davis, CA in 2025: April and June, 41 sales each).

## 2026-12-12: Apply Q5 price scope and extend P1 insight

- **Asked:** "The phone layout looks good, but review any spots you view as problematic. I didn't have to do any sideways scrolling. Make sure that the q5 price scope is proper. Extend the wording a bit for P1 insight as well."
- **Agent produced:** Applied the inclusive valid-price rule to Q5's days-on-market calculation and regenerated `data/part1_answers.json`. Clarified the Q5 chart note and extended the P1 explanation to 181 prose words. Left the phone layout unchanged after reviewing its responsive CSS.
- **Checked or changed:** `node --check script.js`, `python scripts/validate_dynamic.py`, and `git diff --check` passed. Independently recomputed Q5 from the CSV and verified the medians and valid-price sample counts for all 11 campus areas; counted P1 prose at 181 words.
