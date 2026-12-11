import { tmdbRequest } from "./tmdb";

export async function getPopularMovies(page = 1) {
  return tmdbRequest("/movie/popular", { page });
}

export async function getPopularShows(page = 1) {
  return tmdbRequest("/tv/popular", { page });
}

export async function getNowPlayingMovies(page = 1) {
  return tmdbRequest("/movie/now_playing", { page });
}

export async function getOnTheAirShows(page = 1) {
  return tmdbRequest("/tv/on_the_air", { page });
}

export async function getUpcomingMovies(page = 1) {
  return tmdbRequest("/movie/upcoming", { page });
}

export async function getAiringTodayShows(page = 1) {
  return tmdbRequest("/tv/airing_today", { page });
}

export async function searchMovies(query, page = 1) {
  return tmdbRequest("/search/movie", { query, page, include_adult: false });
}

export async function searchShows(query, page = 1) {
  return tmdbRequest("/search/tv", { query, page, include_adult: false });
}

export async function searchMulti(query, page = 1) {
  return tmdbRequest("/search/multi", { query, page, include_adult: false });
}

export async function getTopRatedMovies(page = 1) {
  return tmdbRequest("/movie/top_rated", { page });
}

export async function getTopRatedShows(page = 1) {
  return tmdbRequest("/tv/top_rated", { page });
}

export async function getTrendingMovies(timeWindow = "week", page = 1) {
  return tmdbRequest(`/trending/movie/${timeWindow}`, { page });
}

export async function getTrendingShows(timeWindow = "week", page = 1) {
  return tmdbRequest(`/trending/tv/${timeWindow}`, { page });
}

export async function getMediaDetails(id, mediaType = "movie") {
  return tmdbRequest(`/${mediaType}/${id}`);
}

export async function getMediaVideos(id, mediaType = "movie") {
  return tmdbRequest(`/${mediaType}/${id}/videos`);
}

export async function getMediaWatchProviders(id, mediaType = "movie") {
  return tmdbRequest(`/${mediaType}/${id}/watch/providers`);
}

export async function getMediaRecommendations(id, mediaType = "movie", page = 1) {
  return tmdbRequest(`/${mediaType}/${id}/recommendations`, { page });
}

export async function getMovieDetails(movieId) {
  return getMediaDetails(movieId, "movie");
}

export async function getMovieVideos(movieId) {
  return getMediaVideos(movieId, "movie");
}

export async function getMovieWatchProviders(movieId) {
  return getMediaWatchProviders(movieId, "movie");
}
