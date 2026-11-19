const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const number = new Intl.NumberFormat("en-US");

const state = {
  cities: [],
  query: "",
  sortKey: "sales_count",
  sortDirection: "descending",
};

const elements = {
  summaryCards: document.querySelector("#summary-cards"),
  tableBody: document.querySelector("#city-table-body"),
  tableStatus: document.querySelector("#table-status"),
  tableCaption: document.querySelector("#table-caption"),
  search: document.querySelector("#city-search"),
  error: document.querySelector("#error-message"),
};

function formatValue(value, formatter = number) {
  return value === null || value === undefined ? "Not available" : formatter.format(value);
}

function renderSummary(summary) {
  const cards = [
    ["Completed sales", formatValue(summary.total_sales)],
    ["Median sale price", formatValue(summary.median_sale_price, currency)],
    ["Median days on market", `${formatValue(summary.median_days_on_market)} days`],
    ["Cities represented", formatValue(summary.cities_count)],
  ];

  elements.summaryCards.innerHTML = cards.map(([label, value]) => `
    <article class="summary-card">
      <span class="card-label">${label}</span>
      <strong class="card-value">${value}</strong>
    </article>
  `).join("");
}

function filteredAndSortedCities() {
  const query = state.query.trim().toLowerCase();
  const filtered = state.cities.filter((city) =>
    `${city.city} ${city.state}`.toLowerCase().includes(query)
  );

  return filtered.sort((first, second) => {
    const firstValue = first[state.sortKey];
    const secondValue = second[state.sortKey];
    const comparison = typeof firstValue === "string"
      ? firstValue.localeCompare(secondValue)
      : (firstValue ?? -Infinity) - (secondValue ?? -Infinity);
    return state.sortDirection === "ascending" ? comparison : -comparison;
  });
}

function renderCities() {
  const cities = filteredAndSortedCities();
  elements.tableBody.innerHTML = cities.length
    ? cities.map((city) => `
      <tr>
        <td><strong>${city.city}</strong>, ${city.state}</td>
        <td class="numeric">${formatValue(city.sales_count)}</td>
        <td class="numeric">${formatValue(city.median_sale_price, currency)}</td>
        <td class="numeric">${formatValue(city.median_days_on_market)} days</td>
      </tr>
    `).join("")
    : '<tr><td colspan="4">No cities match that search.</td></tr>';

  elements.tableStatus.textContent = `Showing ${number.format(cities.length)} of ${number.format(state.cities.length)} cities.`;
  elements.tableCaption.textContent = `City-level home sale summary. Showing ${number.format(cities.length)} cities.`;
  updateSortLabels();
}

function updateSortLabels() {
  document.querySelectorAll(".sort-button").forEach((button) => {
    const isActive = button.dataset.sort === state.sortKey;
    button.setAttribute("aria-sort", isActive ? state.sortDirection : "none");
  });
}

function setSort(key) {
  if (state.sortKey === key) {
    state.sortDirection = state.sortDirection === "ascending" ? "descending" : "ascending";
  } else {
    state.sortKey = key;
    state.sortDirection = key === "city" ? "ascending" : "descending";
  }
  renderCities();
}

async function loadSummary() {
  try {
    const response = await fetch("data/site_summary.json");
    if (!response.ok) throw new Error(`Summary request failed: ${response.status}`);
    const summary = await response.json();
    state.cities = summary.cities;
    renderSummary(summary);
    renderCities();
  } catch (error) {
    console.error(error);
    elements.summaryCards.innerHTML = "";
    elements.tableBody.innerHTML = "";
    elements.error.hidden = false;
  }
}

elements.search.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderCities();
});

document.querySelectorAll(".sort-button").forEach((button) => {
  button.addEventListener("click", () => setSort(button.dataset.sort));
});

loadSummary();
