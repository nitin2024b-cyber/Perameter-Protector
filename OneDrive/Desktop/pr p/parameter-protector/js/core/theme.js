// Core Theme Module - Dark/light theme management
(() => {
  const root = document.documentElement;

  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    const themeIcon = document.querySelector('[data-theme-icon]');
    if (themeIcon) {
      themeIcon.textContent = theme === 'light' ? '☀️' : '🌙';
    }
    try {
      localStorage.setItem('pp-theme', theme);
    } catch (_err) {}
  }

  function getPreferredTheme() {
    let saved;
    try {
      saved = localStorage.getItem('pp-theme');
    } catch (_err) {}
    
    if (saved) return saved;
    
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    return 'dark';
  }

  function initTheme() {
    const theme = getPreferredTheme();
    setTheme(theme);
  }

  function toggleTheme() {
    const current = root.getAttribute('data-theme') || 'dark';
    const next = current === 'light' ? 'dark' : 'light';
    setTheme(next);
    return next;
  }

  // Initialize on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTheme);
  } else {
    initTheme();
  }

  // Theme toggle buttons
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', toggleTheme);
  });

  // Expose theme API
  window.Theme = {
    current: () => root.getAttribute('data-theme') || 'dark',
    set: setTheme,
    toggle: toggleTheme,
    onChange: (callback) => {
      const observer = new MutationObserver(() => {
        callback(window.Theme.current());
      });
      observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
      return () => observer.disconnect();
    }
  };

  // Watch for system theme changes
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (!localStorage.getItem('pp-theme')) {
        setTheme(e.matches ? 'dark' : 'light');
      }
    });
  }
})();
(() => {
  "use strict";

  class ThemeController {
    constructor(options = {}) {
      this.root = options.root || (typeof document !== "undefined" ? document.documentElement : null);
      this.storageKey = options.storageKey || "pp-theme";
      this.defaultTheme = options.defaultTheme === "light" ? "light" : "dark";
      this.activeTheme = this.defaultTheme;
    }

    resolveInitialTheme() {
      let saved = null;
      try {
        saved = window.localStorage.getItem(this.storageKey);
      } catch (_error) {
        saved = null;
      }

      if (saved === "light" || saved === "dark") {
        return saved;
      }

      if (typeof window !== "undefined" && window.matchMedia) {
        const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
        return prefersLight ? "light" : this.defaultTheme;
      }

      return this.defaultTheme;
    }

    apply(theme, persist = true) {
      if (!this.root) return this.activeTheme;
      const nextTheme = theme === "light" ? "light" : "dark";
      this.root.setAttribute("data-theme", nextTheme);
      this.activeTheme = nextTheme;
      this.syncIcons();

      if (persist) {
        try {
          window.localStorage.setItem(this.storageKey, nextTheme);
        } catch (_error) {
          // ignore storage errors
        }
      }

      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("pp:themechange", {
            detail: { theme: nextTheme }
          })
        );
      }

      return nextTheme;
    }

    toggle() {
      const nextTheme = this.activeTheme === "light" ? "dark" : "light";
      return this.apply(nextTheme, true);
    }

    syncIcons() {
      if (typeof document === "undefined") return;
      const iconNodes = document.querySelectorAll("[data-theme-icon]");
      iconNodes.forEach((node) => {
        node.textContent = this.activeTheme === "light" ? "sun" : "moon";
      });
    }

    bindToggleButtons(selector = "[data-theme-toggle]") {
      if (typeof document === "undefined") return;
      const toggles = document.querySelectorAll(selector);
      toggles.forEach((button) => {
        if (button.dataset.ppThemeBound === "true") return;
        button.dataset.ppThemeBound = "true";
        button.addEventListener("click", () => this.toggle());
      });
    }

    init(options = {}) {
      const initial = this.resolveInitialTheme();
      this.apply(initial, false);
      this.bindToggleButtons(options.toggleSelector || "[data-theme-toggle]");
      return this.activeTheme;
    }
  }

  const themeController = new ThemeController();

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => themeController.init());
    } else {
      themeController.init();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { ThemeController, themeController };
  }

  if (typeof window !== "undefined") {
    window.ThemeController = ThemeController;
    window.ppTheme = themeController;
  }
})();
