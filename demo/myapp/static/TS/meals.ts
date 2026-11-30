// API Card
// API Name:        TheMealDB
// Base URL:        https://www.themealdb.com/api/json/v1/1
// Endpoint used:   /search.php?s={query}
// HTTP method:     GET
// Status code seen: 200
// Fields used:     idMeal, strMeal, strCategory, strArea, strMealThumb

interface Meal {
  idMeal: string;
  strMeal: string;
  strCategory: string;
  strArea: string;
  strMealThumb: string;
}

interface MealResponse {
  meals: Meal[] | null;
}

const searchForm = document.getElementById("searchForm") as HTMLFormElement | null;
const queryInput = document.getElementById("queryInput") as HTMLInputElement | null;
const searchBtn = document.getElementById("searchBtn") as HTMLButtonElement | null;
const statusEl = document.getElementById("status") as HTMLParagraphElement | null;
const resultsEl = document.getElementById("results") as HTMLDivElement | null;

if (!searchForm || !queryInput || !searchBtn || !statusEl || !resultsEl) {
  throw new Error("Required DOM elements for meals search are missing.");
}

async function getJSON<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

function setStatus(text: string): void {
  if (statusEl) {
    statusEl.textContent = text;
  }
}

function createCard(item: Meal): HTMLElement {
  const card = document.createElement("div");
  card.className = "card";

  const img = document.createElement("img");
  img.src = item.strMealThumb;
  img.alt = item.strMeal;

  const title = document.createElement("h3");
  title.textContent = item.strMeal;

  const details = document.createElement("p");
  details.textContent = `${item.strCategory} • ${item.strArea}`;

  card.append(img, title, details);
  return card;
}

function render(items: Meal[]): void {
  if (!resultsEl) {
    return;
  }

  resultsEl.innerHTML = "";
  if (items.length === 0) {
    setStatus("No results found.");
    return;
  }

  for (const item of items) {
    resultsEl.appendChild(createCard(item));
  }
  setStatus(`Loaded ${items.length} result(s).`);
}

function buildURL(query: string): string {
  return `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`;
}

async function search(): Promise<void> {
  if (!queryInput || !searchBtn || !resultsEl) {
    return;
  }

  const query = queryInput.value.trim();
  if (!query) {
    setStatus("Please enter a search term.");
    return;
  }

  searchBtn.disabled = true;
  setStatus("Loading...");
  resultsEl.innerHTML = "";

  try {
    const data = await getJSON<MealResponse>(buildURL(query));
    const items: Meal[] = data.meals ?? [];
    render(items);
    localStorage.setItem("lastQuery", query);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    setStatus(`Load failed: ${msg}`);
  } finally {
    searchBtn.disabled = false;
  }
}

searchForm.addEventListener("submit", (event: SubmitEvent): void => {
  event.preventDefault();
  void search();
});

document.addEventListener("DOMContentLoaded", (): void => {
  const lastQuery = localStorage.getItem("lastQuery");
  if (lastQuery && queryInput) {
    queryInput.value = lastQuery;
    void search();
  }
});
