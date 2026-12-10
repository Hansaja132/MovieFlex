import { searchMovies, searchMulti, searchShows } from "../api/movies";
import { getPosterUrl } from "../utils/images";

const DEBOUNCE_MS = 240;
const MIN_QUERY_LENGTH = 2;
const MAX_SUGGESTIONS = 6;

export function attachSearchSuggestions(form, input, { getFilter = () => "all" } = {}) {
  if (!form || !input) return;

  form.classList.add("has-suggestions");

  const dropdown = document.createElement("div");
  dropdown.className = "search-suggestions hidden";
  dropdown.setAttribute("role", "listbox");
  dropdown.setAttribute("aria-label", "Search suggestions");
  form.appendChild(dropdown);

  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-expanded", "false");

  let debounceTimer = null;
  let activeRequestId = 0;
  let activeIndex = -1;

  const closeDropdown = () => {
    dropdown.classList.add("hidden");
    dropdown.innerHTML = "";
    activeIndex = -1;
    input.setAttribute("aria-expanded", "false");
  };

  const getItems = () => Array.from(dropdown.querySelectorAll(".search-suggestion"));

  const updateActiveItem = (nextIndex) => {
    const items = getItems();
    if (!items.length) return;

    activeIndex = (nextIndex + items.length) % items.length;
    items.forEach((item, index) => {
      const isSelected = index === activeIndex;
      item.classList.toggle("is-active", isSelected);
      item.setAttribute("aria-selected", isSelected ? "true" : "false");
    });
  };

  const fetchAndRender = async (query) => {
    const requestId = ++activeRequestId;
    const filter = getFilter();

    try {
      const loader =
        filter === "movie" ? searchMovies : filter === "tv" ? searchShows : searchMulti;
      const data = await loader(query, 1);

      if (requestId !== activeRequestId) return;

      const rawResults = data?.results || [];
      const items = rawResults
        .filter((item) => {
          if (filter === "movie" || filter === "tv") return true;
          return item.media_type === "movie" || item.media_type === "tv";
        })
        .slice(0, MAX_SUGGESTIONS);

      if (!items.length) {
        dropdown.innerHTML = `<p class="search-suggestions__empty">No matches for "${escapeHtml(query)}"</p>`;
        dropdown.classList.remove("hidden");
        input.setAttribute("aria-expanded", "true");
        activeIndex = -1;
        return;
      }

      dropdown.innerHTML = `
        <ul class="search-suggestions__list">
          ${items.map((item) => renderSuggestionItem(item, filter)).join("")}
        </ul>
      `;
      dropdown.classList.remove("hidden");
      input.setAttribute("aria-expanded", "true");
      activeIndex = -1;
    } catch {
      if (requestId === activeRequestId) {
        closeDropdown();
      }
    }
  };

  input.addEventListener("input", () => {
    const query = input.value.trim();
    clearTimeout(debounceTimer);

    if (query.length < MIN_QUERY_LENGTH) {
      activeRequestId += 1;
      closeDropdown();
      return;
    }

    debounceTimer = setTimeout(() => {
      fetchAndRender(query);
    }, DEBOUNCE_MS);
  });

  input.addEventListener("keydown", (event) => {
    if (dropdown.classList.contains("hidden")) return;

    const items = getItems();
    if (!items.length) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      updateActiveItem(activeIndex + 1);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      updateActiveItem(activeIndex - 1);
      return;
    }

    if (event.key === "Escape") {
      closeDropdown();
      return;
    }

    if (event.key === "Enter" && activeIndex >= 0 && items[activeIndex]) {
      event.preventDefault();
      items[activeIndex].click();
    }
  });

  form.addEventListener("submit", () => {
    clearTimeout(debounceTimer);
    activeRequestId += 1;
    closeDropdown();
  });

  document.addEventListener("click", (event) => {
    if (!form.contains(event.target)) {
      closeDropdown();
    }
  });
}

function renderSuggestionItem(item, filter) {
  const mediaType =
    item.media_type === "tv" || item.media_type === "movie"
      ? item.media_type
      : filter === "tv"
        ? "tv"
        : "movie";
  const title = item.title || item.name || "Untitled";
  const releaseDate = item.release_date || item.first_air_date || "";
  const year = /^\d{4}/.test(releaseDate) ? releaseDate.slice(0, 4) : "";
  const rating = Number(item.vote_average) > 0 ? `★ ${Number(item.vote_average).toFixed(1)}` : "";
  const typeLabel = mediaType === "tv" ? "TV Show" : "Movie";
  const href = `movie.html?id=${encodeURIComponent(item.id)}${mediaType === "tv" ? "&type=tv" : ""}`;
  const metaParts = [typeLabel, year, rating].filter(Boolean);

  return `
    <li>
      <a class="search-suggestion" role="option" aria-selected="false" href="${href}">
        <img
          class="search-suggestion__poster"
          src="${getPosterUrl(item.poster_path, "w92")}"
          alt=""
          width="36"
          height="54"
          loading="lazy"
          decoding="async"
        />
        <span class="search-suggestion__info">
          <span class="search-suggestion__title">${escapeHtml(title)}</span>
          <span class="search-suggestion__meta">${escapeHtml(metaParts.join(" · "))}</span>
        </span>
      </a>
    </li>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
