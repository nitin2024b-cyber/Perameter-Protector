// Core Loader Module - Page loading and state management
(() => {
  const loader = document.querySelector('[data-loader]');
  if (!loader) return;

  const MIN_LOAD_TIME = 300;
  let startTime = Date.now();

  // Hide loader when page fully loads
  function hideLoader() {
    const elapsed = Date.now() - startTime;
    const delay = Math.max(0, MIN_LOAD_TIME - elapsed);
    
    setTimeout(() => {
      loader.style.opacity = '0';
      loader.style.pointerEvents = 'none';
      loader.style.transition = 'opacity 0.4s ease-out';
      setTimeout(() => {
        loader.style.display = 'none';
      }, 400);
    }, delay);
  }

  // Trigger on various load events
  if (document.readyState === 'complete') {
    hideLoader();
  } else {
    window.addEventListener('load', hideLoader);
    document.addEventListener('DOMContentLoaded', hideLoader);
  }

  // Expose loader control for SPA
  window.Loader = {
    show: () => {
      loader.style.display = 'flex';
      loader.style.opacity = '1';
      loader.style.pointerEvents = 'auto';
      loader.style.transition = 'opacity 0.2s ease-in';
      startTime = Date.now();
    },
    hide: hideLoader,
    setProgress: (percent) => {
      const progressBar = loader.querySelector('--loader-progress');
      if (progressBar) {
        progressBar.style.width = percent + '%';
      }
    }
  };
})();
(() => {
  "use strict";

  class LoaderController {
    constructor(options = {}) {
      this.selector = options.selector || "[data-loader]";
      this.minDuration = Number.isFinite(options.minDuration) ? options.minDuration : 250;
      this.fadeDuration = Number.isFinite(options.fadeDuration) ? options.fadeDuration : 240;
      this.startTime = 0;
      this.node = null;
      this.active = false;
    }

    mount() {
      if (typeof document === "undefined") return null;
      this.node = document.querySelector(this.selector);
      return this.node;
    }

    show() {
      if (!this.node) this.mount();
      if (!this.node) return;

      this.startTime = Date.now();
      this.active = true;
      this.node.hidden = false;
      this.node.style.opacity = "1";
      this.node.style.pointerEvents = "auto";
    }

    hide(force = false) {
      if (!this.node) this.mount();
      if (!this.node || !this.active) return;

      const elapsed = Date.now() - this.startTime;
      const wait = force ? 0 : Math.max(0, this.minDuration - elapsed);

      window.setTimeout(() => {
        this.node.style.transition = "opacity " + this.fadeDuration + "ms ease";
        this.node.style.opacity = "0";
        this.node.style.pointerEvents = "none";

        window.setTimeout(() => {
          this.node.hidden = true;
          this.node.style.transition = "";
          this.active = false;
        }, this.fadeDuration + 20);
      }, wait);
    }

    init() {
      this.mount();
      if (!this.node) return;
      this.show();

      window.addEventListener("load", () => this.hide());
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") this.hide(true);
      });
    }
  }

  const loaderController = new LoaderController();

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => loaderController.init());
    } else {
      loaderController.init();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { LoaderController, loaderController };
  }

  if (typeof window !== "undefined") {
    window.LoaderController = LoaderController;
    window.ppLoader = loaderController;
  }
})();
