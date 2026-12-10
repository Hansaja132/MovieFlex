import { searchMovies, searchMulti, searchShows } from "../api/movies";
import { renderMovieGrid } from "../components/movieCard";
import { attachSearchSuggestions } from "../components/searchSuggestions";
import { clearState, setEmptyState, setErrorState, setLoadingState } from "../components/state";
import { STATE_MESSAGES } from "../utils/messages";
import { getQueryParam, updateQueryParams } from "../utils/url";

const SEARCH_PAGE_SIZE = 24;
const VALID_FILTERS = new Set(["all", "movie", "tv"]);

let currentQuery = "";
let currentFilter = "all";
let currentPage = 1;
let totalPages = 1;

export function initSearchPage() {
  const form = document.getElementById("search-form");
  const input = document.getElementById("search-input");
  const loadMoreButton = document.getElementById("search-load-more");
  const filterButtons = Array.from(document.querySelectorAll(".search-filter"));

  if (!form || !input) return;

  const initialFilter = getQueryParam("filter");
  currentFilter = VALID_FILTERS.has(initialFilter) ? initialFilter : "all";
  syncFilterButtons(filterButtons, currentFilter);

  attachSearchSuggestions(form, input, {
    getFilter: () => currentFilter
  });

  filterButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      const nextFilter = button.dataset.filter;
      if (!VALID_FILTERS.has(nextFilter) || nextFilter === currentFilter) return;

      currentFilter = nextFilter;
      syncFilterButtons(filterButtons, currentFilter);
      updateQueryParams({
        q: input.value.trim() || null,
        filter: currentFilter === "all" ? null : currentFilter
      });

      if (input.value.trim()) {
        await runSearch(input.value.trim(), { append: false });
      }
    });
  });

  if (loadMoreButton) {
    loadMoreButton.addEventListener("click", async () => {
      await runSearch(currentQuery, { append: true });
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const query = input.value.trim();
    await runSearch(query, { append: false });
    updateQueryParams({
      q: query || null,
      filter: currentFilter === "all" ? null : currentFilter
    });
  });

  const initialQuery = getQueryParam("q") || "";
  input.value = initialQuery;

  if (initialQuery) {
    runSearch(initialQuery, { append: false });
  } else {
    setEmptyState(document.getElementById("search-state"), STATE_MESSAGES.promptSearch);
  }
}

function syncFilterButtons(buttons, activeFilter) {
  buttons.forEach((button) => {
    const isActive = button.dataset.filter === activeFilter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", isActive ? "true" : "false");
  });
}

async function runSearch(query, { append }) {
  const stateMount = document.getElementById("search-state");
  const gridMount = document.getElementById("search-results");
  const loadMoreButton = document.getElementById("search-load-more");

  if (!query) {
    if (gridMount) gridMount.innerHTML = "";
    setEmptyState(stateMount, STATE_MESSAGES.promptSearchInput);
    toggleLoadMore(loadMoreButton, 1, 1);
    return;
  }

  if (!append) {
    currentQuery = query;
    currentPage = 1;
    totalPages = 1;
    if (gridMount) gridMount.innerHTML = "";
  } else {
    if (currentPage >= totalPages) return;
    currentPage += 1;
  }

  setLoadingState(stateMount, STATE_MESSAGES.loadingSearch(query));

  try {
    const loader =
      currentFilter === "movie"
        ? searchMovies
        : currentFilter === "tv"
          ? searchShows
          : searchMulti;
    const data = await loader(query, currentPage);
    const rawResults = data?.results || [];
    const items =
      currentFilter === "all"
        ? rawResults.filter((item) => item.media_type === "movie" || item.media_type === "tv")
        : rawResults;
    totalPages = data?.total_pages || 1;

    if (!items.length) {
      if (append) {
        clearState(stateMount);
        toggleLoadMore(loadMoreButton, currentPage, currentPage);
        return;
      }

      setEmptyState(stateMount, STATE_MESSAGES.emptySearch);
      toggleLoadMore(loadMoreButton, 1, 1);
      return;
    }

    const defaultMediaType = currentFilter === "tv" ? "tv" : "movie";
    renderMovieGrid(gridMount, items.slice(0, SEARCH_PAGE_SIZE), {
      append,
      mediaType: defaultMediaType
    });
    clearState(stateMount);
    toggleLoadMore(loadMoreButton, currentPage, totalPages);
  } catch (error) {
    setErrorState(stateMount, error.message || STATE_MESSAGES.errorSearch);
  }
}

function toggleLoadMore(button, page, totalPages) {
  if (!button) return;
  const hasMore = page < totalPages;
  button.disabled = !hasMore;
  button.classList.toggle("hidden", !hasMore);
}
