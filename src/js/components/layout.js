const PLAY_ICON = `
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 5.5v13l11-6.5z" />
  </svg>
`;

export function renderHeader() {
  const mount = document.getElementById("site-header");
  if (!mount) return;

  const activePage = document.body?.dataset?.page || "";
  const navLinks = [
    { href: "index.html", label: "Home", page: "home" },
    { href: "search.html", label: "Search", page: "search" }
  ];

  mount.className = "site-header";
  mount.innerHTML = `
    <div class="site-header__inner">
      <a class="brand" href="index.html" aria-label="MovieFlex home">
        <span class="brand__mark">${PLAY_ICON}</span>
        <span class="brand__text">Movie<span class="brand__accent">Flex</span></span>
      </a>
      <nav class="nav" aria-label="Main navigation">
        ${navLinks
          .map((link) => {
            const isActive = link.page === activePage;
            return `<a href="${link.href}" ${isActive ? 'aria-current="page"' : ""}>${link.label}</a>`;
          })
          .join("")}
      </nav>
    </div>
  `;
}

export function renderFooter() {
  const mount = document.getElementById("site-footer");
  if (!mount) return;

  const year = new Date().getFullYear();

  mount.className = "site-footer";
  mount.innerHTML = `
    <div class="site-footer__inner">
      <div class="site-footer__brand">
        <a class="brand brand--footer" href="index.html" aria-label="MovieFlex home">
          <span class="brand__mark">${PLAY_ICON}</span>
          <span class="brand__text">Movie<span class="brand__accent">Flex</span></span>
        </a>
        <p>Discover popular, now playing, and upcoming movies in one place.</p>
      </div>
      <nav class="site-footer__nav" aria-label="Footer navigation">
        <a href="index.html">Home</a>
        <a href="search.html">Search</a>
        <a href="index.html#popular-title">Popular</a>
        <a href="index.html#upcoming-title">Upcoming</a>
      </nav>
      <div class="site-footer__meta">
        <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
        <p>&copy; ${year} MovieFlex. All rights reserved.</p>
      </div>
    </div>
  `;
}
