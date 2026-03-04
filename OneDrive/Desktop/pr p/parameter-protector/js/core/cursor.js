// Core Cursor Module - Custom animated cursor
(() => {
  const cursorDot = document.getElementById('cursor-dot');
  if (!cursorDot) return;

  let mouseX = 0;
  let mouseY = 0;
  let dotX = 0;
  let dotY = 0;
  let isMoving = false;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    isMoving = true;
  });

  document.addEventListener('mouseleave', () => {
    isMoving = false;
    cursorDot.style.opacity = '0';
  });

  document.addEventListener('mouseenter', () => {
    isMoving = true;
    cursorDot.style.opacity = '1';
  });

  function updateCursor() {
    if (!isMoving) return;
    
    dotX += (mouseX - dotX) * 0.25;
    dotY += (mouseY - dotY) * 0.25;

    cursorDot.style.left = dotX - 6 + 'px';
    cursorDot.style.top = dotY - 6 + 'px';
    
    requestAnimationFrame(updateCursor);
  }

  // Start animation loop
  updateCursor();

  // Interactive elements - enlarge cursor
  const interactive = document.querySelectorAll('button, a, input, textarea, select, [role="button"]');
  interactive.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      cursorDot.classList.add('active');
    });
    el.addEventListener('mouseleave', () => {
      cursorDot.classList.remove('active');
    });
  });
})();
(() => {
  "use strict";

  class CursorFollower {
    constructor(options = {}) {
      this.selector = options.selector || "#cursor-dot";
      this.size = Number.isFinite(options.size) ? options.size : 10;
      this.speed = Number.isFinite(options.speed) ? options.speed : 0.2;
      this.node = null;
      this.enabled = false;
      this.position = { x: 0, y: 0 };
      this.target = { x: 0, y: 0 };
      this.rafId = 0;
      this.boundMove = this.onPointerMove.bind(this);
      this.boundEnter = this.onPointerEnter.bind(this);
      this.boundLeave = this.onPointerLeave.bind(this);
    }

    isTouchEnvironment() {
      if (typeof window === "undefined") return true;
      return window.matchMedia && window.matchMedia("(hover: none)").matches;
    }

    ensureNode() {
      if (typeof document === "undefined") return null;
      let node = document.querySelector(this.selector);
      if (!node) {
        node = document.createElement("div");
        node.id = this.selector.replace("#", "");
        node.setAttribute("aria-hidden", "true");
        document.body.appendChild(node);
      }

      node.style.position = "fixed";
      node.style.left = "0";
      node.style.top = "0";
      node.style.width = this.size + "px";
      node.style.height = this.size + "px";
      node.style.marginLeft = -(this.size / 2) + "px";
      node.style.marginTop = -(this.size / 2) + "px";
      node.style.borderRadius = "50%";
      node.style.background = "rgba(34, 211, 238, 0.9)";
      node.style.boxShadow = "0 0 18px rgba(34, 211, 238, 0.8)";
      node.style.pointerEvents = "none";
      node.style.zIndex = "9999";
      node.style.opacity = "0";
      node.style.transform = "translate3d(0, 0, 0)";
      node.style.transition = "opacity 180ms ease";

      this.node = node;
      return node;
    }

    onPointerMove(event) {
      this.target.x = event.clientX;
      this.target.y = event.clientY;
    }

    onPointerEnter() {
      if (this.node) this.node.style.opacity = "1";
    }

    onPointerLeave() {
      if (this.node) this.node.style.opacity = "0";
    }

    render() {
      if (!this.enabled || !this.node) return;

      this.position.x += (this.target.x - this.position.x) * this.speed;
      this.position.y += (this.target.y - this.position.y) * this.speed;

      this.node.style.transform =
        "translate3d(" + this.position.x.toFixed(2) + "px, " + this.position.y.toFixed(2) + "px, 0)";

      this.rafId = window.requestAnimationFrame(() => this.render());
    }

    attachHoverEffects() {
      if (typeof document === "undefined") return;
      const interactive = document.querySelectorAll("a, button, input, textarea, select, [role='button']");
      interactive.forEach((node) => {
        if (node.dataset.ppCursorBound === "true") return;
        node.dataset.ppCursorBound = "true";

        node.addEventListener("mouseenter", () => {
          if (!this.node) return;
          this.node.style.width = this.size * 1.7 + "px";
          this.node.style.height = this.size * 1.7 + "px";
          this.node.style.marginLeft = -(this.size * 1.7 / 2) + "px";
          this.node.style.marginTop = -(this.size * 1.7 / 2) + "px";
        });

        node.addEventListener("mouseleave", () => {
          if (!this.node) return;
          this.node.style.width = this.size + "px";
          this.node.style.height = this.size + "px";
          this.node.style.marginLeft = -(this.size / 2) + "px";
          this.node.style.marginTop = -(this.size / 2) + "px";
        });
      });
    }

    start() {
      if (typeof window === "undefined" || this.isTouchEnvironment()) return;
      if (!this.ensureNode()) return;

      this.enabled = true;
      window.addEventListener("pointermove", this.boundMove, { passive: true });
      window.addEventListener("pointerenter", this.boundEnter, { passive: true });
      window.addEventListener("pointerleave", this.boundLeave, { passive: true });

      this.attachHoverEffects();
      this.render();
    }

    stop() {
      if (!this.enabled) return;
      this.enabled = false;
      window.removeEventListener("pointermove", this.boundMove);
      window.removeEventListener("pointerenter", this.boundEnter);
      window.removeEventListener("pointerleave", this.boundLeave);
      if (this.rafId) window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
      if (this.node) this.node.style.opacity = "0";
    }

    init() {
      this.start();
    }
  }

  const cursorFollower = new CursorFollower();

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => cursorFollower.init());
    } else {
      cursorFollower.init();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { CursorFollower, cursorFollower };
  }

  if (typeof window !== "undefined") {
    window.CursorFollower = CursorFollower;
    window.ppCursor = cursorFollower;
  }
})();
