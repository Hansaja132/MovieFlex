# SEO Plan: MovieFlex
Prod URL: https://movieflex.ct.ws | Market/language: Global (English, `en`/`en_US`) | Stack: Vite + vanilla JS SPA (multi-entry HTML: `index.html`, `search.html`, `movie.html`) | Rendering: **Client-rendered (SPA)**. Initial HTML contains shell/hero/ad containers; movie lists, search results, and movie detail content (H1, overview, ratings, genres, trailer) are injected by JavaScript after TMDB calls. Social crawlers (Facebook/X/LinkedIn/WhatsApp) and some crawlers may not execute JS reliably. This is a **major SEO/ranking risk** for content-rich pages (especially `/movie.html?id=...`).

## 1. Findings (current state)
- **Pages (static HTML entries):** `index.html` (home), `search.html` (search), `movie.html` (movie details). JS entry `src/js/main.js` mounts header/footer and initializes per `data-page`.
- **Home (`index.html`):** has `title`, meta description, canonical `https://movieflex.ct.ws/`, OG/Twitter basics, JSON-LD `WebSite` with `SearchAction` pointing to `https://movieflex.ct.ws/search.html?q={search_term_string}`. H1 is “Find your next favorite movie tonight”. Sections: Popular, Now Playing, Upcoming (rendered client-side). Global ad scripts present.
- **Search (`search.html`):** title “Search Movies | MovieFlex”, description set, canonical `https://movieflex.ct.ws/search.html` (generic), OG/Twitter set. H1 “Search movies”. Results are client-rendered; noindex is **not** set (search/result pages can create thin/duplicate URLs in practice, but current URL is the base page).
- **Movie details (`movie.html`):** base HTML title “Movie Details | MovieFlex”, generic description/canonical `https://movieflex.ct.ws/movie.html`, `og:type video.movie`. JS (`src/js/pages/movie.js`) updates `document.title`, description, OG/Twitter, canonical to `...?id=<id>`, sets H1 `#movie-title`, overview, meta list, trailer iframe, and injects a `Movie` JSON-LD (`#movie-schema`) with name, url, image, description, datePublished, genre, optional `aggregateRating`. **However** this only exists after JS runs (not in initial HTML). `movie.html` is **not** in `sitemap.xml`.
- **Sitemap/robots:** `public/robots.txt` allows all, points to `https://movieflex.ct.ws/sitemap.xml`. `public/sitemap.xml` lists only `/` and `/search.html` (lastmod 2026-12-09). Missing movie URLs (and any future category/genre pages if created).
- **Site-wide nav/footer:** header/footer rendered by JS (`src/js/components/layout.js`). Footer includes TMDB attribution and copyright year.
- **Language/locale:** `<html lang="en">`, OG locale `en_US`. No `hreflang` (single language). No `Organization`/publisher schema site-wide beyond `WebSite` on home.
- **Technical notes relevant to SEO:** Vite multi-page build; images use TMDB CDN with lazy loading in cards; `theme-color`, viewport set. Ads/scripts loaded in head/body (may affect Core Web Vitals). No explicit `noindex` on search page. No `404.html` strategy visible beyond default hosting behavior (not inspected). Netlify redirects proxy TMDB API.

## 2. Keyword clusters (intent-led)
Priority mapping follows the user’s summary (P1–P5). **Do not fabricate volume/difficulty**; prioritization is by intent fit + business value + feasibility on this codebase (mostly client-rendered SPA + TMDB data). One primary keyword per page target; 2–5 secondaries. Merge overlapping intents to avoid cannibalization.

| # | Primary keyword | Secondary keywords (examples) | Intent | Target page | Action | Priority |
|---|-----------------|-------------------------------|--------|-------------|--------|----------|
| C1 | MovieFlex | MovieFlex Movies, MovieFlex TV Shows, MovieFlex Online, MovieFlex Website, MovieFlex Movie Database, MovieFlex Entertainment, MovieFlex Movie Collection, MovieFlex Movie Discovery, MovieFlex Trending Movies, MovieFlex Latest Movies, MovieFlex Movie Search | Navigational/brand | `/` (index.html) | Optimize (strengthen brand + discovery messaging) | P1 |
| C2 | Watch Movies Online / Online Movies (site positioning) | Online Movie Website, Movie Platform, Movie Streaming (position carefully: describe discovery/browsing; avoid claiming illegal streaming if not true), Watch Movies | Commercial/informational (discovery) | `/` | Optimize homepage copy + meta/title | P1 |
| C3 | Movie Discovery / Movie Database / Movie Search (product) | Movie Finder, Movie Explorer, Movie Discovery Platform, Movie Search Engine, Find Movies, Search Movies, Explore Films, Discover Films | Commercial/informational | `/` + `/search.html` | Optimize home + search page | P1 |
| C4 | Trending Movies / Popular Movies / Latest Movies / Now Playing | Trending Movies 2026, Popular Movies, Latest Movies Online, New Movie Releases, Top Movies, Popular Film Collection, Trending Film Collection | Commercial/informational | `/` (sections) | Optimize homepage section headings/descriptions + meta | P2 |
| C5 | Best Movies / Top Rated Movies | Best Movies Online, Top Rated Movies, Highest Rated Movies, Top Rated Films, Explore top rated films | Commercial/informational | `/` (future “Top Rated” section) OR new page (if added) | **New page recommended later** (not in current UI). For now, mention in homepage copy sparingly; **do not create thin pages**. Mark as “new page needed (future)” | P2/P3 |
| C6 | Upcoming Movies / Upcoming Movie Releases | Upcoming Movies 2026, Coming soon (existing anchor text conceptually) | Informational/commercial | `/` | Optimize “Upcoming” section title/subtitle + meta/supporting copy | P2 |
| C7 | Movie genre keywords (broad) | Action Movies, Comedy Movies, Horror Movies, Sci-Fi Movies, Animation Films, Drama Movies, etc. (per list) | Commercial/informational | **New pages needed** (e.g. `/genre/action.html` or client routes) — not present today | **New page needed** (future). Do not stuff genres into homepage beyond natural links later. Document as out-of-scope for this pass unless user approves adding pages | P3 |
| C8 | TV Shows / TV Series keywords | TV Shows, TV Series, Popular TV Shows, Trending TV Shows, Latest TV Series, Best TV Series, etc. | Commercial/informational | **Not supported by current site** (TMDB movie-focused UI: “Popular Movies”, movie detail page says “Movie details”) | **Out of scope / do not target yet**. Avoid misleading meta copy. Note as future product work | P3/P4 |
| C9 | Movie information/detail intent (long-tail driven by titles) | “movie ratings”, “movie release date”, “movie cast/crew…” (listed) but detail data comes from TMDB | Informational | `/movie.html?id=...` (dynamic) | Optimize dynamic SEO via JS (already partially done) + **critical**: improve crawlability (prerender/SSR or at least static render of key metadata where possible). Also add to sitemap strategy (see §4) | P4 |
| C10 | Movie year keywords | Movies 2026, Best Movies 2026, Latest Movies 2026, New Movies 2026, Upcoming Movies 2026, Trending Movies 2026, Top Rated Movies 2026, Movies 2025… Classic Movies, Old Movies, All Time Best Movies | Commercial/informational | Homepage copy year cues + **new year/collection pages** later | Optimize homepage for current year phrasing (“2026”) in a natural way; new pages later | P2/P4 |
| C11 | Movie discovery long-tails (examples) | “Watch the latest movies online”, “Discover popular movies and TV shows”, “Find the best movies to watch”, “Explore trending movies online”, “Browse movies by genre”, “Search movies by title”, “Find upcoming movies”, “Explore top rated films”, etc. | Informational/commercial | `/` and `/search.html` (and future genre/year pages) | Weave naturally into homepage hero/subcopy, section intros, search page copy. Avoid stuffing; prioritize a few high-fit phrases | P4 |
| C12 | Technical/supporting keywords | Movie database, Film database, Entertainment database, Movie discovery website, Movie search engine (overlap C3), Movie metadata platform (only if accurate) | Informational | `/` (about/intro copy) | Use only if truthful; avoid “API”, “metadata platform” as primary consumer-facing promises unless accurate. Prefer “movie discovery website / movie database of titles” | P5 |

**Cannibalization notes:** C2/C3/C4 overlap heavily (all point to homepage + search). Resolve by assigning: **homepage** = brand + discovery hub + trending/now/upcoming positioning (C1–C4, C6, C10/C11 highlights); **search page** = “search movies by title / movie search engine” intent (C3). Do not create multiple pages targeting the same primary intent until distinct URLs/features exist.

## 3. Page specs (draft)

### `/` (index.html) — Home
- **Title (draft):** `MovieFlex – Discover Trending, Latest & Upcoming Movies Online` (~58 chars). Alt: `MovieFlex | Watch Movie Info, Trailers & Trending Picks` (use carefully; avoid implying streaming if not true). **Recommendation:** keep truthful: “discover/watch movie info, trailers, ratings”.
- **Meta description (draft):** `MovieFlex helps you discover trending, popular, now playing and upcoming movies with ratings, release dates, trailers and details. Search movies fast and explore what to watch next.` (~178 chars) — **too long**. Revise to ~150 chars: `Discover trending, popular and upcoming movies on MovieFlex. See ratings, release dates, trailers and details, then search titles to find what to watch.` (~172) — still long. Tighten: `Discover trending, popular, now playing and upcoming movies on MovieFlex. Check ratings, release dates, trailers and details, then search any title.` (~160). Final target ~145: `Discover trending, popular, now playing and upcoming movies on MovieFlex. View ratings, release dates, trailers and details, then search titles fast.` (~149).
- **H1 (current):** “Find your next favorite movie tonight”. **Draft improvement (optional):** keep H1 user-friendly OR adjust to include primary intent subtly? Prefer keeping H1 natural; add keyword phrasing in subcopy/sections. Suggested H1 alternative (only if approved): `Find trending movies, new releases and what to watch next` — but may feel less brandable. **Recommend:** keep current H1, strengthen supporting copy.
- **H2 outline (current sections):** “Popular Movies” (sub: “The titles everyone is watching this week.”), “Latest / Now Playing” (“Fresh releases currently showing in cinemas.”), “Upcoming Movies” (“Plan ahead with the next wave of releases.”). **Draft tweaks (natural):**
  - Popular Movies → consider `Popular Movies Online` in H2? Or keep H2 clean and add keywords in subtitle: “Popular movies trending now — explore ratings, trailers and details on MovieFlex.” (subtitle). **Recommend:** H2 `Popular Movies`, subtitle `Trending and popular movies right now. Explore ratings, release dates and trailers.` 
  - Latest / Now Playing → H2 `Latest Movies & Now Playing` (adds “Latest Movies” keyword), subtitle `New releases and movies now playing in cinemas. Find details, ratings and trailers.` 
  - Upcoming Movies → H2 `Upcoming Movies & New Releases`, subtitle `Upcoming movie releases to watch for. Browse ratings, trailers and release dates.`
- **Schema:** keep `WebSite` + `SearchAction` (already present). Add `Organization` (site-wide) JSON-LD in home (and ideally layout) with name, url, logo (`https://movieflex.ct.ws/favicon.png`). Optionally `ItemList` is tempting but movie lists are dynamic/client-rendered and change often; **do not add fake/static ItemList** in HTML. Avoid `FAQPage` unless real FAQ content is added.
- **Internal links to add:** ensure footer/header already link Home/Search; add contextual links in hero chips (already `#popular-title`, `#now-playing-title`, `#upcoming-title`) — keep. Consider adding a small “Browse by…” text block later (genres) only when pages exist.
- **Content notes/TODOs:** Hero says “Explore trending blockbusters, fresh releases, and upcoming gems with real-time data from TMDB.” — can naturally include “discover movies online”, “movie database” phrasing. Verify claims: “watch movies online”? Current site shows info/trailers (via YouTube embeds) and links to details; it does **not** host streams. **Do not claim “watch movies online” as streaming** — use “discover movies online”, “find movies online”, “movie information and trailers”.

### `/search.html` — Search
- **Title (draft):** `Search Movies Online | Find Titles, Ratings & Trailers – MovieFlex` (~66 chars) — a bit long. Better: `Search Movies | Find Titles, Ratings & Trailers – MovieFlex` (~58 chars).
- **Meta description (draft):** `Search MovieFlex to find movies by title. View ratings, release dates, genres and trailers, then explore details for any film.` (~131 chars).
- **H1:** `Search movies` (current) — acceptable. Optionally `Search Movies Online` (approved change?) — can be `Search Movies` and rely on title/description; recommend keep H1 simple: `Search movies`.
- **H2 outline:** none visible; results area is dynamic. Consider adding a short intro paragraph (already present) — can include “movie search engine”, “find movies by title”.
- **Schema:** consider `WebSite` not necessary here (already on home). No page-specific schema required unless adding FAQs. Avoid adding `SearchAction` again per-page except via home; current home already declares it (global). 
- **Internal links:** link back to home sections; already in nav/footer.
- **Notes:** This is a utility page. Consider `noindex,follow` if search results create many low-value URLs via query params in some setups — but here the page is `/search.html?q=...` (same URL) and JS reads params; crawlers typically won’t generate infinite URLs. Safer to keep indexable for the base page intent (“search movies”). Do **not** add noindex unless user wants to reduce index bloat from query variations (not observed). 

### `/movie.html?id=...` — Movie details (dynamic)
- **Title (dynamic, via JS):** currently `${title}${year} | MovieFlex`. **Good.** Ensure it stays under ~60 chars when possible (long titles may exceed). No change required structurally.
- **Meta description (dynamic):** from overview truncated to 155 chars, fallback generic. **Good.** 
- **H1:** movie title (set by JS). **Good.**
- **Schema (dynamic):** `Movie` with name, url (canonical with id), image (poster), description, datePublished, genre, optional aggregateRating. **Good**, but only present after JS. Also missing fields that could be useful if available: `inLanguage` (optional), and consider `director`/`actor` only if you fetch credits (not currently fetched) — **do not add fabricated data**.
- **Critical issue (crawlability):** Initial HTML has generic title/description/canonical (`movie.html`) and no movie content. Google can render JS but it’s slower/unreliable; social previews will be wrong/generic. **Recommendations (must be stated):**
  1. **Best:** prerender `/movie.html?id=...` for popular/recent movies at build time (complex with TMDB dynamic IDs) OR implement SSR for this route (requires framework change). 
  2. **Practical interim:** for high-value pages, consider a build script that pre-renders top N popular movies into static HTML files (e.g. `movie-<id>.html`) with correct meta/schema, and update internal links to point to them. This is a larger change — flag as **user decision required**.
  3. At minimum, keep JS-updated meta (already done) and ensure canonical points to the final URL with `id` (already done). 
- **Sitemap:** dynamic movie URLs should ideally be in sitemap, but impossible to list all TMDB titles. **Do not** auto-generate a massive sitemap of all movies. Consider adding a small “popular movies” static list in sitemap only if you prerender those pages; otherwise omit.

## 4. Site-wide changes (checklist)
- [ ] **Head/layout defaults (`src/js/components/layout.js` + HTML templates):** standardize title template strategy? Currently each page sets its own title; home hardcodes in HTML, others JS-updated. Consider adding a default `og:site_name` already set. Add `Organization` JSON-LD site-wide (inject in layout or in each HTML head). Example Organization: `{ "@context":"https://schema.org","@type":"Organization","name":"MovieFlex","url":"https://movieflex.ct.ws/","logo":"https://movieflex.ct.ws/favicon.png" }`.
- [ ] **Canonical logic:** home/search are static canonicals in HTML (good). Movie page sets canonical dynamically to `origin + pathname + ?id=...` (good). Ensure no duplicate canonicals.
- [ ] **sitemap.xml (`public/sitemap.xml`):** update `lastmod` to current date when changed. Keep `/` and `/search.html`. **Do not** add `/movie.html` without params (useless). If you later prerender top movie pages, add those URLs. Consider adding a note in plan: “Movie detail URLs are dynamic (TMDB IDs); sitemap inclusion requires prerendering strategy.”
- [ ] **robots.txt (`public/robots.txt`):** currently allows all. Add a clear comment not necessary, but consider disallowing obviously non-public paths if any appear later (none now). Keep `Sitemap:` line. Optionally add `Host` is not required. No sensitive areas to block today.
- [ ] **Open Graph / Twitter defaults:** home/search have good OG/Twitter. Movie page upgrades to `summary_large_image` when backdrop exists (good). Ensure `og:image:alt` is meaningful (done in movie page). Add `twitter:site` only if you have a handle (unknown) — skip.
- [ ] **hreflang:** single language (en). No action now. If Sinhala/Tamil added later, implement per-language URLs + hreflang pairs + `x-default`.
- [ ] **HTML lang:** all pages set `lang="en"` (good).
- [ ] **Viewport/mobile:** present (good).
- [ ] **Performance/Vitals flags (do not promise scores):** multiple ad scripts (head + in-body) and third-party iframes can hurt LCP/INP/CLS. Flag for user: consider lazy-loading ad scripts, reserving ad container space (some are reserved via CSS classes like `ad-wrapper`), and auditing with Lighthouse/PageSpeed. This is outside “code SEO tags” but affects rankings.

## 5. Files that will change (if approved)
- `index.html` — update title/meta description, tweak hero/section supporting copy (text nodes), add Organization JSON-LD (and keep WebSite), optionally adjust section H2/subtitles.
- `search.html` — update title/meta description, optionally small intro copy tweaks for keywords.
- `movie.html` — keep base meta reasonable as fallback; no major text changes needed (content is JS-driven). Optionally adjust base description/title fallback to be more keyword-helpful.
- `src/js/components/layout.js` — optionally inject Organization JSON-LD site-wide (via JS) OR add to each HTML. Prefer adding to static HTML heads for non-JS crawlers.
- `src/js/pages/movie.js` — minor copy tweaks to fallback description/title strings if desired (keep current behavior).
- `public/sitemap.xml` — update `lastmod` dates; no new URLs unless prerender strategy adopted.
- `public/robots.txt` — no change expected unless user wants notes/disallow rules.
- `SEO_PLAN.md` — this file (created). 

## 6. Out of scope / user actions (do outside code)
- Submit sitemap in Google Search Console and Bing Webmaster Tools; monitor indexing, Core Web Vitals, rich results.
- **Critical:** address client-side rendering crawlability. Consider prerendering/SSR for public pages (homepage/search are less critical than having correct static meta; movie pages are worst). This may require architectural changes (e.g. Vike/SSR, or pre-render service). 
- Do not claim streaming/watch hosting if not true; marketing copy must be accurate (“discover”, “find details”, “trailers”).
- Build backlinks and promote the site; local SEO not applicable (global product) unless you target a country.
- If TV Shows are added as a feature, then create dedicated pages and keyword strategy for them.
- Validate structured data in Google Rich Results Test / Schema Markup Validator after deployment.

## 7. Open questions (need your input)
1. **Truthful positioning:** Do you want to rank for phrases like “Watch Movies Online” / “Movie Streaming”? The site currently provides discovery + trailers (YouTube embeds) and TMDB info, not hosted video streaming. I recommend targeting “discover/watch movie info/trailers online” language to stay accurate. Do you want to proceed with accurate phrasing (recommended) or keep broader phrasing?
2. **Movie page crawlability:** Are you open to a technical approach to improve indexing of `/movie.html?id=...` (prerender top movies, or move to SSR/prerender framework)? If not, I can still optimize the on-page tags/copy and be transparent in reporting, but rankings for deep movie pages will be limited.
3. **Scope for this pass:** Approve optimizing **only homepage + search + movie base fallbacks + site-wide schema/sitemap/robots updates** (as listed in §5)? Genre/year/TV-show dedicated pages are **not** built today, so I will not invent pages — I’ll only plan/note them.
4. **Target market/language:** Confirm primary market is global English (`en_US`). Any target countries (e.g. Sri Lanka) or additional languages (Sinhala/Tamil) to plan for now?

---

## Applied (2026-12-09)
- **Truthful English positioning:** avoided “watch/stream movies online/hosting” claims; emphasized discover/search, ratings, release dates, trailers, and details.
- **index.html:** updated title/meta/OG/Twitter + added `Organization` JSON-LD (kept `WebSite`+`SearchAction`), improved hero copy and section headings/subtitles (Popular/Latest & Now Playing/Upcoming).
- **search.html:** updated title/meta/OG/Twitter and search intro copy for keyword intent.
- **movie.html:** improved base fallback title/description/OG/Twitter (JS still overwrites per movie title/description/canonical/schema at runtime).
- **src/js/pages/movie.js:** adjusted generic fallback description copy (no hosting claims).
- **public/sitemap.xml:** unchanged URLs (`/`, `/search.html`); note: movie detail URLs (`movie.html?id=...`) are dynamic and not listed (would require prerendering/static strategy).
- **Crawlability (Q2):** “best now” applied (stronger static fallbacks + existing dynamic SEO). Recommended next step for stronger Google rankings of movie pages: prerender/SSR for top/popular movie pages (or a prebuilt set), since current content is client-rendered.
