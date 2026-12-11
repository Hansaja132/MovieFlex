import { truncateText } from "../utils/format";
import { getPosterSrcSet, getPosterUrl } from "../utils/images";

const STAR_ICON = `
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 3.4l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.6l5.9-.9z" />
  </svg>
`;

export function createMovieCard(movie, { mediaType = "movie" } = {}) {
  const resolvedType =
    movie.media_type === "tv" || movie.media_type === "movie"
      ? movie.media_type
      : movie.first_air_date && !movie.release_date
        ? "tv"
        : mediaType;
  const title = movie.title || movie.name || "Untitled";
  const releaseDate = movie.release_date || movie.first_air_date || "";
  const year = /^\d{4}/.test(releaseDate) ? releaseDate.slice(0, 4) : "Year unknown";
  const typeLabel = resolvedType === "tv" ? '<span class="movie-card__type">TV Show</span>' : "";
  const detailUrl = `movie.html?id=${encodeURIComponent(movie.id)}${resolvedType === "tv" ? "&type=tv" : ""}`;
  const hasRating = Number(movie.vote_average) > 0;
  const ratingBadge = hasRating
    ? `<span class="movie-card__rating" aria-label="Rated ${Number(movie.vote_average).toFixed(1)} out of 10">${STAR_ICON}${Number(
        movie.vote_average
      ).toFixed(1)}</span>`
    : "";
  const overview = truncateText(movie.overview, 82);
  const posterSrcSet = getPosterSrcSet(movie.poster_path);

  return `
    <article class="movie-card">
      <div class="movie-card__media">
        <img
          class="movie-card__poster"
          src="${getPosterUrl(movie.poster_path)}"
          ${posterSrcSet ? `srcset="${posterSrcSet}"` : ""}
          sizes="(max-width: 560px) 46vw, (max-width: 860px) 30vw, (max-width: 1200px) 23vw, 220px"
          width="500"
          height="750"
          alt="${escapeHtml(title)} poster"
          loading="lazy"
          decoding="async"
        />
        ${ratingBadge}
      </div>
      <div class="movie-card__body">
        <h3 class="movie-card__title">
          <a class="movie-card__link" href="${detailUrl}">${escapeHtml(title)}</a>
        </h3>
        <p class="movie-card__meta">
          <span>${escapeHtml(year)}</span>
          ${typeLabel}
        </p>
        <p class="movie-card__overview">${escapeHtml(overview)}</p>
      </div>
    </article>
  `;
}

export function renderMovieGrid(mount, movies = [], { append = false, mediaType = "movie" } = {}) {
  if (!mount) return;

  if (!movies.length) {
    if (!append) mount.innerHTML = "";
    return;
  }

  const markup = movies.map((movie) => createMovieCard(movie, { mediaType })).join("");
  if (append) {
    mount.insertAdjacentHTML("beforeend", markup);
  } else {
    mount.innerHTML = markup;
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
