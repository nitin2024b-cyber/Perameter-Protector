// Feature - Search functionality
class SearchManager {
  constructor(options = {}) {
    this.searchIndex = [];
    this.results = [];
    this.options = {
      caseSensitive: false,
      matchWholeWords: false,
      ...options
    };
    this.buildIndex();
  }

  buildIndex() {
    const pages = document.querySelectorAll('[data-searchable]');
    pages.forEach((page) => {
      this.searchIndex.push({
        title: page.dataset.searchTitle || '',
        url: page.dataset.searchUrl || '',
        content: page.textContent || '',
        keywords: page.dataset.searchKeywords?.split(',') || []
      });
    });
  }

  search(query) {
    if (!query || query.length < 2) {
      this.results = [];
      return [];
    }

    const normalizedQuery = this.options.caseSensitive ? query : query.toLowerCase();
    this.results = [];

    for (const item of this.searchIndex) {
      const normalizedContent = this.options.caseSensitive ? item.content : item.content.toLowerCase();
      const normalizedTitle = this.options.caseSensitive ? item.title : item.title.toLowerCase();
      const score = this.calculateScore(normalizedQuery, normalizedContent, normalizedTitle, item.keywords);

      if (score > 0) {
        this.results.push({
          ...item,
          score,
          preview: this.generatePreview(item.content, normalizedQuery)
        });
      }
    }

    this.results.sort((a, b) => b.score - a.score);
    return this.results;
  }

  calculateScore(query, content, title, keywords) {
    let score = 0;

    if (title.includes(query)) score += 100;
    if (content.includes(query)) score += 50;

    for (const keyword of keywords) {
      if (keyword.toLowerCase().includes(query.toLowerCase())) score += 25;
    }

    const occurrences = (content.match(new RegExp(query, 'g')) || []).length;
    score += occurrences * 5;

    return score;
  }

  generatePreview(content, query, length = 100) {
    const index = content.toLowerCase().indexOf(query.toLowerCase());
    if (index === -1) {
      return content.substring(0, length) + '...';
    }

    const start = Math.max(0, index - 30);
    const end = Math.min(content.length, index + query.length + 70);
    let preview = content.substring(start, end);

    if (start > 0) preview = '...' + preview;
    if (end < content.length) preview = preview + '...';

    return preview;
  }

  getResults() {
    return this.results;
  }

  highlightResults(container) {
    const pattern = new RegExp(this.lastQuery, 'gi');
    container.innerHTML = container.innerHTML.replace(pattern, match => `<mark>${match}</mark>`);
  }

  fuzzySearch(query) {
    const regex = query.split('').reduce((a, b) => a + '.*' + b);
    const pattern = new RegExp(regex, 'i');

    return this.searchIndex.filter(item =>
      pattern.test(item.title) || pattern.test(item.content)
    );
  }
}

window.SearchManager = SearchManager;
(() => {
  "use strict";

  class SearchController {
    constructor(options = {}) {
      this.overlaySelector = options.overlaySelector || "#searchOverlay";
      this.inputSelector = options.inputSelector || "input[type='search']";
      this.resultsSelector = options.resultsSelector || "[data-search-results], .search-links";
      this.openSelector = options.openSelector || "[data-search-open]";
      this.closeSelector = options.closeSelector || "[data-search-close]";
      this.maxResults = Number.isFinite(options.maxResults) ? options.maxResults : 8;

      this.overlay = null;
      this.input = null;
      this.resultsContainer = null;
      this.openButtons = [];
      this.closeButtons = [];
      this.index = [];
      this.filtered = [];
    }

    buildIndex() {
      if (typeof document === "undefined") return [];
      const anchors = Array.from(document.querySelectorAll("a[href]"));
      const byHref = new Map();

      anchors.forEach((anchor) => {
        const href = anchor.getAttribute("href");
        if (!href || href.startsWith("#")) return;
        const text = (anchor.textContent || "").trim();
        if (!text) return;
        if (!byHref.has(href)) {
          byHref.set(href, { href, label: text, keywords: text.toLowerCase() });
        }
      });

      const commonPages = [
        { href: "index.html", label: "Home" },
        { href: "graph-algorithms.html", label: "Graph Algorithms" },
        { href: "string-algorithms.html", label: "String Algorithms" },
        { href: "visualizer.html", label: "Visualizer Lab" },
        { href: "benchmark.html", label: "Benchmark" },
        { href: "changelog.html", label: "Changelog" }
      ];

      commonPages.forEach((item) => {
        if (!byHref.has(item.href)) {
          byHref.set(item.href, {
            href: item.href,
            label: item.label,
            keywords: item.label.toLowerCase()
          });
        }
      });

      this.index = Array.from(byHref.values());
      return this.index;
    }

    score(query, item) {
      if (!query) return 0;
      const q = query.toLowerCase();
      const label = item.label.toLowerCase();
      if (label === q) return 120;
      if (label.startsWith(q)) return 90;
      if (label.includes(q)) return 60;
      if (item.keywords.includes(q)) return 35;
      return 0;
    }

    filter(query) {
      if (!query) {
        this.filtered = this.index.slice(0, this.maxResults);
        return this.filtered;
      }

      const ranked = this.index
        .map((item) => ({
          item,
          score: this.score(query, item)
        }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score || a.item.label.localeCompare(b.item.label))
        .slice(0, this.maxResults)
        .map((entry) => entry.item);

      this.filtered = ranked;
      return ranked;
    }

    renderResults() {
      if (!this.resultsContainer) return;
      const items = this.filtered.length ? this.filtered : this.index.slice(0, this.maxResults);

      this.resultsContainer.innerHTML = items
        .map(
          (item) =>
            "<a href=\"" +
            item.href +
            "\" data-search-hit=\"true\">" +
            item.label +
            "</a>"
        )
        .join("");
    }

    setOpen(open) {
      if (!this.overlay) return;
      this.overlay.hidden = !open;
      document.body.classList.toggle("no-scroll", open);
      if (open && this.input) {
        this.input.focus();
        this.input.select();
      }
    }

    bind() {
      if (typeof document === "undefined") return;
      this.overlay = document.querySelector(this.overlaySelector);
      this.input = this.overlay ? this.overlay.querySelector(this.inputSelector) : null;
      this.resultsContainer = this.overlay ? this.overlay.querySelector(this.resultsSelector) : null;
      this.openButtons = Array.from(document.querySelectorAll(this.openSelector));
      this.closeButtons = Array.from(document.querySelectorAll(this.closeSelector));

      this.buildIndex();
      this.filter("");
      this.renderResults();

      this.openButtons.forEach((button) => {
        if (button.dataset.ppSearchBound === "true") return;
        button.dataset.ppSearchBound = "true";
        button.addEventListener("click", () => this.setOpen(true));
      });

      this.closeButtons.forEach((button) => {
        if (button.dataset.ppSearchBound === "true") return;
        button.dataset.ppSearchBound = "true";
        button.addEventListener("click", () => this.setOpen(false));
      });

      if (this.overlay) {
        this.overlay.addEventListener("click", (event) => {
          if (event.target === this.overlay) this.setOpen(false);
        });
      }

      if (this.input) {
        this.input.addEventListener("input", () => {
          this.filter(this.input.value.trim());
          this.renderResults();
        });

        this.input.addEventListener("keydown", (event) => {
          if (event.key !== "Enter") return;
          const first = this.filtered[0];
          if (!first) return;
          event.preventDefault();
          window.location.href = first.href;
        });
      }

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") this.setOpen(false);
      });
    }
  }

  const searchController = new SearchController();

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => searchController.bind());
    } else {
      searchController.bind();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { SearchController, searchController };
  }

  if (typeof window !== "undefined") {
    window.SearchController = SearchController;
    window.ppSearch = searchController;
  }
})();
