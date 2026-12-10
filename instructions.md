Build a public website that analyzes the college-town home sales dataset, working with a coding agent. This is Part 2 of the Website Project and picks up where Part 1 (Setup) left off. In Part 1, the site could be anything based on the data. Here, the site must answer specific business questions, each with a chart, include a set of required interactive features, and look like a finished, professional product.

The site does not have to look like a dashboard. A single long page that reads like a report, with each question in its own section, works just as well as a dashboard with panels or tabs, or a mix of the two.

You are not expected to write any code yourself. You may write or edit some code by hand if you wish, but this is not recommended and is not part of the requirements. Your job is to direct the agent, check its numbers, and decide how the site should look and work. A coding agent can produce a working first draft quickly, so plan to spend most of your time on what comes after it: checking the numbers, building out the required features, and improving the design over several rounds.

Rules for every number on your site
Use these rules for all graded questions unless a question says otherwise. They are what make the answers checkable.

    Price scope: analyze sales with a sale_price from $10,000 to $5,000,000, inclusive. This is a scope rule, not a claim that every other price is wrong. It removes clear errors, such as a $0 sale, along with a small number of very high sales, some of which are real luxury homes. In the questions below, a "valid price" means a price in this range. Questions 2 and 3 tell you when to use all rows instead.
    Campus area means the university column (11 values). City means city and state together, for example "Champaign, IL" (18 values).
    Days on market is contract_date minus list_date, in days. Use only rows that have both dates. A blank date is not zero.
    Year and month come from sale_date.
    Use the median unless a question asks for the mean.
    Rounding is up to you. Whole dollars make sense for prices, and any number of decimals is accepted for every answer, as long as it matches the answer key when both are rounded the same way: whole dollars for prices and one decimal for everything else.
    Never remove rows because two sales share a street address. listing_id is the key.
    When two or more cities or campus areas tie, report all of them.



Part 1. Graded questions (50 points)
Answer each question on your site in its own section, labeled Q1 to Q10. Each section needs:

    a written answer that states the exact numbers, and
    a chart that shows the answer. Label the key values on the chart, or show them in a tooltip and in the written answer.

Use at least three different chart types across the ten questions, for example bar, line, scatter, histogram, box plot, or slope chart.

Q1 to Q6 always show answers for the full dataset under the rules above. The site's filters (Part 3) may change your explore section and Q7 to Q10, but not Q1 to Q6.

Q7 to Q10 depend on settings a visitor chooses, such as a number of bedrooms or a price range. For these four, the chart and the written answer must both update when the settings change. Graders will check Q7 to Q10 at settings of their own choosing, so the site must compute the answers from the data rather than show fixed numbers. Q7 to Q10 can have their own controls or reuse the site's filters, as long as a grader can set each input the question names. For Q8 and Q10, let visitors enter any amount (for example with number inputs), not only a few preset ranges. Ranges and limits include their end values, so a maximum budget of $400,000 includes a $400,000 sale. In Q7, Q8, and Q10 the price scope still applies, so a sale above $5,000,000 is never counted, even if a visitor types a higher amount. Q9 uses all rows, as it says.

    Q1. Which city has the highest median sale price? Show the median sale price of every city.
    Q2. Using all rows (no price rule), which city's mean sale price is furthest above its median, as a percent of the median? Show the mean and median of every city, and explain in one or two sentences what causes the largest gap. Compute the gap as (mean minus median) divided by the median.
    Q3. Rank the cities by mean sale price twice: once using all rows, and once using only sales with a sale_price from $10,000 to $5,000,000, inclusive. Which cities change rank, and by how many positions? Rank 1 is the highest mean.
    Q4. For each campus area, what was the percent change in median sale price from 2024 to 2025? Which campus area had the largest increase, and which campus areas had a decrease?
    Q5. For each campus area, what is the median days on market? Which campus area is the slowest (highest median), and which is the fastest (lowest median)?
    Q6. For each campus area, what is the total annual property tax as a percent of the total sale price? Add up tax_annual_amount and add up sale_price for the campus area, then divide the first sum by the second. Use rows with a valid price and a tax_annual_amount greater than 0 and less than 10% of the sale price. A few tax amounts are obvious errors (one is $1,000,000,000), and a single one would distort a sum. Which campus area has the highest tax burden, and which has the lowest?
    Q7. For a selected number of bedrooms (exactly that number), which city has the lowest median sale price? Show every city's median sale price and number of sales for that bedroom count.
    Q8. For a selected price range, which city has the shortest median days on market? Show every city's median days on market and the number of sales used.
    Q9. For a selected city and year, how many sales were recorded in each month, January to December? Use all rows with a sale date. Identify the month with the most sales.
    Q10. For a selected campus area, maximum budget, and minimum number of bedrooms, what is the median distance to campus (miles_to_campus), and how many sales meet the conditions?

Each question is worth 5 points: 3 for the correct answer and 2 for a chart that shows it. For Q7 to Q10, both must be correct at the graders' settings.

Part 2. Insights (10 points)
Answer both of the following on your site, in a section titled Insights. Each answer should be about 150 to 300 words. There is no single right answer. These are graded generously on whether you are specific and support what you say.

You do not have to write these by hand. You can prompt your coding agent to write them, for example by asking it to measure how a data-quality problem affects the results for P1, or by telling it what happened while you worked with it for P2. Read what it writes before you merge: the numbers must match your site, and P2 should describe your own experience.

    P1. Data quality (5 points). Pick one data-quality problem from the "Five things that will bite youLinks to an external site." section of the data description sheet (docs/data_description_sheet.mdLinks to an external site.). Explain how you handled the problem and how it changed your analysis results, if it did. Show the effect with numbers, for example a median, a mean, or a ranking before and after your rule, and include at least one chart or table.
    P2. Working with a coding agent (5 points). Discuss how using a coding agent to perform the analysis was different from performing the analysis yourself with pandas or SQL in a Jupyter notebook, and which method you prefer. Use specific examples from this project, such as a step that went faster, a mistake the agent made and how you caught it, or something that would have been harder in a notebook.


Part 3. Required features (50 points)
Your site must have all ten of the following (5 points each).

    Filters and key numbers. Filters for campus area or city, year, number of bedrooms, and price range. Key numbers, such as the median sale price and the number of sales, are shown and update automatically when the filters change.
    Map filter. An interactive map that shows the campus or city locations. Selecting a location filters the related charts and numbers to that area. The dataset does not include campus coordinates. Your agent can look up the campus landmarks listed in the data description sheetLinks to an external site., or place each city at the median latitude and longitude of its sales.
    Range filter with a slider and number inputs. A range filter for at least one of living area, distance from campus, or year built, with both a draggable range slider and number inputs for the minimum and maximum, so a visitor can set the range roughly by dragging or exactly by typing. The slider and the inputs stay in sync. A range filter for price is welcome but does not count for this item.
    Home feature filter. Filter by garage, basement, or fireplace. Treat blanks as unknown, not as "no": offer Any, Yes, No, and Unknown as choices.
    Shareable filters. The current filter settings are saved in the page address, so opening a copied link shows the same view.
    Side-by-side comparison. Select two campus areas or cities and compare at least their median sale price and number of sales side by side.
    Sortable table. A results table that sorts when a column header is clicked.
    Responsive layout. The layout, charts, and controls adapt to desktop, tablet, and phone screens. On a phone, nothing should need sideways scrolling.
    Light and dark modes. A toggle switches between light and dark modes. Charts, the map, and controls stay readable in both.
    Data and methods section. A section that states the rules you used (the price rule, how days on market is computed, and how missing values are handled) and cites the dataset. This item also checks that Q1 to Q10 use at least three different chart types.


Part 4. Design and polish (20 points)
The site should look like a finished, professional product, not a first draft. This part is graded on overall impression and generously: a clear, consistent effort earns most of the points, and you do not need to be a designer. The visual style is up to you.

    Typography. Use a free, open-source font (for example, one from Google FontsLinks to an external site.), not a premium or paid font and not the browser's default font. Headings, body text, and captions should be easy to tell apart.
    Color palette. Choose a small, defined set of colors and use it consistently across charts, the map, and controls. Any palette is fine. When a question's answer is one city or a few (for example Q1, Q7, or Q8), highlight those cities in an accent color so the answer stands out, and keep the rest in a quieter color.
    Layout and spacing. Consistent spacing, aligned elements, and clearly separated sections. Nothing feels cramped or scattered.
    Controls and interactive details. Controls are styled to match the site rather than left as plain browser defaults. Sortable column headers use proper icons and show which column is sorted and in which direction, rather than text arrow characters. Buttons and controls respond on hover and show where keyboard focus is.
    Chart finish. Every chart has a title and axis labels, numbers are formatted (for example $410,000 and 7.6%, not 410000 and 0.0755), labels do not overlap or get cut off, tooltips match the site's style, and charts follow the theme in dark mode.
    Finishing touches. A loading message while the data loads, a friendly message when filters match no sales, a real page title in the browser tab, consistent wording and capitalization, and no leftover template or placeholder text.
    Design rounds. Improve the design over at least three rounds after your first working version. Make each round its own commit or pull request with a short description of what changed, so graders can follow the rounds in your commit history.

Items 1 to 6 are each rated Polished, Acceptable, or Rough. Zero is only for an item that was not attempted.

 

 
Part 5. Repository and submission (10 points)
The repository is public, and the site's URL is listed in the repository's About section.
The commit history shows the site being built and improved over several rounds of work, not in a single commit.
The README is written for people who visit your repository. Replace the template title and remove its "Start here" section, then explain what the site answers, link to the live site, and say how you built it (for example, which coding agent you used). Your agent can draft it, but make sure it matches your site.
You submit on Canvas in the format described in Submission at the bottom of this page, including a link to each coding agent session you used.
