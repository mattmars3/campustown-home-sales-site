const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const compactCurrency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 });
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
  const right = options.right ?? 180;
  const top = 14;
  const plotBottom = top + items.length * rowHeight;
  const height = plotBottom + (options.axisLabel ? 40 : 20);
  const values = items.map((item) => Number(item[valueKey]));
  const min = Math.min(...values, 0);
  const max = Math.max(...values, 1);
  const diverging = min < 0;
  const scaleMin = diverging ? min : 0;
  const scaleRange = Math.max(1, max - scaleMin);
  const plotWidth = width - left - right;
  const zeroX = left + ((0 - scaleMin) / scaleRange) * plotWidth;
  const ticks = options.axisLabel ? Array.from({ length: 5 }, (_, index) => {
    const value = scaleMin + (scaleRange * index) / 4;
    const x = left + (plotWidth * index) / 4;
    const label = options.axisFormat ? options.axisFormat(value) : decimal.format(value);
    return `<line x1="${x}" y1="${top - 2}" x2="${x}" y2="${plotBottom - 4}" class="chart-gridline"></line><text x="${x}" y="${plotBottom + 13}" text-anchor="middle" class="axis-note">${escapeHtml(label)}</text>`;
  }).join("") : "";
  const highlight = new Set(options.highlight ?? []);
  const rows = items.map((item, index) => {
    const value = Number(item[valueKey]);
    const y = top + index * rowHeight;
    const scaledWidth = Math.abs(value) / scaleRange * plotWidth;
    const barWidth = Math.max(2, scaledWidth);
    const barX = diverging && value < 0 ? zeroX - scaledWidth : (diverging ? zeroX : left);
    const label = escapeHtml(options.label ? options.label(item) : item.name || item.city || item.campus_area);
    const formatted = escapeHtml(options.format ? options.format(value, item) : decimal.format(value));
    const active = highlight.has(item.city || item.campus_area || item.name);
    return `<g class="chart-row ${active ? "is-highlighted" : ""}">
      <text x="${left - 12}" y="${y + 19}" text-anchor="end" class="chart-label">${label}</text>
      ${diverging ? `<rect x="${barX}" y="${y + 6}" width="${barWidth}" height="18" rx="4" class="chart-bar ${highlight.size && !active ? "chart-bar-muted" : ""}"></rect>` : `<rect x="${left}" y="${y + 6}" width="${barWidth}" height="18" rx="4" class="chart-bar ${highlight.size && !active ? "chart-bar-muted" : ""}"></rect>`}
      <text x="${diverging && value < 0 ? barX - 9 : (diverging ? barX + barWidth + 9 : left + barWidth + 9)}" y="${y + 19}" text-anchor="${diverging && value < 0 ? "end" : "start"}" class="chart-value">${formatted}</text>
    </g>`;
  }).join("");
  const axis = diverging ? `<line x1="${zeroX}" y1="${top - 2}" x2="${zeroX}" y2="${plotBottom - 4}" class="zero-line"></line>` : "";
  const axisTitle = options.axisLabel ? `<text x="${left + plotWidth / 2}" y="${height - 4}" text-anchor="middle" class="chart-axis-title">${escapeHtml(options.axisLabel)}</text>` : "";
  const legend = highlight.size ? `<div class="legend"><span><i class="legend-swatch"></i>Answer</span><span><i class="legend-swatch muted"></i>Other results</span></div>` : "";
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(options.title || "Bar chart")}">${ticks}${axis}${rows}${axisTitle}</svg>${legend}`;
}

function dualBarChart(items) {
  const width = 820;
  const left = 210;
  const right = 190;
  const rowHeight = 34;
  const top = 12;
  const plotBottom = top + items.length * rowHeight;
  const height = plotBottom + 40;
  const max = Math.max(...items.flatMap((item) => [item.mean_sale_price, item.median_sale_price]));
  const usable = width - left - right;
  const ticks = Array.from({ length: 5 }, (_, index) => {
    const value = (max * index) / 4;
    const x = left + (usable * index) / 4;
    return `<line x1="${x}" y1="${top - 2}" x2="${x}" y2="${plotBottom - 4}" class="chart-gridline"></line><text x="${x}" y="${plotBottom + 13}" text-anchor="middle" class="axis-note">${compactCurrency.format(value)}</text>`;
  }).join("");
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
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="City mean and median sale prices">${ticks}${rows}<text x="${left + usable / 2}" y="${height - 4}" text-anchor="middle" class="chart-axis-title">Sale price (USD)</text></svg><div class="legend"><span><i class="legend-swatch muted"></i>Mean</span><span><i class="legend-swatch"></i>Median</span></div>`;
}

function rankChart(items) {
  const width = 820;
  const left = 210;
  const right = 35;
  const rowHeight = 34;
  const top = 15;
  const height = top + items.length * rowHeight + 40;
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
      <text x="${x(item.all_rows_rank)}" y="${y + 7}" text-anchor="middle" class="rank-value">${item.all_rows_rank}</text>
      <text x="${x(item.valid_price_rank)}" y="${y + 31}" text-anchor="middle" class="rank-value">${item.valid_price_rank}</text>
    </g>`;
  }).join("");
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="All city rank changes between all rows and valid prices"><text x="${left}" y="10" class="axis-note">Rank 1</text><text x="${width - right}" y="10" text-anchor="end" class="axis-note">Rank ${maxRank}</text>${rows}<text x="${left + usable / 2}" y="${height - 4}" text-anchor="middle" class="chart-axis-title">City rank (lower is better)</text></svg><div class="legend"><span><i class="legend-swatch muted"></i>All rows</span><span><i class="legend-swatch"></i>Valid-price rows</span><small>Numbers above and below each line are the two ranks.</small></div>`;
}

function answerText(q1, q2, q3, q4, q5, q6) {
  const q3Changes = q3.cities_that_change_rank.map((item) => `${item.city} (${item.rank_change > 0 ? "down" : "up"} ${Math.abs(item.rank_change)} ${Math.abs(item.rank_change) === 1 ? "place" : "places"})`).join(", ");
  const q2Winner = q2.cities.find((item) => q2.answer.cities.includes(item.city));
  const q4Winner = q4.campus_areas.find((item) => q4.answer.largest_increase.includes(item.campus_area));
  const q4Decreases = q4.campus_areas.filter((item) => q4.answer.decreases.includes(item.campus_area)).map((item) => `${item.campus_area} (${percent.format(item.percent_change)}%)`).join(", ");
  const q5Slowest = q5.campus_areas.find((item) => q5.answer.slowest.includes(item.campus_area));
  const q5Fastest = q5.campus_areas.filter((item) => q5.answer.fastest.includes(item.campus_area));
  const q6Highest = q6.campus_areas.find((item) => q6.answer.highest.includes(item.campus_area));
  const q6Lowest = q6.campus_areas.find((item) => q6.answer.lowest.includes(item.campus_area));
  return [
    `<strong>${q1.answer.cities.join(" and ")}</strong> has the highest median sale price at <strong>${currency.format(q1.answer.median_sale_price)}</strong>.`,
    `<strong>${q2.answer.cities.join(" and ")}</strong> has the largest mean-above-median gap at <strong>${decimal.format(q2.answer.gap_percent)}%</strong> (mean ${currency.format(q2Winner.mean_sale_price)} versus median ${currency.format(q2Winner.median_sale_price)}). A small number of high-priced sales pull the mean upward more than the median.`,
    `<strong>${q3Changes}</strong> change rank when prices outside the $10,000–$5,000,000 analysis scope are excluded.`,
    `<strong>${q4.answer.largest_increase.join(" and ")}</strong> has the largest 2024–2025 increase at <strong>${percent.format(q4Winner.percent_change)}%</strong>; decreases occurred in ${q4Decreases}.`,
    `The slowest campus area is <strong>${q5.answer.slowest.join(" and ")}</strong> at <strong>${decimal.format(q5Slowest.median_days_on_market)} days</strong>; the fastest areas are <strong>${q5Fastest.map((item) => `${item.campus_area} (${decimal.format(item.median_days_on_market)} days)`).join(", ")}</strong>.`,
    `The highest tax burden is at <strong>${q6.answer.highest.join(" and ")}</strong> at <strong>${decimal.format(q6Highest.tax_burden_percent)}%</strong>; the lowest is at <strong>${q6.answer.lowest.join(" and ")}</strong> at <strong>${decimal.format(q6Lowest.tax_burden_percent)}%</strong>.`,
  ];
}

function section(number, title, answer, chart, note = "") {
  return `<article class="question-card">
    <div class="question-number">Q${number}</div>
    <div class="question-content">
      <h3>${title}</h3>
      <p class="answer">${answer}</p>
      ${note ? `<p class="chart-note">${note}</p>` : ""}
      <div class="chart-wrap" tabindex="0" role="region" aria-label="${escapeHtml(title)} chart; scroll horizontally to view the full chart">${chart}</div>
    </div>
  </article>`;
}

function renderQuestions(data) {
  const { q1, q2, q3, q4, q5, q6 } = data.questions;
  const answers = answerText(q1, q2, q3, q4, q5, q6);
  const q1Items = q1.cities.map((item) => ({ ...item, name: item.city }));
  const q2Items = q2.cities;
  const validRanks = new Map(q3.valid_price_rows.map((item) => [item.name, item.rank]));
  const q3Items = q3.all_rows.map((item) => ({
    city: item.name,
    all_rows_rank: item.rank,
    valid_price_rank: validRanks.get(item.name),
  }));
  const q4Items = q4.campus_areas.map((item) => ({ ...item, name: item.campus_area }));
  const q5Items = q5.campus_areas.map((item) => ({ ...item, name: item.campus_area }));
  const q6Items = q6.campus_areas.map((item) => ({ ...item, name: item.campus_area }));
  questionList.innerHTML = [
    section(1, "Which city has the highest median sale price?", answers[0], barChart(q1Items, "median_sale_price", { format: (value) => currency.format(value), axisFormat: (value) => compactCurrency.format(value), axisLabel: "Median sale price (USD)", highlight: q1.answer.cities, title: "Median sale price by city" }), "Each bar shows the median sale price for one city.") ,
    section(2, "Which city’s mean is furthest above its median?", answers[1], dualBarChart(q2Items), "Bars show mean / median sale price. Q2 uses all rows, including prices outside the valid-price scope."),
    section(3, "Which cities change rank when the price scope changes?", answers[2], rankChart(q3Items), "Both complete rankings are shown for every city. The written answer identifies the cities whose positions changed."),
    section(4, "How did median sale price change from 2024 to 2025?", answers[3], barChart(q4Items, "percent_change", { format: (value) => percent.format(value) + "%", axisFormat: (value) => `${decimal.format(value)}%`, axisLabel: "Change in median sale price (%)", highlight: q4.answer.largest_increase, title: "Percent change in median sale price" }), "Positive bars indicate an increase; negative bars indicate a decrease."),
    section(5, "Which campus areas are slowest and fastest?", answers[4], barChart(q5Items, "median_days_on_market", { format: (value) => `${decimal.format(value)} days`, axisFormat: (value) => `${decimal.format(value)}`, axisLabel: "Median days on market (days)", highlight: [...q5.answer.slowest, ...q5.answer.fastest], title: "Median days on market by campus area", label: (item) => item.campus_area }), "Q5 uses valid-price sales and excludes rows missing either list date or contract date."),
    section(6, "What is the annual property-tax burden?", answers[5], barChart(q6Items, "tax_burden_percent", { format: (value) => `${decimal.format(value)}%`, axisFormat: (value) => `${decimal.format(value)}%`, axisLabel: "Annual tax as a share of sale price (%)", highlight: [...q6.answer.highest, ...q6.answer.lowest], title: "Annual property tax as a percent of sale price", label: (item) => item.campus_area }), "The calculation sums annual tax and sale price after excluding invalid prices, missing tax, non-positive tax, and tax above 10% of sale price."),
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

let salesMap;
let mapMarkers;

const $ = (selector) => document.querySelector(selector);
const numberValue = (value) => value === "" || value === null ? null : Number(value);
const medianValue = (values) => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const joinList = (values) => values.length < 2
  ? (values[0] ?? "")
  : values.length === 2
    ? `${values[0]} and ${values[1]}`
    : `${values.slice(0, -1).join(", ")}, and ${values[values.length - 1]}`;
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
  const compareType = $("#compare-type").value;
  const compareA = $("#compare-a").value;
  const compareB = $("#compare-b").value;
  if (compareType) params.set("compareType", compareType);
  if (compareA) params.set("compareA", compareA);
  if (compareB) params.set("compareB", compareB);
  if (document.body.classList.contains("dark-mode")) params.set("theme", "dark");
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
  if (params.has("compare-type")) $("#compare-type").value = params.get("compare-type");
  if (params.has("compareType")) $("#compare-type").value = params.get("compareType");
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
  renderComparison();
}

function comparisonValues() {
  return $("#compare-type").value === "campus"
    ? explorerState.rows.map((row) => row.university)
    : explorerState.rows.map(rowCity);
}

function renderComparison() {
  const type = $("#compare-type").value;
  const first = $("#compare-a").value;
  const second = $("#compare-b").value;
  const rows = filteredRows();
  const groups = type === "campus"
    ? [rows.filter((row) => row.university === first), rows.filter((row) => row.university === second)]
    : [rows.filter((row) => rowCity(row) === first), rows.filter((row) => rowCity(row) === second)];
  const cards = groups.map((group, index) => {
    const name = index === 0 ? first : second;
    const medianPrice = medianValue(group.map((row) => row.sale_price));
    return `<article class="comparison-card"><span>${index === 0 ? "Location A" : "Location B"}</span><h4>${escapeHtml(name || "Choose a location")}</h4><strong>${group.length ? currency.format(medianPrice) : "—"}</strong><small>median sale price</small><strong>${group.length.toLocaleString("en-US")}</strong><small>matching sales</small></article>`;
  });
  $("#comparison-results").innerHTML = cards.join("");
}

function initializeComparison() {
  const params = new URLSearchParams(window.location.search);
  const type = params.get("compareType") === "campus" ? "campus" : "city";
  $("#compare-type").value = type;
  const values = [...new Set(comparisonValues().filter(Boolean))].sort((a, b) => a.localeCompare(b));
  ["#compare-a", "#compare-b"].forEach((selector) => fillOptions(selector, values));
  const savedA = params.get("compareA");
  const savedB = params.get("compareB");
  $("#compare-a").value = values.includes(savedA) ? savedA : values[0];
  $("#compare-b").value = values.includes(savedB) ? savedB : values[1] || values[0];
  renderComparison();
}

function updateComparisonOptions() {
  const values = [...new Set(comparisonValues().filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const previousA = $("#compare-a").value;
  const previousB = $("#compare-b").value;
  ["#compare-a", "#compare-b"].forEach((selector) => fillOptions(selector, values));
  $("#compare-a").value = values.includes(previousA) ? previousA : values[0];
  $("#compare-b").value = values.includes(previousB) ? previousB : values[1] || values[0];
  renderComparison();
  saveUrlState();
}

function renderQ7() {
  const beds = Number($("#q7-beds").value);
  const rows = explorerState.rows.filter((row) => rowPriceValid(row) && row.beds === beds);
  const items = citySummaries(rows).filter((item) => item.medianPrice !== null).sort((a, b) => a.medianPrice - b.medianPrice);
  const lowestPrice = items[0]?.medianPrice;
  const lowest = items.filter((item) => item.medianPrice === lowestPrice);
  const lowestNames = joinList(lowest.map((item) => escapeHtml(item.city)));
  const lowestSales = lowest.map((item) => `${escapeHtml(item.city)}: ${item.sales.toLocaleString("en-US")} sales`).join("; ");
  $("#q7-answer").innerHTML = lowest.length ? `<strong>${lowestNames}</strong> ${lowest.length > 1 ? "tie for" : "has"} the lowest median at <strong>${currency.format(lowestPrice)}</strong>. Sales used: ${lowestSales}.` : "No sales match this bedroom count.";
  $("#q7-chart").innerHTML = items.length ? `<div class="mini-chart-heading">Median sale price by city <span>Sale price · sales used</span></div>${barChart(items, "medianPrice", { format: (value, item) => `${currency.format(value)} · ${item.sales.toLocaleString("en-US")} sales`, axisFormat: (value) => compactCurrency.format(value), axisLabel: "Median sale price (USD)", highlight: lowest.map((item) => item.city), title: "Q7 median sale price by city" })}` : "";
}

function renderQ8() {
  const min = Math.max(10000, numberValue($("#q8-min").value) ?? 10000);
  const max = Math.min(5000000, numberValue($("#q8-max").value) ?? 5000000);
  const rows = explorerState.rows.filter((row) => rowPriceValid(row) && row.sale_price >= min && row.sale_price <= max);
  const items = citySummaries(rows)
    .filter((item) => item.medianDays !== null)
    .map((item) => ({ ...item, usedSales: rows.filter((row) => rowCity(row) === item.city && row.days_on_market !== null).length }))
    .sort((a, b) => a.medianDays - b.medianDays || a.city.localeCompare(b.city));
  const shortestDays = items[0]?.medianDays;
  const shortest = items.filter((item) => item.medianDays === shortestDays);
  const shortestNames = joinList(shortest.map((item) => escapeHtml(item.city)));
  const salesUsed = shortest.map((item) => `${escapeHtml(item.city)}: ${item.usedSales.toLocaleString("en-US")} sales with both dates`).join("; ");
  $("#q8-answer").innerHTML = shortest.length ? `<strong>${shortestNames}</strong> ${shortest.length > 1 ? "tie for the shortest" : "has the shortest"} median time on market at <strong>${decimal.format(shortestDays)} days</strong>. Sales used: ${salesUsed}.` : "No sales with both dates match this range.";
  $("#q8-chart").innerHTML = items.length ? `<div class="mini-chart-heading">Median days on market by city <span>Days · sales with both dates</span></div>${barChart(items, "medianDays", { format: (value, item) => `${decimal.format(value)} days · ${item.usedSales.toLocaleString("en-US")} sales`, axisFormat: (value) => decimal.format(value), axisLabel: "Median days on market (days)", highlight: shortest.map((item) => item.city), title: "Q8 median days on market by city" })}` : "";
}

function renderQ9() {
  const city = $("#q9-city").value;
  const year = $("#q9-year").value;
  const rows = explorerState.rows.filter((row) => rowCity(row) === city && row.sale_year === year);
  const counts = Array.from({ length: 12 }, (_, index) => rows.filter((row) => Number(row.sale_date.slice(5, 7)) === index + 1).length);
  const max = Math.max(...counts, 0);
  const peakMonths = max ? counts.map((count, index) => count === max ? new Date(2000, index, 1).toLocaleString("en-US", { month: "long" }) : null).filter(Boolean) : [];
  $("#q9-answer").innerHTML = peakMonths.length ? `<strong>${joinList(peakMonths)}</strong> ${peakMonths.length > 1 ? "tie" : "has"} the most sales with <strong>${max.toLocaleString("en-US")}</strong>${peakMonths.length > 1 ? " each" : " recorded"}.` : "No sales match this city and year.";
  const peakLegend = peakMonths.length ? `<div class="legend"><span><i class="legend-swatch"></i>Most sales</span></div>` : "";
  $("#q9-chart").innerHTML = `<div class="mini-chart-heading">Monthly sales count <span>Sales per month · recorded sale dates</span></div><div class="month-chart" aria-label="Monthly sales counts">${counts.map((count, index) => `<div class="month-column ${max > 0 && count === max ? "is-highlighted" : ""}"><span>${count.toLocaleString("en-US")}</span><i style="height:${max ? Math.max(4, count / max * 100) : 4}%"></i><small>${new Date(2000, index, 1).toLocaleString("en-US", { month: "short" })}</small></div>`).join("")}</div>${peakLegend}`;
}

function renderQ10() {
  const campus = $("#q10-campus").value;
  const budget = Math.min(5000000, numberValue($("#q10-budget").value) ?? 5000000);
  const beds = numberValue($("#q10-beds").value) ?? 0;
  const rows = explorerState.rows.filter((row) => rowPriceValid(row) && row.university === campus && row.sale_price <= budget && row.beds >= beds);
  const medianMiles = medianValue(rows.map((row) => row.miles_to_campus).filter((value) => value !== null));
  $("#q10-answer").innerHTML = rows.length ? `The median distance is <strong>${decimal.format(medianMiles)} miles</strong> across <strong>${rows.length.toLocaleString("en-US")} sales</strong>.` : "No sales match these conditions.";
  if (!rows.length) { $("#q10-chart").innerHTML = ""; return; }
  const maxDistance = Math.max(...rows.map((row) => row.miles_to_campus));
  const binSize = 1;
  const bins = Array.from({ length: Math.ceil(maxDistance / binSize) }, (_, index) => ({
    label: `${index}–${index + 1}`,
    count: rows.filter((row) => row.miles_to_campus >= index && row.miles_to_campus < index + 1).length,
  }));
  const maxBin = Math.max(...bins.map((bin) => bin.count), 1);
  $("#q10-chart").innerHTML = `<div class="mini-chart-heading">Distance distribution <span>Miles to campus · sales per 1-mile band</span></div><div class="distance-kpi"><strong>${decimal.format(medianMiles)}</strong><span>median miles to campus</span></div><div class="distance-chart" aria-label="Distance to campus distribution">${bins.map((bin) => `<div class="distance-column"><i style="height:${Math.max(3, bin.count / maxBin * 100)}%" title="${bin.count} sales from ${bin.label} miles"></i><small>${bin.label}</small></div>`).join("")}</div>`;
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
  initializeComparison();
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
  $("#compare-type").addEventListener("change", updateComparisonOptions);
  document.querySelectorAll("#compare-a, #compare-b").forEach((element) => element.addEventListener("change", () => { renderComparison(); saveUrlState(); }));
  initializeMap();
}

function initializeMap() {
  if (!window.L) {
    $("#map-status").textContent = "The map base layer could not load. The location filter is still available above.";
    return;
  }
  salesMap = window.L.map("sales-map", { scrollWheelZoom: false }).setView([39.5, -89.5], 4);
  window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(salesMap);
  mapMarkers = window.L.layerGroup().addTo(salesMap);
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
  if (!salesMap || !mapMarkers) return;
  mapMarkers.clearLayers();
  const activeCity = $("#filter-city").value;
  locations.forEach((location) => {
    const active = !activeCity || activeCity === location.city;
    const marker = window.L.circleMarker([location.latitude, location.longitude], {
      radius: active ? 9 : 6,
      color: "#ffffff",
      weight: 2,
      fillColor: active ? "#d56442" : "#647584",
      fillOpacity: active ? 0.95 : 0.45,
    }).addTo(mapMarkers);
    marker.bindTooltip(`${escapeHtml(location.city)} · ${location.rows.length.toLocaleString("en-US")} sales`, { direction: "top" });
    marker.on("click", () => {
      $("#filter-city").value = location.city;
      renderExplorer();
    });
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
    updateThemeButton(dark);
    localStorage.setItem("campustown-theme", dark ? "dark" : "light");
    saveUrlState();
  });
  const theme = new URLSearchParams(window.location.search).get("theme") || localStorage.getItem("campustown-theme");
  if (theme === "dark") $("#theme-toggle").click();
}

function updateThemeButton(dark) {
  const button = $("#theme-toggle");
  button.textContent = dark ? "Use light mode" : "Use dark mode";
  button.setAttribute("aria-pressed", String(dark));
  button.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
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
