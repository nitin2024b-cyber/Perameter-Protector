// Core Scroll Module - Smooth scrolling and scroll-based effects
(() => {
  const scrollElements = document.querySelectorAll('[data-scroll]');
  if (scrollElements.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('scroll-reveal');
        observer.unobserve(entry.target);
      }
    });
  }, {
    rootMargin: '0px 0px -100px 0px',
    threshold: 0.1
  });

  scrollElements.forEach((el) => observer.observe(el));

  // Smooth scroll to anchors
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href').substring(1);
      const target = document.getElementById(targetId);
      
      if (target) {
        e.preventDefault();
        const headerHeight = document.querySelector('.site-header')?.offsetHeight || 64;
        const targetTop = target.offsetTop - headerHeight;
        
        window.scrollTo({
          top: targetTop,
          behavior: 'smooth'
        });
      }
    });
  });

  // Progress indicator
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.appendChild(progressBar);

  window.addEventListener('scroll', () => {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = (window.scrollY / scrollHeight) * 100;
    progressBar.style.width = scrolled + '%';
  });

  window.Scroll = {
    to: (element, offset = 64) => {
      const targetTop = element.offsetTop - offset;
      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    },
    toTop: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
    lock: () => document.body.style.overflow = 'hidden',
    unlock: () => document.body.style.overflow = ''
  };
})();
(() => {
  "use strict";

  class ScrollController {
    constructor(options = {}) {
      this.topThreshold = Number.isFinite(options.topThreshold) ? options.topThreshold : 160;
      this.revealSelector = options.revealSelector || "[data-reveal]";
      this.backToTopSelector = options.backToTopSelector || "[data-scroll-top]";
      this.backToTopButton = null;
      this.observer = null;
      this.boundOnScroll = this.onScroll.bind(this);
    }

    smoothAnchorNavigation() {
      if (typeof document === "undefined") return;

      document.addEventListener("click", (event) => {
        const anchor = event.target.closest("a[href^='#']");
        if (!anchor) return;
        const href = anchor.getAttribute("href");
        if (!href || href.length < 2) return;

        const target = document.getElementById(href.slice(1));
        if (!target) return;

        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });

        if (history && history.pushState) {
          history.pushState(null, "", href);
        }
      });
    }

    initRevealObserver() {
      if (typeof document === "undefined" || typeof IntersectionObserver === "undefined") return;

      const revealNodes = document.querySelectorAll(this.revealSelector);
      if (!revealNodes.length) return;

      this.observer = new IntersectionObserver(
        (entries, instance) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("in-view");
            instance.unobserve(entry.target);
          });
        },
        { threshold: 0.2, rootMargin: "0px 0px -10% 0px" }
      );

      revealNodes.forEach((node) => this.observer.observe(node));
    }

    resolveBackToTopButton() {
      if (typeof document === "undefined") return null;
      const existing = document.querySelector(this.backToTopSelector);
      if (existing) return existing;

      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Top";
      button.setAttribute("data-scroll-top", "true");
      button.setAttribute("aria-label", "Scroll to top");
      button.style.position = "fixed";
      button.style.right = "1rem";
      button.style.bottom = "1rem";
      button.style.zIndex = "90";
      button.style.border = "1px solid rgba(34, 211, 238, 0.35)";
      button.style.background = "rgba(15, 23, 42, 0.8)";
      button.style.color = "#c8f6ff";
      button.style.padding = "0.55rem 0.8rem";
      button.style.borderRadius = "999px";
      button.style.opacity = "0";
      button.style.pointerEvents = "none";
      button.style.transition = "opacity 180ms ease";
      document.body.appendChild(button);
      return button;
    }

    onScroll() {
      if (!this.backToTopButton) return;
      const open = window.scrollY >= this.topThreshold;
      this.backToTopButton.style.opacity = open ? "1" : "0";
      this.backToTopButton.style.pointerEvents = open ? "auto" : "none";
    }

    initBackToTop() {
      if (typeof window === "undefined") return;
      this.backToTopButton = this.resolveBackToTopButton();
      if (!this.backToTopButton) return;

      this.backToTopButton.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });

      window.addEventListener("scroll", this.boundOnScroll, { passive: true });
      this.onScroll();
    }

    init() {
      if (typeof document === "undefined" || typeof window === "undefined") return;
      this.smoothAnchorNavigation();
      this.initRevealObserver();
      this.initBackToTop();
    }
  }

  const scrollController = new ScrollController();

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => scrollController.init());
    } else {
      scrollController.init();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { ScrollController, scrollController };
  }

  if (typeof window !== "undefined") {
    window.ScrollController = ScrollController;
    window.ppScroll = scrollController;
  }
})();
