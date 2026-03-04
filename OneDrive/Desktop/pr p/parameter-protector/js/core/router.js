// Core Router Module - Client-side routing and page navigation
(() => {
  const pages = {
    '/': 'index.html',
    '/algorithms': 'algorithms.html',
    '/graph-algorithms': 'graph-algorithms.html',
    '/string-algorithms': 'string-algorithms.html',
    '/visualizer': 'visualizer.html',
    '/demo': 'demo.html',
    '/playground': 'playground.html',
    '/docs': 'docs.html',
    '/quiz': 'quiz.html',
    '/research': 'research.html',
    '/case-studies': 'case-studies.html',
    '/benchmark': 'benchmark.html',
    '/about': 'about.html',
    '/timeline': 'timeline.html',
    '/team': 'team.html',
    '/changelog': 'changelog.html',
    '/contact': 'contact.html'
  };

  const routes = new Map();

  function parseUrl(url) {
    const urlObj = new URL(url, window.location.origin);
    return {
      path: urlObj.pathname,
      hash: urlObj.hash,
      query: Object.fromEntries(urlObj.searchParams),
      url: urlObj.href
    };
  }

  function matchRoute(path) {
    for (const [pattern, handler] of routes) {
      const regex = new RegExp('^' + pattern.replace(/:[a-z]+/gi, '[a-z0-9]+') + '$');
      const match = path.match(regex);
      if (match) return { handler, match };
    }
    return null;
  }

  function navigate(path, options = {}) {
    const { push = true, skipScroll = false } = options;
    const route = matchRoute(path);

    if (route) {
      route.handler(route.match);
    }

    if (push) {
      window.history.pushState({ path }, '', path);
    }

    if (!skipScroll) {
      window.scrollTo(0, 0);
    }

    window.dispatchEvent(new CustomEvent('route-change', { detail: { path } }));
  }

  function navigateLink(e) {
    const link = e.target.closest('a[href]');
    if (!link) return;

    const href = link.getAttribute('href');
    if (href.startsWith('#') || href.startsWith('http') || href.startsWith('//')) {
      return;
    }

    e.preventDefault();
    navigate(href);
  }

  document.addEventListener('click', navigateLink);

  window.addEventListener('popstate', (e) => {
    if (e.state && e.state.path) {
      navigate(e.state.path, { push: false, skipScroll: true });
    }
  });

  window.Router = {
    register: (pattern, handler) => routes.set(pattern, handler),
    navigate,
    current: () => parseUrl(window.location.href),
    query: (key) => new URLSearchParams(window.location.search).get(key),
    redirect: (path) => window.location.href = path,
    link: (path) => pages[path] || path
  };

  // Initialize with current path
  const initialPath = parseUrl(window.location.href).path || '/';
  const route = matchRoute(initialPath);
  if (route) {
    route.handler(route.match);
  }
})();
(() => {
  "use strict";

  class Router {
    constructor(options = {}) {
      this.routes = new Map();
      this.notFoundHandler = null;
      this.useHash = options.useHash !== false;
      this.started = false;
      this.boundHandle = this.handleLocationChange.bind(this);
    }

    register(path, handler) {
      if (typeof path !== "string" || path.length === 0) {
        throw new Error("Router.register: path must be a non-empty string.");
      }
      if (typeof handler !== "function") {
        throw new Error("Router.register: handler must be a function.");
      }
      this.routes.set(path, handler);
      return this;
    }

    onNotFound(handler) {
      this.notFoundHandler = typeof handler === "function" ? handler : null;
      return this;
    }

    getCurrentPath() {
      if (typeof window === "undefined") return "/";
      if (this.useHash) {
        const hash = window.location.hash || "#/";
        return hash.replace(/^#/, "") || "/";
      }
      return window.location.pathname || "/";
    }

    navigate(path, replace = false) {
      if (typeof window === "undefined") return;
      const target = path.startsWith("/") ? path : "/" + path;

      if (this.useHash) {
        const hashTarget = "#" + target;
        if (replace) {
          const url = window.location.pathname + window.location.search + hashTarget;
          window.history.replaceState(null, "", url);
          this.handleLocationChange();
        } else {
          window.location.hash = hashTarget;
        }
      } else if (replace) {
        window.history.replaceState(null, "", target);
        this.handleLocationChange();
      } else {
        window.history.pushState(null, "", target);
        this.handleLocationChange();
      }
    }

    handleLocationChange() {
      const rawPath = this.getCurrentPath();
      const path = rawPath.split("?")[0] || "/";
      const query = rawPath.includes("?") ? rawPath.slice(rawPath.indexOf("?") + 1) : "";
      const params = new URLSearchParams(query);

      if (this.routes.has(path)) {
        const handler = this.routes.get(path);
        handler({
          path,
          query: params,
          fullPath: rawPath
        });
        return;
      }

      if (this.notFoundHandler) {
        this.notFoundHandler({
          path,
          query: params,
          fullPath: rawPath
        });
      }
    }

    interceptLinkClicks(selector = "[data-router-link]") {
      if (typeof document === "undefined") return;
      document.addEventListener("click", (event) => {
        const link = event.target.closest(selector);
        if (!link) return;
        const targetPath = link.getAttribute("href") || link.dataset.route;
        if (!targetPath) return;

        event.preventDefault();
        this.navigate(targetPath);
      });
    }

    start() {
      if (typeof window === "undefined" || this.started) return;
      this.started = true;

      if (this.useHash) {
        window.addEventListener("hashchange", this.boundHandle);
      } else {
        window.addEventListener("popstate", this.boundHandle);
      }

      this.handleLocationChange();
    }

    stop() {
      if (typeof window === "undefined" || !this.started) return;
      if (this.useHash) {
        window.removeEventListener("hashchange", this.boundHandle);
      } else {
        window.removeEventListener("popstate", this.boundHandle);
      }
      this.started = false;
    }
  }

  const router = new Router({ useHash: true });

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { Router, router };
  }

  if (typeof window !== "undefined") {
    window.Router = Router;
    window.ppRouter = router;
  }
})();
