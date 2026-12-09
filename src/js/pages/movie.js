import { getMovieDetails, getMovieVideos } from "../api/movies";
import { clearState, setEmptyState, setErrorState, setLoadingState } from "../components/state";
import { STATE_MESSAGES } from "../utils/messages";
import { formatDate, formatGenres, formatRating, truncateText } from "../utils/format";
import { getBackdropUrl, getPosterSrcSet, getPosterUrl } from "../utils/images";
import { getQueryParam } from "../utils/url";

export async function initMoviePage() {
  const movieId = getQueryParam("id");
  const stateMount = document.getElementById("movie-state");

  if (!movieId) {
    setErrorState(stateMount, STATE_MESSAGES.errorMovieIdMissing);
    return;
  }

  setLoadingState(stateMount, STATE_MESSAGES.loadingDetails);
  setLoadingState(document.getElementById("trailer-state"), "Loading trailer...");

  try {
    const [movie, videos] = await Promise.all([
      getMovieDetails(movieId),
      getMovieVideos(movieId).catch(() => null)
    ]);

    hydrateMovieDetails(movie);
    hydrateTrailer(videos);
    clearState(stateMount);
  } catch (error) {
    setErrorState(stateMount, error.message || STATE_MESSAGES.errorMovieDetails);
  }
}

function hydrateMovieDetails(movie) {
  const detailsCard = document.getElementById("movie-details-card");
  const backdrop = document.getElementById("movie-backdrop");

  if (detailsCard) detailsCard.classList.remove("hidden");

  const title = movie.title || "Untitled";
  updateMovieSeo(movie);

  setText("movie-title", title);
  setText("movie-overview", movie.overview || "No overview available.");
  setText("movie-rating", formatRating(movie.vote_average));
  setText("movie-release-date", formatDate(movie.release_date));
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

function setText(elementId, value) {
  const element = document.getElementById(elementId);
  if (element) element.textContent = value;
}

function updateMovieSeo(movie) {
  const title = movie.title || "Untitled";
  const year = /^\d{4}/.test(movie.release_date || "") ? movie.release_date.slice(0, 4) : "";
  const pageTitle = `${title}${year ? ` (${year})` : ""} | MovieFlex`;
  const description = movie.overview
    ? truncateText(movie.overview, 155)
    : `View the rating, release date, genres, and trailer for ${title} on MovieFlex.`;
  const image = getBackdropUrl(movie.backdrop_path, "w1280");
  const canonicalUrl = `${window.location.origin}${window.location.pathname}?id=${encodeURIComponent(movie.id)}`;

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

  injectMovieSchema(movie, canonicalUrl);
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

function injectMovieSchema(movie, canonicalUrl) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: movie.title || "Untitled",
    url: canonicalUrl,
    image: getPosterUrl(movie.poster_path, "w500"),
    description: movie.overview || undefined,
    datePublished: movie.release_date || undefined,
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
