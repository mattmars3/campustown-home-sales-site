const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1, signDisplay: "always" });
const questionList = document.querySelector("#question-list");

const escapeHtml = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

function barChart(items, valueKey, options = {}) {
  const width = 760;
  const rowHeight = 32;
  const left = options.left ?? 220;
  const right = 95;
  const top = 14;
  const height = top + items.length * rowHeight + 20;
  const values = items.map((item) => Number(item[valueKey]));
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const diverging = min < 0;
  const scaleMin = diverging ? min : 0;
  const scaleRange = Math.max(1, max - scaleMin);
  const plotWidth = width - left - right;
  const zeroX = left + ((0 - scaleMin) / scaleRange) * plotWidth;
  const highlight = new Set(options.highlight ?? []);
  const rows = items.map((item, index) => {
    const value = Number(item[valueKey]);
    const y = top + index * rowHeight;
    const scaledWidth = Math.abs(value) / scaleRange * plotWidth;
    const barWidth = Math.max(2, scaledWidth);
    const barX = diverging && value < 0 ? zeroX - scaledWidth : (diverging ? zeroX : left);
    const label = escapeHtml(options.label ? options.label(item) : item.name || item.city || item.campus_area);
    const formatted = escapeHtml(options.format ? options.format(value) : decimal.format(value));
    const active = highlight.has(item.city || item.campus_area || item.name);
    return `<g class="chart-row ${active ? "is-highlighted" : ""}">
      <text x="${left - 12}" y="${y + 19}" text-anchor="end" class="chart-label">${label}</text>
      ${diverging ? `<rect x="${barX}" y="${y + 6}" width="${barWidth}" height="18" rx="4" class="chart-bar"></rect>` : `<rect x="${left}" y="${y + 6}" width="${barWidth}" height="18" rx="4" class="chart-bar"></rect>`}
      <text x="${diverging && value < 0 ? barX - 9 : (diverging ? barX + barWidth + 9 : left + barWidth + 9)}" y="${y + 19}" text-anchor="${diverging && value < 0 ? "end" : "start"}" class="chart-value">${formatted}</text>
    </g>`;
  }).join("");
  const axis = diverging ? `<line x1="${zeroX}" y1="0" x2="${zeroX}" y2="${height - 12}" class="zero-line"></line>` : "";
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(options.title || "Bar chart")}">${axis}${rows}</svg>`;
}

function dualBarChart(items) {
  const width = 820;
  const left = 210;
  const right = 95;
  const rowHeight = 34;
  const top = 12;
  const height = top + items.length * rowHeight + 20;
  const max = Math.max(...items.flatMap((item) => [item.mean_sale_price, item.median_sale_price]));
  const usable = width - left - right;
  const rows = items.map((item, index) => {
    const y = top + index * rowHeight;
    const meanWidth = item.mean_sale_price / max * usable;
    const medianWidth = item.median_sale_price / max * usable;
    return `<g class="chart-row">
      <text x="${left - 12}" y="${y + 20}" text-anchor="end" class="chart-label">${escapeHtml(item.city)}</text>
      <rect x="${left}" y="${y + 5}" width="${meanWidth}" height="10" rx="3" class="chart-bar chart-bar-muted"></rect>
      <rect x="${left}" y="${y + 17}" width="${medianWidth}" height="10" rx="3" class="chart-bar"></rect>
      <text x="${left + Math.max(meanWidth, medianWidth) + 8}" y="${y + 20}" class="chart-value">${currency.format(item.mean_sale_price)} / ${currency.format(item.median_sale_price)}</text>
    </g>`;
  }).join("");
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="City mean and median sale prices">${rows}</svg><div class="legend"><span><i class="legend-swatch muted"></i>Mean</span><span><i class="legend-swatch"></i>Median</span></div>`;
}

function rankChart(items) {
  const width = 820;
  const left = 210;
  const right = 35;
  const rowHeight = 34;
  const top = 15;
  const height = top + items.length * rowHeight + 20;
  const maxRank = Math.max(...items.map((item) => Math.max(item.all_rows_rank, item.valid_price_rank)));
  const usable = width - left - right;
  const x = (rank) => left + ((rank - 1) / Math.max(1, maxRank - 1)) * usable;
  const rows = items.map((item, index) => {
    const y = top + index * rowHeight;
    return `<g class="chart-row">
      <text x="${left - 12}" y="${y + 20}" text-anchor="end" class="chart-label">${escapeHtml(item.city)}</text>
      <line x1="${x(item.all_rows_rank)}" y1="${y + 17}" x2="${x(item.valid_price_rank)}" y2="${y + 17}" class="rank-line"></line>
      <circle cx="${x(item.all_rows_rank)}" cy="${y + 17}" r="5" class="rank-dot rank-dot-muted"></circle>
      <circle cx="${x(item.valid_price_rank)}" cy="${y + 17}" r="5" class="rank-dot"></circle>
    </g>`;
  }).join("");
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Rank changes between all rows and valid prices"><text x="${left}" y="10" class="axis-note">Rank 1</text><text x="${width - right}" y="10" text-anchor="end" class="axis-note">Rank ${maxRank}</text>${rows}</svg><div class="legend"><span><i class="legend-swatch muted"></i>All rows</span><span><i class="legend-swatch"></i>Valid-price rows</span></div>`;
}

function answerText(q1, q2, q3, q4, q5, q6) {
  const q3Changes = q3.cities_that_change_rank.map((item) => `${item.city} (${item.rank_change > 0 ? "down" : "up"} ${Math.abs(item.rank_change)} ${Math.abs(item.rank_change) === 1 ? "place" : "places"})`).join(", ");
  return [
    `<strong>${q1.answer.cities.join(" and ")}</strong> has the highest median sale price at <strong>${currency.format(q1.answer.median_sale_price)}</strong>.`,
    `<strong>${q2.answer.cities.join(" and ")}</strong> has the largest mean-above-median gap at <strong>${decimal.format(q2.answer.gap_percent)}%</strong>.`,
    `<strong>${q3Changes}</strong> change rank when implausible prices are excluded.`,
    `<strong>${q4.answer.largest_increase.join(" and ")}</strong> has the largest 2024–2025 increase; decreases occurred in ${q4.answer.decreases.join(", ")}.`,
    `The slowest campus area is <strong>${q5.answer.slowest.join(" and ")}</strong>; the fastest areas are <strong>${q5.answer.fastest.join(", ")}</strong>.`,
    `The highest tax burden is at <strong>${q6.answer.highest.join(" and ")}</strong>; the lowest is at <strong>${q6.answer.lowest.join(" and ")}</strong>.`,
  ];
}

function section(number, title, answer, chart, note = "") {
  return `<article class="question-card">
    <div class="question-number">Q${number}</div>
    <div class="question-content">
      <h3>${title}</h3>
      <p class="answer">${answer}</p>
      ${note ? `<p class="chart-note">${note}</p>` : ""}
      <div class="chart-wrap">${chart}</div>
    </div>
  </article>`;
}

function renderQuestions(data) {
  const { q1, q2, q3, q4, q5, q6 } = data.questions;
  const answers = answerText(q1, q2, q3, q4, q5, q6);
  const q1Items = q1.cities.map((item) => ({ ...item, name: item.city }));
  const q2Items = q2.cities;
  const q4Items = q4.campus_areas.map((item) => ({ ...item, name: item.campus_area }));
  const q5Items = q5.campus_areas.map((item) => ({ ...item, name: item.campus_area }));
  const q6Items = q6.campus_areas.map((item) => ({ ...item, name: item.campus_area }));
  questionList.innerHTML = [
    section(1, "Which city has the highest median sale price?", answers[0], barChart(q1Items, "median_sale_price", { format: (value) => currency.format(value), highlight: q1.answer.cities, title: "Median sale price by city" }), "Each bar shows the median sale price for one city.") ,
    section(2, "Which city’s mean is furthest above its median?", answers[1], dualBarChart(q2Items), "Bars show mean / median sale price. Q2 uses all rows, including prices outside the valid-price scope."),
    section(3, "Which cities change rank when the price scope changes?", answers[2], rankChart(q3.cities_that_change_rank), "Only cities whose rank changes are shown. Moving right means a lower rank number was not retained."),
    section(4, "How did median sale price change from 2024 to 2025?", answers[3], barChart(q4Items, "percent_change", { format: (value) => percent.format(value) + "%", highlight: q4.answer.largest_increase, title: "Percent change in median sale price" }), "Positive bars indicate an increase; negative bars indicate a decrease."),
    section(5, "Which campus areas are slowest and fastest?", answers[4], barChart(q5Items, "median_days_on_market", { format: (value) => `${decimal.format(value)} days`, highlight: [...q5.answer.slowest, ...q5.answer.fastest], title: "Median days on market by campus area", label: (item) => item.campus_area }), "Days on market excludes rows missing either list date or contract date."),
    section(6, "What is the annual property-tax burden?", answers[5], barChart(q6Items, "tax_burden_percent", { format: (value) => `${decimal.format(value)}%`, highlight: [...q6.answer.highest, ...q6.answer.lowest], title: "Annual property tax as a percent of sale price", label: (item) => item.campus_area }), "The calculation sums annual tax and sale price after excluding invalid prices, missing tax, non-positive tax, and tax above 10% of sale price."),
  ].join("");
}

async function loadQuestions() {
  try {
    const response = await fetch("data/part1_answers.json");
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    renderQuestions(await response.json());
  } catch (error) {
    console.error(error);
    questionList.innerHTML = `<p class="error-message" role="alert">The analysis could not be loaded. Please refresh the page and try again.</p>`;
  }
}

loadQuestions();

const explorerState = {
  rows: [],
  sortKey: "medianPrice",
  sortDirection: "descending",
};

const $ = (selector) => document.querySelector(selector);
const numberValue = (value) => value === "" || value === null ? null : Number(value);
const medianValue = (values) => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const rowPriceValid = (row) => row.sale_price >= 10000 && row.sale_price <= 5000000;
const rowDays = (row) => row.list_date && row.contract_date
  ? Math.round((new Date(`${row.contract_date}T00:00:00`) - new Date(`${row.list_date}T00:00:00`)) / 86400000)
  : null;
const rowCity = (row) => `${row.city}, ${row.state}`;

function parseRow(row) {
  const parsed = { ...row };
  ["sale_price", "beds", "living_area_sqft", "year_built", "miles_to_campus", "latitude", "longitude", "tax_annual_amount"].forEach((key) => {
    parsed[key] = row[key] === "" ? null : Number(row[key]);
  });
  parsed.sale_year = row.sale_date ? row.sale_date.slice(0, 4) : "";
  parsed.days_on_market = rowDays(parsed);
  return parsed;
}

function fillOptions(selector, values, label = (value) => value) {
  const element = $(selector);
  const first = element.options[0];
  element.innerHTML = "";
  if (first) element.append(first);
  [...new Set(values.filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b), undefined, { numeric: true })).forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label(value);
    element.append(option);
  });
}

function selectedFilters() {
  return {
    campus: $("#filter-campus").value,
    city: $("#filter-city").value,
    year: $("#filter-year").value,
    beds: numberValue($("#filter-beds").value),
    minPrice: numberValue($("#filter-min-price").value) ?? 10000,
    maxPrice: numberValue($("#filter-max-price").value) ?? 5000000,
    minArea: numberValue($("#filter-min-area").value),
    maxArea: numberValue($("#filter-max-area").value),
    garage: $("#filter-garage").value,
    basement: $("#filter-basement").value,
    fireplace: $("#filter-fireplace").value,
  };
}

const urlFilterKeys = ["campus", "city", "year", "beds", "minPrice", "maxPrice", "minArea", "maxArea", "garage", "basement", "fireplace"];

function saveUrlState() {
  const filters = selectedFilters();
  const params = new URLSearchParams();
  urlFilterKeys.forEach((key) => {
    const value = filters[key];
    if (value !== "" && value !== null && value !== undefined && value !== "any") params.set(key, value);
  });
  const questionState = {
    q7Beds: $("#q7-beds").value,
    q8Min: $("#q8-min").value,
    q8Max: $("#q8-max").value,
    q9City: $("#q9-city").value,
    q9Year: $("#q9-year").value,
    q10Campus: $("#q10-campus").value,
    q10Budget: $("#q10-budget").value,
    q10Beds: $("#q10-beds").value,
  };
  Object.entries(questionState).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) params.set(key, value);
  });
  const url = `${window.location.pathname}${params.toString() ? `?${params}` : ""}${window.location.hash}`;
  window.history.replaceState({}, "", url);
}

function restoreFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const mappings = {
    campus: "#filter-campus", city: "#filter-city", year: "#filter-year", beds: "#filter-beds",
    garage: "#filter-garage", basement: "#filter-basement", fireplace: "#filter-fireplace",
  };
  Object.entries(mappings).forEach(([key, selector]) => {
    if (params.has(key)) $(selector).value = params.get(key);
  });
  ["minPrice", "maxPrice", "minArea", "maxArea"].forEach((key) => {
    if (params.has(key)) $(`#filter-${key.replace("Price", "-price").replace("Area", "-area")}`).value = params.get(key);
  });
  const questionMappings = {
    q7Beds: "#q7-beds", q8Min: "#q8-min", q8Max: "#q8-max", q9City: "#q9-city", q9Year: "#q9-year",
    q10Campus: "#q10-campus", q10Budget: "#q10-budget", q10Beds: "#q10-beds",
  };
  Object.entries(questionMappings).forEach(([key, selector]) => {
    if (params.has(key)) $(selector).value = params.get(key);
  });
}

function updateAreaRangeLabel() {
  const min = numberValue($("#filter-min-area").value);
  const max = numberValue($("#filter-max-area").value);
  $("#area-range-label").textContent = min === null && max === null
    ? "Any size"
    : `${min === null ? "0" : min.toLocaleString("en-US")}–${max === null ? "any" : max.toLocaleString("en-US")} sq ft`;
}

function syncAreaControls(source) {
  const minInput = $("#filter-min-area");
  const maxInput = $("#filter-max-area");
  const minRange = $("#filter-area-min-range");
  const maxRange = $("#filter-area-max-range");
  if (source === "min-range") minInput.value = minRange.value === "0" ? "" : minRange.value;
  if (source === "max-range") maxInput.value = maxRange.value === maxRange.max ? "" : maxRange.value;
  if (source === "min-input") minRange.value = minInput.value || 0;
  if (source === "max-input") maxRange.value = maxInput.value || maxRange.max;
  if (Number(minRange.value) > Number(maxRange.value)) {
    if (source.startsWith("min")) maxRange.value = minRange.value;
    else minRange.value = maxRange.value;
  }
  if (source === "min-range" || source === "max-range") {
    minInput.value = minRange.value === "0" ? "" : minRange.value;
    maxInput.value = maxRange.value === maxRange.max ? "" : maxRange.value;
  }
  updateAreaRangeLabel();
}

function featureMatches(row, key, value) {
  if (value === "any") return true;
  if (value === "unknown") return row[key] === "" || row[key] === null;
  return Number(row[key]) === (value === "yes" ? 1 : 0);
}

function filteredRows() {
  const filters = selectedFilters();
  return explorerState.rows.filter((row) => rowPriceValid(row)
    && (!filters.campus || row.university === filters.campus)
    && (!filters.city || rowCity(row) === filters.city)
    && (!filters.year || row.sale_year === filters.year)
    && (filters.beds === null || row.beds === filters.beds)
    && row.sale_price >= filters.minPrice && row.sale_price <= Math.min(filters.maxPrice, 5000000)
    && (filters.minArea === null || (row.living_area_sqft !== null && row.living_area_sqft >= filters.minArea))
    && (filters.maxArea === null || (row.living_area_sqft !== null && row.living_area_sqft <= filters.maxArea))
    && featureMatches(row, "has_garage", filters.garage)
    && featureMatches(row, "has_basement", filters.basement)
    && featureMatches(row, "has_fireplace", filters.fireplace));
}

function citySummaries(rows) {
  const grouped = new Map();
  rows.forEach((row) => {
    const city = rowCity(row);
    if (!grouped.has(city)) grouped.set(city, []);
    grouped.get(city).push(row);
  });
  return [...grouped.entries()].map(([city, group]) => ({
    city,
    sales: group.length,
    medianPrice: medianValue(group.map((row) => row.sale_price)),
    medianDays: medianValue(group.map((row) => row.days_on_market).filter((value) => value !== null)),
  }));
}

function renderExplorer() {
  const rows = filteredRows();
  const summaries = citySummaries(rows).sort((a, b) => {
    const first = a[explorerState.sortKey] ?? -Infinity;
    const second = b[explorerState.sortKey] ?? -Infinity;
    const comparison = typeof first === "string" ? first.localeCompare(second) : first - second;
    return explorerState.sortDirection === "ascending" ? comparison : -comparison;
  });
  $("#metric-sales").textContent = rows.length.toLocaleString("en-US");
  $("#metric-price").textContent = medianValue(rows.map((row) => row.sale_price)) === null ? "—" : currency.format(medianValue(rows.map((row) => row.sale_price)));
  const days = medianValue(rows.map((row) => row.days_on_market).filter((value) => value !== null));
  $("#metric-days").textContent = days === null ? "—" : `${decimal.format(days)} days`;
  $("#table-status").textContent = `${rows.length.toLocaleString("en-US")} sales · ${summaries.length} cities`;
  $("#results-table tbody").innerHTML = summaries.length ? summaries.map((item) => `<tr><td>${escapeHtml(item.city)}</td><td class="numeric">${item.sales.toLocaleString("en-US")}</td><td class="numeric">${currency.format(item.medianPrice)}</td><td class="numeric">${item.medianDays === null ? "—" : `${decimal.format(item.medianDays)} days`}</td></tr>`).join("") : `<tr><td colspan="4">No sales match these filters.</td></tr>`;
  document.querySelectorAll("#results-table th button").forEach((button) => {
    const active = button.dataset.sort === explorerState.sortKey;
    button.setAttribute("aria-sort", active ? explorerState.sortDirection : "none");
  });
  saveUrlState();
  updateMapMarkers();
}

function renderQ7() {
  const beds = Number($("#q7-beds").value);
  const rows = explorerState.rows.filter((row) => rowPriceValid(row) && row.beds === beds);
  const items = citySummaries(rows).filter((item) => item.medianPrice !== null).sort((a, b) => a.medianPrice - b.medianPrice);
  const lowest = items[0];
  $("#q7-answer").innerHTML = lowest ? `<strong>${escapeHtml(lowest.city)}</strong> has the lowest median at <strong>${currency.format(lowest.medianPrice)}</strong> (${lowest.sales} sales).` : "No sales match this bedroom count.";
  $("#q7-chart").innerHTML = items.length ? barChart(items, "medianPrice", { format: (value) => currency.format(value), highlight: lowest ? [lowest.city] : [], title: "Median sale price by city" }) : "";
}

function renderQ8() {
  const min = Math.max(10000, numberValue($("#q8-min").value) ?? 10000);
  const max = Math.min(5000000, numberValue($("#q8-max").value) ?? 5000000);
  const rows = explorerState.rows.filter((row) => rowPriceValid(row) && row.sale_price >= min && row.sale_price <= max);
  const items = citySummaries(rows).filter((item) => item.medianDays !== null).sort((a, b) => a.medianDays - b.medianDays);
  const shortest = items[0];
  $("#q8-answer").innerHTML = shortest ? `<strong>${escapeHtml(shortest.city)}</strong> is shortest at <strong>${decimal.format(shortest.medianDays)} days</strong> (${shortest.sales} sales).` : "No sales with both dates match this range.";
  $("#q8-chart").innerHTML = items.length ? barChart(items, "medianDays", { format: (value) => `${decimal.format(value)} days`, highlight: shortest ? [shortest.city] : [], title: "Median days on market by city" }) : "";
}

function renderQ9() {
  const city = $("#q9-city").value;
  const year = $("#q9-year").value;
  const rows = explorerState.rows.filter((row) => rowCity(row) === city && row.sale_year === year);
  const counts = Array.from({ length: 12 }, (_, index) => rows.filter((row) => Number(row.sale_date.slice(5, 7)) === index + 1).length);
  const max = Math.max(...counts, 0);
  const month = max ? new Date(2000, counts.indexOf(max), 1).toLocaleString("en-US", { month: "long" }) : null;
  $("#q9-answer").innerHTML = month ? `<strong>${month}</strong> has the most sales with <strong>${max}</strong> recorded.` : "No sales match this city and year.";
  $("#q9-chart").innerHTML = `<div class="month-chart">${counts.map((count, index) => `<div class="month-column"><span>${count}</span><i style="height:${max ? Math.max(4, count / max * 100) : 4}%"></i><small>${new Date(2000, index, 1).toLocaleString("en-US", { month: "short" })}</small></div>`).join("")}</div>`;
}

function renderQ10() {
  const campus = $("#q10-campus").value;
  const budget = Math.min(5000000, numberValue($("#q10-budget").value) ?? 5000000);
  const beds = numberValue($("#q10-beds").value) ?? 0;
  const rows = explorerState.rows.filter((row) => rowPriceValid(row) && row.university === campus && row.sale_price <= budget && row.beds >= beds);
  const medianMiles = medianValue(rows.map((row) => row.miles_to_campus).filter((value) => value !== null));
  $("#q10-answer").innerHTML = rows.length ? `The median distance is <strong>${decimal.format(medianMiles)} miles</strong> across <strong>${rows.length.toLocaleString("en-US")} sales</strong>.` : "No sales match these conditions.";
  $("#q10-chart").innerHTML = rows.length ? `<div class="distance-kpi"><strong>${decimal.format(medianMiles)}</strong><span>median miles to campus</span></div>` : "";
}

function renderDynamicQuestions() { renderQ7(); renderQ8(); renderQ9(); renderQ10(); saveUrlState(); }

function initializeExplorer(rows) {
  explorerState.rows = rows.map(parseRow);
  const data = explorerState.rows;
  fillOptions("#filter-campus", data.map((row) => row.university));
  fillOptions("#filter-city", data.map(rowCity));
  fillOptions("#filter-year", data.map((row) => row.sale_year));
  fillOptions("#filter-beds", data.map((row) => row.beds));
  fillOptions("#q7-beds", data.map((row) => row.beds), (value) => `${value} bedrooms`);
  fillOptions("#q9-city", data.map(rowCity));
  fillOptions("#q9-year", data.map((row) => row.sale_year));
  fillOptions("#q10-campus", data.map((row) => row.university));
  const maxArea = Math.ceil(Math.max(...data.map((row) => row.living_area_sqft || 0)) / 100) * 100;
  ["#filter-area-min-range", "#filter-area-max-range"].forEach((selector) => { $(selector).max = maxArea; });
  $("#filter-area-max-range").value = maxArea;
  restoreFiltersFromUrl();
  syncAreaControls("min-input");
  syncAreaControls("max-input");
  const params = new URLSearchParams(window.location.search);
  if (!params.has("q7Beds")) $("#q7-beds").value = "3";
  if (!params.has("q9City")) $("#q9-city").value = "Gainesville, FL";
  if (!params.has("q9Year")) $("#q9-year").value = "2025";
  $("#data-status").textContent = `${data.length.toLocaleString("en-US")} rows loaded`;
  renderExplorer();
  renderDynamicQuestions();
  document.querySelectorAll(".control-panel select, .control-panel input").forEach((element) => element.addEventListener("input", () => {
    if (element.id === "filter-area-min-range") syncAreaControls("min-range");
    if (element.id === "filter-area-max-range") syncAreaControls("max-range");
    if (element.id === "filter-min-area") syncAreaControls("min-input");
    if (element.id === "filter-max-area") syncAreaControls("max-input");
    renderExplorer();
  }));
  document.querySelectorAll("#q7-beds, #q8-min, #q8-max, #q9-city, #q9-year, #q10-campus, #q10-budget, #q10-beds").forEach((element) => element.addEventListener("input", renderDynamicQuestions));
  initializeMap();
}

function initializeMap() {
  updateMapMarkers();
}

function updateMapMarkers() {
  const grouped = new Map();
  explorerState.rows.forEach((row) => {
    if (!Number.isFinite(row.latitude) || !Number.isFinite(row.longitude)) return;
    const city = rowCity(row);
    if (!grouped.has(city)) grouped.set(city, []);
    grouped.get(city).push(row);
  });
  const locations = [...grouped.entries()].map(([city, rows]) => ({
    city,
    rows,
    latitude: medianValue(rows.map((row) => row.latitude)),
    longitude: medianValue(rows.map((row) => row.longitude)),
  }));
  const width = 1000;
  const height = 500;
  const projectX = (longitude) => ((longitude + 125) / 58) * width;
  const projectY = (latitude) => ((49 - latitude) / 25) * height;
  const activeCity = $("#filter-city").value;
  const markers = locations.map((location) => {
    const x = projectX(location.longitude);
    const y = projectY(location.latitude);
    const active = !activeCity || activeCity === location.city;
    const safeCity = escapeHtml(location.city);
    return `<g class="location-marker ${active ? "is-active" : "is-muted"}" tabindex="0" role="button" aria-label="Select ${safeCity}" data-city="${safeCity}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><title>${safeCity} · ${location.rows.length.toLocaleString("en-US")} sales</title><circle r="${active ? 9 : 7}"></circle><text x="12" y="4">${safeCity}</text><text x="12" y="18" class="location-count">${location.rows.length.toLocaleString("en-US")} sales</text></g>`;
  }).join("");
  $("#sales-map").innerHTML = `<svg class="simple-map" viewBox="0 0 ${width} ${height}" role="img" aria-label="City locations across the United States"><rect class="map-background" width="${width}" height="${height}" rx="14"></rect><path class="map-grid" d="M80 80H920M80 170H920M80 260H920M80 350H920M80 440H920M170 40V460M350 40V460M530 40V460M710 40V460M890 40V460"></path><text class="map-caption" x="30" y="35">Median sale locations · longitude −125 to −67 · latitude 24 to 49</text>${markers}</svg>`;
  document.querySelectorAll(".location-marker").forEach((marker) => {
    const select = () => { $("#filter-city").value = marker.dataset.city; renderExplorer(); $("#sales-map").scrollIntoView({ behavior: "smooth", block: "center" }); };
    marker.addEventListener("click", select);
    marker.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); select(); } });
  });
  const visible = locations.filter((location) => !activeCity || activeCity === location.city).length;
  $("#map-status").textContent = activeCityText(visible);
}

function activeCityText(visible) {
  const city = $("#filter-city").value;
  return city ? `${city} selected. Click another marker to change the city.` : `${visible} cities shown. Select a marker to filter by city.`;
}

function setupExplorer() {
  document.querySelectorAll("#results-table th button").forEach((button) => button.addEventListener("click", () => {
    if (explorerState.sortKey === button.dataset.sort) explorerState.sortDirection = explorerState.sortDirection === "ascending" ? "descending" : "ascending";
    else { explorerState.sortKey = button.dataset.sort; explorerState.sortDirection = button.dataset.sort === "city" ? "ascending" : "descending"; }
    renderExplorer();
  }));
  $("#reset-filters").addEventListener("click", () => {
    document.querySelectorAll(".control-panel select").forEach((element) => { element.value = element.options[0].value; });
    $("#filter-min-price").value = "10000";
    $("#filter-max-price").value = "5000000";
    $("#filter-min-area").value = "";
    $("#filter-max-area").value = "";
    $("#filter-area-min-range").value = 0;
    $("#filter-area-max-range").value = $("#filter-area-max-range").max;
    updateAreaRangeLabel();
    renderExplorer();
  });
  $("#theme-toggle").addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const dark = document.body.classList.contains("dark-mode");
    $("#theme-toggle").textContent = dark ? "Use light mode" : "Use dark mode";
    localStorage.setItem("campustown-theme", dark ? "dark" : "light");
  });
  if (localStorage.getItem("campustown-theme") === "dark") $("#theme-toggle").click();
}

setupExplorer();

function parseCsvFallback(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const next = text[index + 1];
    if (character === '"' && quoted && next === '"') { field += '"'; index += 1; }
    else if (character === '"') quoted = !quoted;
    else if (character === "," && !quoted) { row.push(field); field = ""; }
    else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && next === "\n") index += 1;
      row.push(field); field = "";
      if (row.some((value) => value !== "")) rows.push(row);
      row = [];
    } else field += character;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const headers = rows.shift().map((header) => header.trim());
  return rows.map((values) => headers.reduce((record, header, index) => {
    record[header] = values[index] ?? "";
    return record;
  }, {}));
}

async function loadDataset() {
  try {
    if (window.Papa) {
      Papa.parse("data/college_town_home_sales.csv", {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: (result) => initializeExplorer(result.data),
        error: () => loadDatasetWithFetch(),
      });
      return;
    }
    await loadDatasetWithFetch();
  } catch (error) {
    console.error(error);
    $("#data-status").textContent = "The full dataset could not be loaded. Check that the site is being served over HTTP.";
  }
}

async function loadDatasetWithFetch() {
  const response = await fetch("data/college_town_home_sales.csv");
  if (!response.ok) throw new Error(`Dataset request failed: ${response.status}`);
  initializeExplorer(parseCsvFallback(await response.text()));
}

loadDataset();
