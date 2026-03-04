// Animation - Counter animation with increment effects
class Counter {
  constructor(element, options = {}) {
    this.element = element;
    this.startValue = parseInt(element.textContent) || 0;
    this.endValue = options.endValue || this.startValue;
    this.duration = options.duration || 1000;
    this.easing = options.easing || 'easeOutQuad';
    this.suffix = options.suffix || '';
    this.prefix = options.prefix || '';
  }

  easeOutQuad(t) {
    return -t * (t - 2);
  }

  easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
  }

  getEasingFunction(name) {
    const functions = {
      easeOutQuad: this.easeOutQuad,
      easeInOutQuad: this.easeInOutQuad
    };
    return functions[name] || this.easeOutQuad;
  }

  animate() {
    const easing = this.getEasingFunction(this.easing);
    const startTime = Date.now();
    
    const update = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / this.duration, 1);
      const value = Math.floor(this.startValue + (this.endValue - this.startValue) * easing(progress));
      
      this.element.textContent = this.prefix + value.toLocaleString() + this.suffix;
      
      if (progress < 1) {
        requestAnimationFrame(update);
      }
    };
    
    update();
  }

  static animateAll(selector, options = {}) {
    document.querySelectorAll(selector).forEach((el) => {
      const counter = new Counter(el, options);
      if (options.trigger === 'scroll') {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              counter.animate();
              observer.unobserve(el);
            }
          });
        });
        observer.observe(el);
      } else {
        counter.animate();
      }
    });
  }
}

// Export for use
window.Counter = Counter;
(() => {
  "use strict";

  class CounterAnimator {
    constructor(node, options = {}) {
      this.node = node;
      this.target = Number.isFinite(options.target) ? options.target : 0;
      this.duration = Number.isFinite(options.duration) ? options.duration : 900;
      this.prefix = options.prefix || "";
      this.suffix = options.suffix || "";
      this.decimals = Number.isFinite(options.decimals) ? options.decimals : 0;
      this.started = false;
    }

    format(value) {
      return this.prefix + value.toFixed(this.decimals) + this.suffix;
    }

    animate() {
      if (!this.node || this.started) return;
      this.started = true;

      const start = performance.now();
      const from = 0;
      const to = this.target;

      const frame = (now) => {
        const progress = Math.min(1, (now - start) / this.duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = from + (to - from) * eased;
        this.node.textContent = this.format(current);
        if (progress < 1) {
          requestAnimationFrame(frame);
        } else {
          this.node.textContent = this.format(to);
        }
      };

      requestAnimationFrame(frame);
    }

    static fromNode(node) {
      return new CounterAnimator(node, {
        target: Number(node.dataset.counter || node.textContent || 0),
        duration: Number(node.dataset.counterDuration),
        prefix: node.dataset.counterPrefix || "",
        suffix: node.dataset.counterSuffix || "",
        decimals: Number(node.dataset.counterDecimals)
      });
    }
  }

  function initCounters() {
    if (typeof document === "undefined") return [];
    const nodes = document.querySelectorAll("[data-counter]");
    const instances = Array.from(nodes).map((node) => CounterAnimator.fromNode(node));

    if (typeof IntersectionObserver === "undefined") {
      instances.forEach((instance) => instance.animate());
      return instances;
    }

    const observer = new IntersectionObserver(
      (entries, io) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const instance = instances.find((item) => item.node === entry.target);
          if (instance) instance.animate();
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.35 }
    );

    instances.forEach((instance) => observer.observe(instance.node));
    return instances;
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initCounters);
    } else {
      initCounters();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { CounterAnimator, initCounters };
  }

  if (typeof window !== "undefined") {
    window.CounterAnimator = CounterAnimator;
    window.initCountersAnimation = initCounters;
  }
})();
