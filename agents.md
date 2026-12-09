# MovieFlex - Developer & Agent Guide (`agents.md`)

Welcome to **MovieFlex**, a lightweight, high-performance web application for discovering popular, now playing, and upcoming movies using **The Movie Database (TMDB) API**.

This document serves as the master technical blueprint and context guide for AI agents and human developers working on this project.

---

## 1. Project Overview & Architecture

MovieFlex is built as a modular multi-page web application (MPA) using vanilla JavaScript (ES Modules) and modern HTML5/CSS3, bundled with Vite.

```
                  +-----------------------------------+
                  |        Browser Client (UI)        |
                  | index.html / movie.html / search  |
                  +-----------------+-----------------+
                                    |
                    API Requests (/api/tmdb/*)
                                    v
          +---------------------------------------------------+
          |                Development / Build                |
          |  - Vite Dev Proxy (vite.config.js)                |
          |  - Vercel Serverless Function (api/tmdb.js)       |
          +-------------------------+-------------------------+
                                    |
                           TMDB Bearer Auth
                                    v
                  +-----------------------------------+
                  |         TMDB API v3 Service       |
                  |    https://api.themoviedb.org/3    |
                  +-----------------------------------+
```

### Core Architecture Highlights
* **Zero Heavy Framework Dependencies**: Core UI is constructed using native JavaScript ES Modules, DOM manipulation, and CSS variables.
* **Security & Token Masking**: API requests are routed through a Vercel Serverless proxy (`/api/tmdb`) or Vite dev server proxy to ensure secret tokens are never exposed client-side.
* **Robust Client Data Layer**: Centralized fetch wrapper (`src/js/api/tmdb.js`) equipped with:
  - AbortController request timeouts (9 seconds)
  - Automatic single-retry handling for transient 5xx server/network errors
  - Standardized user-facing error message mapping
  - Automatic user browser locale detection (`navigator.language`)
* **Progressive UI State Management**: Explicit loading, error, and empty states rendered dynamically with screen-reader accessible `aria-live="polite"` regions.
* **Responsive Image System**: Dynamic TMDB poster/backdrop URL formatting with `srcset` and `sizes` attributes, plus `decoding="async"` for smooth render performance.

---

## 2. Directory Layout

```
MovieFlex/
├── .env / .env.example       # Local environment configuration & TMDB tokens
├── api/                      # Serverless proxy endpoints
│   └── tmdb.js               # Vercel serverless function (Rate limiting, caching & header injection)
├── index.html                # Home page template (Popular, Now Playing, Upcoming)
├── movie.html                # Movie Details page template (Details, Metadata, Trailers)
├── search.html               # Search page template (Query search results & pagination)
├── package.json              # Project dependencies and npm scripts
├── vite.config.js            # Vite bundler, multi-page rollup inputs, & dev server proxy
├── src/
│   ├── css/                  # Design Tokens & Stylesheets
│   │   ├── components.css    # Cards, buttons, loading spinners, state containers
│   │   ├── layout.css        # App shell, header, hero section, footer, grid layouts
│   │   ├── main.css          # Master CSS entry importing all sub-stylesheets
│   │   ├── variables.css     # CSS Custom Properties (Colors, typography, shadows, transitions)
│   │   └── pages/            # Page-specific styling overrides
│   ├── js/                   # Application Scripts (ES Modules)
│   │   ├── main.js           # Main router & app initialization entry
│   │   ├── api/
│   │   │   ├── config.js     # API endpoints configuration & browser language detector
│   │   │   ├── movies.js     # TMDB movie endpoint call abstractions
│   │   │   └── tmdb.js       # Core fetch wrapper with timeout, retry, & error mapping
│   │   ├── components/
│   │   │   ├── layout.js     # Header and Footer component renderers
│   │   │   ├── movieCard.js  # Movie card generator & responsive image builder
│   │   │   └── state.js      # UI state helpers (Loading, Error, Empty)
│   │   ├── pages/
│   │   │   ├── home.js       # Home page controller & section pagination
│   │   │   ├── movie.js      # Movie detail controller & video embed handling
│   │   │   └── search.js     # Search page controller & live result loading
│   │   └── utils/
│   │       ├── format.js     # Date, currency, rating, and runtime formatters
│   │       ├── images.js     # TMDB image URL builder & fallback handling
│   │       ├── messages.js   # Centralized user-facing UI messages
│   │       └── url.js        # Query parameter extraction helpers
```

---

## 3. Environment & Configuration

Create a `.env` file in the project root (copied from `.env.example`):

```env
# Serverless / Vite Proxy Token (Secure)
TMDB_BEARER_TOKEN=your_tmdb_read_access_token_here

# Client Direct Access Fallback (Optional - for offline/standalone client testing)
VITE_TMDB_API_KEY=
VITE_TMDB_BEARER_TOKEN=
```

---

## 4. Setup & Commands

### Prerequisites
* **Node.js**: `v18.x` or higher
* **npm**: `v9.x` or higher

### Command Line Interface

```bash
# 1. Install Dependencies
npm install

# 2. Run Local Development Server (with Vite Proxy)
npm run dev

# 3. Build Production Bundle (Multi-Page Output to /dist)
npm run build

# 4. Preview Local Production Build
npm run preview
```

---

## 5. Component & Module Reference

### API Tier (`src/js/api/`)
* [config.js](file:///home/isirahansaja/Desktop/i%20Si%20Ra/MovieFlex/src/js/api/config.js): Resolves `TMDB_PROXY_BASE_URL` (`/api/tmdb`) vs `TMDB_BASE_URL` (`https://api.themoviedb.org/3`), checks environment tokens, and determines browser locale.
* [tmdb.js](file:///home/isirahansaja/Desktop/i%20Si%20Ra/MovieFlex/src/js/api/tmdb.js): Main network bridge. Uses `AbortController` (9s timeout) and retry logic (1 attempt on 500+ status codes). Translates HTTP errors into localized user messages.
* [movies.js](file:///home/isirahansaja/Desktop/i%20Si%20Ra/MovieFlex/src/js/api/movies.js): High-level endpoints: `getPopularMovies`, `getNowPlayingMovies`, `getUpcomingMovies`, `searchMovies`, `getMovieDetails`, `getMovieVideos`.

### UI Component Tier (`src/js/components/`)
* [layout.js](file:///home/isirahansaja/Desktop/i%20Si%20Ra/MovieFlex/src/js/components/layout.js): Dynamically injects global sticky header navigation and footer markup, managing `aria-current="page"` highlight state.
* [movieCard.js](file:///home/isirahansaja/Desktop/i%20Si%20Ra/MovieFlex/src/js/components/movieCard.js): Generates semantic `<article class="movie-card">` nodes with fallback poster support, release year badges, and rating indicators.
* [state.js](file:///home/isirahansaja/Desktop/i%20Si%20Ra/MovieFlex/src/js/components/state.js): Helper functions `setLoadingState`, `setErrorState`, `setEmptyState`, and `clearState` for mounting live UI state notifications into target containers.

---

## 6. CSS Design System (`src/css/`)

The application follows a dark cinema aesthetic driven by CSS Custom Properties defined in `variables.css`:

* **Color Palette**:
  - Background Base: `#0f172a` (Slate 900)
  - Surface Containers: `#1e293b` (Slate 800) / `#334155` (Slate 700)
  - Primary Accent: `#3b82f6` (Blue 500) & `#2563eb` (Hover Blue)
  - Rating Accent: `#eab308` (Amber 500)
  - Text Primary: `#f8fafc` / Text Muted: `#94a3b8`
* **Typography**: Modern sans-serif stack (`system-ui`, `-apple-system`, `BlinkMacSystemFont`, `"Segoe UI"`, `Roboto`, `sans-serif`).
* **Micro-Animations**: Hover scale transitions (`transform: translateY(-4px)`), smooth focus rings, and spinner rotation keyframes.
* **Accessibility Rules**: Skip-to-content focus overrides, visible `:focus-visible` focus outlines, and `@media (prefers-reduced-motion: reduce)` support.

---

## 7. Guidelines for AI Agents & Developers

When modifying or expanding the codebase, strictly adhere to the following rules:

1. **Preserve Vanilla / Zero Framework Ethos**: Do not introduce React, Vue, or heavy external state libraries unless explicitly requested by the user. Keep components written in standard DOM JS / ES Modules.
2. **Never Expose Secret Tokens in Client JS**: Ensure all API queries continue using the serverless proxy path `/api/tmdb` rather than calling TMDB directly with embedded tokens.
3. **Maintain Semantic Accessibility**:
   - Always include appropriate ARIA attributes (`aria-live="polite"` for states, `aria-current="page"` for nav).
   - Ensure interactive items support keyboard navigation (`:focus-visible`).
4. **Use Centralized Message Constants**: Put user-facing text inside [messages.js](file:///home/isirahansaja/Desktop/i%20Si%20Ra/MovieFlex/src/js/utils/messages.js) to keep error and state handling predictable and easy to translate.
5. **Keep Bundle Modular**: Pages are initialized dynamically based on `document.body.dataset.page` in [main.js](file:///home/isirahansaja/Desktop/i%20Si%20Ra/MovieFlex/src/js/main.js). Add new page controllers cleanly in `src/js/pages/`.
