import {
  getAiringTodayShows,
  getNowPlayingMovies,
  getOnTheAirShows,
  getPopularMovies,
  getPopularShows,
  getTopRatedMovies,
  getTopRatedShows,
  getUpcomingMovies
} from "../api/movies";
import { renderMovieGrid } from "../components/movieCard";
import { attachSearchSuggestions } from "../components/searchSuggestions";
import { clearState, setEmptyState, setErrorState, setLoadingState } from "../components/state";
import { STATE_MESSAGES } from "../utils/messages";

const SECTION_PAGE_SIZE = 12;
const SECTIONS = [
  {
    key: "popular",
    stateId: "popular-state",
    gridId: "popular-grid",
    buttonId: "popular-load-more",
    loader: (page) => loadMixedMedia(getPopularMovies, getPopularShows, page),
    emptyMessage: STATE_MESSAGES.emptyPopular
  },
  {
    key: "now-playing",
    stateId: "now-playing-state",
    gridId: "now-playing-grid",
    buttonId: "now-playing-load-more",
    loader: (page) => loadMixedMedia(getNowPlayingMovies, getOnTheAirShows, page),
    emptyMessage: STATE_MESSAGES.emptyNowPlaying
  },
  {
    key: "upcoming",
    stateId: "upcoming-state",
    gridId: "upcoming-grid",
    buttonId: "upcoming-load-more",
    loader: (page) => loadMixedMedia(getUpcomingMovies, getAiringTodayShows, page),
    emptyMessage: STATE_MESSAGES.emptyUpcoming
  },
  {
    key: "recommended-movies",
    stateId: "recommended-movies-state",
    gridId: "recommended-movies-grid",
    buttonId: "recommended-movies-load-more",
    loader: getTopRatedMovies,
    mediaType: "movie",
    emptyMessage: STATE_MESSAGES.emptyRecommendedMovies
  },
  {
    key: "recommended-shows",
    stateId: "recommended-shows-state",
    gridId: "recommended-shows-grid",
    buttonId: "recommended-shows-load-more",
    loader: getTopRatedShows,
    mediaType: "tv",
    emptyMessage: STATE_MESSAGES.emptyRecommendedShows
  }
];

export async function initHomePage() {
  const heroForm = document.querySelector(".hero-search");
  const heroInput = heroForm?.querySelector('input[name="q"]');
  attachSearchSuggestions(heroForm, heroInput);

  await Promise.all(SECTIONS.map((section) => renderSection(section)));
}

async function renderSection(section) {
  const stateMount = document.getElementById(section.stateId);
  const gridMount = document.getElementById(section.gridId);
  const button = document.getElementById(section.buttonId);

  section.page = 1;
  section.totalPages = 1;

  if (button) {
    button.disabled = true;
    button.classList.add("hidden");
    button.addEventListener("click", async () => {
      await loadMore(section);
    });
  }

  setLoadingState(stateMount, STATE_MESSAGES.loadingMovies);
  if (gridMount) gridMount.innerHTML = "";

  try {
    const data = await section.loader(section.page);
    const movies = data?.results || [];
    section.totalPages = data?.total_pages || 1;

    if (!movies.length) {
      setEmptyState(stateMount, section.emptyMessage);
      return;
    }

    renderMovieGrid(gridMount, movies.slice(0, SECTION_PAGE_SIZE), {
      mediaType: section.mediaType || "movie"
    });
    clearState(stateMount);
    toggleLoadMore(button, section.page, section.totalPages);
  } catch (error) {
    setErrorState(stateMount, error.message || STATE_MESSAGES.errorSection);
  }
}

async function loadMore(section) {
  const stateMount = document.getElementById(section.stateId);
  const gridMount = document.getElementById(section.gridId);
  const button = document.getElementById(section.buttonId);

  if (section.page >= section.totalPages) return;
  section.page += 1;
  if (button) button.disabled = true;

  setLoadingState(stateMount, "Loading more movies...");

  try {
    const data = await section.loader(section.page);
    const movies = data?.results || [];

    if (movies.length) {
      renderMovieGrid(gridMount, movies.slice(0, SECTION_PAGE_SIZE), {
        append: true,
        mediaType: section.mediaType || "movie"
      });
    }

    clearState(stateMount);
    toggleLoadMore(button, section.page, section.totalPages);
  } catch (error) {
    setErrorState(stateMount, error.message || STATE_MESSAGES.errorSection);
  }
}

function toggleLoadMore(button, page, totalPages) {
  if (!button) return;
  const hasMore = page < totalPages;
  button.disabled = !hasMore;
  button.classList.toggle("hidden", !hasMore);
}

async function loadMixedMedia(movieLoader, showLoader, page) {
  const [movieResult, showResult] = await Promise.allSettled([
    movieLoader(page),
    showLoader(page)
  ]);

  if (movieResult.status === "rejected" && showResult.status === "rejected") {
    throw movieResult.reason || showResult.reason;
  }

  const movieData = movieResult.status === "fulfilled" ? movieResult.value : null;
  const showData = showResult.status === "fulfilled" ? showResult.value : null;

  const movies = (movieData?.results || []).map((item) => ({ ...item, media_type: "movie" }));
  const shows = (showData?.results || []).map((item) => ({ ...item, media_type: "tv" }));

  return {
    results: interleaveLists(movies, shows),
    total_pages: Math.max(movieData?.total_pages || 1, showData?.total_pages || 1)
  };
}

function interleaveLists(first = [], second = []) {
  const mixed = [];
  const maxLength = Math.max(first.length, second.length);

  for (let i = 0; i < maxLength; i += 1) {
    if (i < first.length) mixed.push(first[i]);
    if (i < second.length) mixed.push(second[i]);
  }

  return mixed;
}
