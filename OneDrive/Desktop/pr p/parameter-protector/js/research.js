(() => {
  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  function animateOpen(panel) {
    panel.hidden = false;
    panel.style.height = "0px";
    const targetHeight = panel.scrollHeight;

    requestAnimationFrame(() => {
      panel.style.height = `${targetHeight}px`;
    });

    const onTransitionEnd = () => {
      panel.style.height = "auto";
      panel.removeEventListener("transitionend", onTransitionEnd);
    };

    panel.addEventListener("transitionend", onTransitionEnd);
  }

  function animateClose(panel) {
    if (panel.hidden) return;

    panel.style.height = `${panel.scrollHeight}px`;
    requestAnimationFrame(() => {
      panel.style.height = "0px";
    });

    const onTransitionEnd = () => {
      panel.hidden = true;
      panel.removeEventListener("transitionend", onTransitionEnd);
    };

    panel.addEventListener("transitionend", onTransitionEnd);
  }

  function initTheoryAccordions() {
    const toggles = qsa(".theory-toggle");
    if (!toggles.length) return;

    toggles.forEach((toggle) => {
      const panelId = toggle.getAttribute("aria-controls");
      if (!panelId) return;

      const panel = qs(`#${panelId}`);
      if (!panel) return;

      toggle.addEventListener("click", () => {
        const card = toggle.closest(".theory-card");
        const expanded = toggle.getAttribute("aria-expanded") === "true";

        if (expanded) {
          toggle.setAttribute("aria-expanded", "false");
          if (card) card.classList.remove("open");
          animateClose(panel);
          return;
        }

        toggle.setAttribute("aria-expanded", "true");
        if (card) card.classList.add("open");
        animateOpen(panel);
      });
    });
  }

  function initHistoryScroller() {
    const scroller = qs(".history-scroller");
    if (!scroller) return;

    scroller.tabIndex = 0;
    scroller.setAttribute("aria-label", "Horizontal algorithm timeline scroller");

    scroller.addEventListener(
      "wheel",
      (event) => {
        if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
        event.preventDefault();
        scroller.scrollLeft += event.deltaY;
      },
      { passive: false }
    );

    let dragging = false;
    let pointerStartX = 0;
    let scrollStartX = 0;

    scroller.addEventListener("pointerdown", (event) => {
      dragging = true;
      pointerStartX = event.clientX;
      scrollStartX = scroller.scrollLeft;
      scroller.style.cursor = "grabbing";
      scroller.setPointerCapture(event.pointerId);
    });

    scroller.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const delta = event.clientX - pointerStartX;
      scroller.scrollLeft = scrollStartX - delta;
    });

    const stopDrag = (event) => {
      if (!dragging) return;
      dragging = false;
      scroller.style.cursor = "";
      if (event) {
        try {
          scroller.releasePointerCapture(event.pointerId);
        } catch (_err) {
          // pointer may already be released
        }
      }
    };

    scroller.addEventListener("pointerup", stopDrag);
    scroller.addEventListener("pointercancel", stopDrag);
    scroller.addEventListener("mouseleave", stopDrag);

    scroller.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        scroller.scrollBy({ left: 180, behavior: "smooth" });
      } else if (event.key === "ArrowLeft") {
        scroller.scrollBy({ left: -180, behavior: "smooth" });
      }
    });
  }

  initTheoryAccordions();
  initHistoryScroller();
})();
