(() => {
  "use strict";

  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  function initLoader() {
    const loader = qs("[data-loader]");
    if (!loader) return;

    const hide = () => {
      loader.style.opacity = "0";
      loader.style.pointerEvents = "none";
      setTimeout(() => loader.remove(), 320);
    };

    if (document.readyState === "complete") {
      hide();
    } else {
      window.addEventListener("load", hide, { once: true });
    }
  }

  function initCursorDot() {
    const dot = qs("#cursor-dot");
    if (!dot) return;

    const onMove = (event) => {
      dot.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
  }

  function initReveal() {
    const nodes = qsa(".reveal");
    if (!nodes.length) return;

    const observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in-view");
          instance.unobserve(entry.target);
        });
      },
      { threshold: 0.18 }
    );

    nodes.forEach((node) => observer.observe(node));
  }

  function initSmoothAnchor() {
    document.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;

      const href = link.getAttribute("href");
      if (!href || href.length < 2) return;
      const target = qs(href);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  initLoader();
  initCursorDot();
  initReveal();
  initSmoothAnchor();
})();
