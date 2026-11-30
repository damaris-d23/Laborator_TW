"use strict";
// API Card
// API Name:        TheMealDB
// Base URL:        https://www.themealdb.com/api/json/v1/1
// Endpoint used:   /search.php?s={query}
// HTTP method:     GET
// Status code seen: 200
// Fields used:     idMeal, strMeal, strCategory, strArea, strMealThumb
const searchForm = document.getElementById("searchForm");
const queryInput = document.getElementById("queryInput");
const searchBtn = document.getElementById("searchBtn");
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
if (!searchForm || !queryInput || !searchBtn || !statusEl || !resultsEl) {
    throw new Error("Required DOM elements for meals search are missing.");
}
async function getJSON(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        return (await response.json());
    }
    finally {
        clearTimeout(timer);
    }
}
function setStatus(text) {
    if (statusEl) {
        statusEl.textContent = text;
    }
}
function createCard(item) {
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
function render(items) {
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
function buildURL(query) {
    return `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`;
}
async function search() {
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
        const data = await getJSON(buildURL(query));
        const items = data.meals ?? [];
        render(items);
        localStorage.setItem("lastQuery", query);
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setStatus(`Load failed: ${msg}`);
    }
    finally {
        searchBtn.disabled = false;
    }
}
searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    void search();
});
document.addEventListener("DOMContentLoaded", () => {
    const lastQuery = localStorage.getItem("lastQuery");
    if (lastQuery && queryInput) {
        queryInput.value = lastQuery;
        void search();
    }
});
