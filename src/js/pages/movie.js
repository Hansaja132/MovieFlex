import {
  getMediaDetails,
  getMediaRecommendations,
  getMediaVideos,
  getMediaWatchProviders,
  getTrendingMovies,
  getTrendingShows
} from "../api/movies";
import { renderMovieGrid } from "../components/movieCard";
import { clearState, setEmptyState, setErrorState, setLoadingState } from "../components/state";
import { STATE_MESSAGES } from "../utils/messages";
import { formatDate, formatGenres, formatRating, truncateText } from "../utils/format";
import { getBackdropUrl, getPosterSrcSet, getPosterUrl, getProviderLogoUrl } from "../utils/images";
import { getQueryParam } from "../utils/url";

const RECOMMENDATIONS_LIMIT = 8;

const PROVIDER_GROUPS = [
  { key: "flatrate", label: "Stream" },
  { key: "free", label: "Free" },
  { key: "ads", label: "Free with Ads" },
  { key: "rent", label: "Rent" },
  { key: "buy", label: "Buy" }
];

export async function initMoviePage() {
  const movieId = getQueryParam("id");
  const mediaType = getQueryParam("type") === "tv" ? "tv" : "movie";
  const stateMount = document.getElementById("movie-state");

  if (!movieId) {
    setErrorState(stateMount, STATE_MESSAGES.errorMovieIdMissing);
    return;
  }

  setLoadingState(stateMount, STATE_MESSAGES.loadingDetails);
  setLoadingState(document.getElementById("providers-state"), STATE_MESSAGES.providersLoading);
  setLoadingState(document.getElementById("trailer-state"), "Loading trailer...");
  setLoadingState(document.getElementById("rec-movies-state"), STATE_MESSAGES.loadingRecommendations);
  setLoadingState(document.getElementById("rec-shows-state"), STATE_MESSAGES.loadingRecommendations);

  try {
    const [movie, videos, watchProviders, primaryRecommendations, secondaryRecommendations] =
      await Promise.all([
        getMediaDetails(movieId, mediaType),
        getMediaVideos(movieId, mediaType).catch(() => null),
        getMediaWatchProviders(movieId, mediaType).catch(() => null),
        getMediaRecommendations(movieId, mediaType).catch(() => null),
        (mediaType === "movie" ? getTrendingShows("week") : getTrendingMovies("week")).catch(
          () => null
        )
      ]);

    hydrateMovieDetails(movie, mediaType);
    hydrateWatchProviders(watchProviders);
    hydrateTrailer(videos);
    await hydrateRecommendations(mediaType, primaryRecommendations, secondaryRecommendations);
    clearState(stateMount);
  } catch (error) {
    setErrorState(stateMount, error.message || STATE_MESSAGES.errorMovieDetails);
  }
}

function hydrateMovieDetails(movie, mediaType = "movie") {
  const detailsCard = document.getElementById("movie-details-card");
  const backdrop = document.getElementById("movie-backdrop");

  if (detailsCard) detailsCard.classList.remove("hidden");

  const title = movie.title || movie.name || "Untitled";
  const releaseDate = movie.release_date || movie.first_air_date || "";
  updateMovieSeo(movie, mediaType);

  setText("movie-eyebrow", mediaType === "tv" ? "TV show details" : "Movie details");
  setText("movie-title", title);
  setText("movie-overview", movie.overview || "No overview available.");
  setText("movie-rating", formatRating(movie.vote_average));
  setText("movie-release-date", formatDate(releaseDate));
  setText("movie-genres", formatGenres(movie.genres));

  const poster = document.getElementById("movie-poster");
  if (poster) {
    poster.src = getPosterUrl(movie.poster_path, "w780");
    poster.srcset = getPosterSrcSet(movie.poster_path, ["w342", "w500", "w780"]);
    poster.sizes = "(max-width: 680px) 70vw, (max-width: 900px) 35vw, 300px";
    poster.alt = `${title} poster`;
    poster.loading = "lazy";
    poster.decoding = "async";
  }

  if (backdrop) {
    backdrop.style.setProperty("--backdrop-image", `url('${getBackdropUrl(movie.backdrop_path)}')`);
  }
}

function hydrateTrailer(videos) {
  const trailerMount = document.getElementById("movie-trailer");
  const trailerState = document.getElementById("trailer-state");

  if (!trailerMount) return;

  if (!videos) {
    setErrorState(trailerState, STATE_MESSAGES.trailerError);
    trailerMount.innerHTML = "";
    return;
  }

  const results = videos?.results || [];
  const trailer =
    results.find((video) => video.site === "YouTube" && video.type === "Trailer") ||
    results.find((video) => video.site === "YouTube" && video.type === "Teaser");

  if (!trailer || !trailer.key) {
    setEmptyState(trailerState, STATE_MESSAGES.trailerMissing);
    trailerMount.innerHTML = "";
    return;
  }

  trailerMount.innerHTML = `
    <iframe
      title="${escapeHtml(trailer.name || "Movie trailer")}" 
      src="https://www.youtube.com/embed/${encodeURIComponent(trailer.key)}"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen
      loading="lazy"
    ></iframe>
  `;

  clearState(trailerState);
}

function hydrateWatchProviders(watchProviders) {
  const providersMount = document.getElementById("movie-providers");
  const providersState = document.getElementById("providers-state");
  const controls = document.getElementById("providers-controls");
  const countrySelect = document.getElementById("providers-country");

  if (!providersMount) return;

  if (!watchProviders) {
    if (controls) controls.classList.add("hidden");
    setErrorState(providersState, STATE_MESSAGES.providersError);
    providersMount.innerHTML = "";
    return;
  }

  const results = watchProviders?.results || {};
  const availableCountries = Object.keys(results).filter((code) =>
    hasAnyProviders(results[code])
  );

  if (!availableCountries.length) {
    if (controls) controls.classList.add("hidden");
    setEmptyState(providersState, STATE_MESSAGES.providersMissing);
    providersMount.innerHTML = "";
    return;
  }

  const defaultCountry = pickDefaultCountry(availableCountries);

  if (countrySelect && controls) {
    const sortedCountries = [...availableCountries].sort((a, b) =>
      getCountryLabel(a).localeCompare(getCountryLabel(b))
    );

    countrySelect.innerHTML = sortedCountries
      .map(
        (code) =>
          `<option value="${escapeHtml(code)}"${code === defaultCountry ? " selected" : ""}>${escapeHtml(
            getCountryLabel(code)
          )}</option>`
      )
      .join("");

    controls.classList.remove("hidden");
    countrySelect.onchange = () => {
      renderCountryProviders(
        providersMount,
        providersState,
        results[countrySelect.value]
      );
    };
  }

  renderCountryProviders(providersMount, providersState, results[defaultCountry]);
}

function renderCountryProviders(mount, stateMount, countryData) {
  if (!countryData || !hasAnyProviders(countryData)) {
    setEmptyState(stateMount, STATE_MESSAGES.providersRegionMissing);
    mount.innerHTML = "";
    return;
  }

  const groupsMarkup = PROVIDER_GROUPS.map(({ key, label }) => {
    const providers = deduplicateProviders(countryData[key]);
    if (!providers.length) return "";

    const chipsMarkup = providers
      .map((provider) => {
        const name = provider.provider_name || "Unknown provider";
        const logoUrl = getProviderLogoUrl(provider.logo_path, "w92");
        const mediaMarkup = logoUrl
          ? `<img class="provider-chip__logo" src="${escapeHtml(logoUrl)}" alt="${escapeHtml(name)} logo" width="32" height="32" loading="lazy" decoding="async" />`
          : `<span class="provider-chip__fallback" aria-hidden="true">${escapeHtml(name.slice(0, 1).toUpperCase())}</span>`;

        return `
          <li class="provider-chip">
            ${mediaMarkup}
            <span class="provider-chip__name">${escapeHtml(name)}</span>
          </li>
        `;
      })
      .join("");

    return `
      <div class="movie-providers__group">
        <h3 class="movie-providers__group-title">${escapeHtml(label)}</h3>
        <ul class="movie-providers__list">${chipsMarkup}</ul>
      </div>
    `;
  })
    .filter(Boolean)
    .join("");

  const safeLink = sanitizeExternalUrl(countryData.link);
  const footerMarkup = safeLink
    ? `
      <div class="movie-providers__footer">
        <a class="movie-providers__link" href="${escapeHtml(safeLink)}" target="_blank" rel="noopener noreferrer">
          View all watch options on TMDB
        </a>
        <span class="movie-providers__attribution">Availability data by JustWatch</span>
      </div>
    `
    : `<p class="movie-providers__attribution">Availability data by JustWatch</p>`;

  mount.innerHTML = `
    <div class="movie-providers__groups">${groupsMarkup}</div>
    ${footerMarkup}
  `;

  clearState(stateMount);
}

function hasAnyProviders(countryData) {
  if (!countryData || typeof countryData !== "object") return false;
  return PROVIDER_GROUPS.some(
    ({ key }) => Array.isArray(countryData[key]) && countryData[key].length > 0
  );
}

function deduplicateProviders(list = []) {
  if (!Array.isArray(list) || !list.length) return [];

  const seen = new Set();
  return [...list]
    .sort((a, b) => (a.display_priority ?? 999) - (b.display_priority ?? 999))
    .filter((provider) => {
      const id = provider?.provider_id ?? provider?.provider_name;
      if (!id || seen.has(id)) return false;
      seen.add(id);
      return true;
    });
}

function pickDefaultCountry(availableCountries) {
  const userRegion = getUserRegionCode();
  if (userRegion && availableCountries.includes(userRegion)) {
    return userRegion;
  }

  if (availableCountries.includes("US")) {
    return "US";
  }

  return availableCountries[0];
}

function getUserRegionCode() {
  if (typeof navigator === "undefined" || !navigator.language) return "";
  const match = navigator.language.match(/[-_]([A-Za-z]{2})$/);
  return match ? match[1].toUpperCase() : "";
}

function getCountryLabel(code) {
  try {
    if (typeof Intl !== "undefined" && typeof Intl.DisplayNames === "function") {
      const displayNames = new Intl.DisplayNames([navigator.language || "en"], {
        type: "region"
      });
      const name = displayNames.of(code);
      if (name) return `${name} (${code})`;
    }
  } catch {
    // Fallback to raw country code below.
  }

  return code;
}

function sanitizeExternalUrl(value) {
  if (!value) return "";
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : "";
  } catch {
    return "";
  }
}

async function hydrateRecommendations(
  mediaType,
  primaryRecommendations,
  secondaryRecommendations
) {
  let movieList =
    mediaType === "movie"
      ? primaryRecommendations?.results || []
      : secondaryRecommendations?.results || [];
  let showList =
    mediaType === "tv"
      ? primaryRecommendations?.results || []
      : secondaryRecommendations?.results || [];

  if (mediaType === "movie" && !movieList.length) {
    const fallback = await getTrendingMovies("week").catch(() => null);
    movieList = fallback?.results || [];
  } else if (mediaType === "tv" && !showList.length) {
    const fallback = await getTrendingShows("week").catch(() => null);
    showList = fallback?.results || [];
  }

  renderRecommendationGroup({
    stateId: "rec-movies-state",
    gridId: "rec-movies-grid",
    items: movieList,
    mediaType: "movie",
    emptyMessage: STATE_MESSAGES.emptyRecommendedMovies
  });

  renderRecommendationGroup({
    stateId: "rec-shows-state",
    gridId: "rec-shows-grid",
    items: showList,
    mediaType: "tv",
    emptyMessage: STATE_MESSAGES.emptyRecommendedShows
  });
}

function renderRecommendationGroup({ stateId, gridId, items, mediaType, emptyMessage }) {
  const stateMount = document.getElementById(stateId);
  const gridMount = document.getElementById(gridId);

  if (!gridMount) return;

  if (!items.length) {
    gridMount.innerHTML = "";
    setEmptyState(stateMount, emptyMessage);
    return;
  }

  renderMovieGrid(gridMount, items.slice(0, RECOMMENDATIONS_LIMIT), { mediaType });
  clearState(stateMount);
}

function setText(elementId, value) {
  const element = document.getElementById(elementId);
  if (element) element.textContent = value;
}

function updateMovieSeo(movie, mediaType = "movie") {
  const title = movie.title || movie.name || "Untitled";
  const releaseDate = movie.release_date || movie.first_air_date || "";
  const year = /^\d{4}/.test(releaseDate) ? releaseDate.slice(0, 4) : "";
  const pageTitle = `${title}${year ? ` (${year})` : ""} | MovieFlex`;
  const description = movie.overview
    ? truncateText(movie.overview, 155)
    : `View ratings, release dates, trailers, and details for ${title} on MovieFlex.`;
  const image = getBackdropUrl(movie.backdrop_path, "w1280");
  const typeParam = mediaType === "tv" ? "&type=tv" : "";
  const canonicalUrl = `${window.location.origin}${window.location.pathname}?id=${encodeURIComponent(movie.id)}${typeParam}`;

  document.title = pageTitle;

  setMeta("name", "description", description);
  setMeta("property", "og:title", pageTitle);
  setMeta("property", "og:description", description);
  setMeta("property", "og:url", canonicalUrl);
  setMeta("property", "og:image", image);
  setMeta("property", "og:image:alt", `${title} backdrop`);
  setMeta("name", "twitter:title", pageTitle);
  setMeta("name", "twitter:description", description);
  setMeta("name", "twitter:image", image);
  setMeta("name", "twitter:card", "summary_large_image");

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.href = canonicalUrl;

  injectMovieSchema(movie, canonicalUrl, mediaType);
}

function setMeta(attribute, key, content) {
  let element = document.querySelector(`meta[${attribute}="${key}"]`);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function injectMovieSchema(movie, canonicalUrl, mediaType = "movie") {
  const schema = {
    "@context": "https://schema.org",
    "@type": mediaType === "tv" ? "TVSeries" : "Movie",
    name: movie.title || movie.name || "Untitled",
    url: canonicalUrl,
    image: getPosterUrl(movie.poster_path, "w500"),
    description: movie.overview || undefined,
    datePublished: movie.release_date || movie.first_air_date || undefined,
    genre: Array.isArray(movie.genres) ? movie.genres.map((genre) => genre.name) : undefined
  };

  if (Number(movie.vote_count) > 0 && Number(movie.vote_average) > 0) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: Number(movie.vote_average).toFixed(1),
      bestRating: 10,
      worstRating: 0,
      ratingCount: movie.vote_count
    };
  }

  let script = document.getElementById("movie-schema");
  if (!script) {
    script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "movie-schema";
    document.head.appendChild(script);
  }

  script.textContent = JSON.stringify(schema).replace(/</g, "\\u003c");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
