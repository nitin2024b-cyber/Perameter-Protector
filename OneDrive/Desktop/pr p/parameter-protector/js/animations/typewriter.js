// Animation - Typewriter effect for text
class Typewriter {
  constructor(element, options = {}) {
    this.element = element;
    this.text = element.textContent;
    this.speed = options.speed || 50;
    this.cursor = options.cursor || '|';
    this.blinkSpeed = options.blinkSpeed || 500;
    this.index = 0;
    this.timeoutId = null;
    this.blinkId = null;
  }

  type() {
    if (this.index < this.text.length) {
      this.element.textContent = this.text.substring(0, this.index + 1) + this.cursor;
      this.index++;
      this.timeoutId = setTimeout(() => this.type(), this.speed);
    } else {
      this.startBlink();
    }
  }

  startBlink() {
    let show = true;
    this.blinkId = setInterval(() => {
      if (show) {
        this.element.textContent = this.text;
      } else {
        this.element.textContent = this.text + this.cursor;
      }
      show = !show;
    }, this.blinkSpeed);
  }

  start() {
    this.element.textContent = '';
    this.index = 0;
    this.type();
  }

  stop() {
    if (this.timeoutId) clearTimeout(this.timeoutId);
    if (this.blinkId) clearInterval(this.blinkId);
    this.element.textContent = this.text;
  }

  reset() {
    this.stop();
    this.index = 0;
  }
}

window.Typewriter = Typewriter;
(() => {
  "use strict";

  class TypewriterAnimator {
    constructor(target, options = {}) {
      this.target = target;
      this.phrases = Array.isArray(options.phrases) && options.phrases.length
        ? options.phrases
        : ["BFS Traversal", "Dijkstra Pathfinding", "KMP Matching", "Aho-Corasick Scan"];
      this.typeSpeed = Number.isFinite(options.typeSpeed) ? options.typeSpeed : 70;
      this.deleteSpeed = Number.isFinite(options.deleteSpeed) ? options.deleteSpeed : 45;
      this.pause = Number.isFinite(options.pause) ? options.pause : 1000;
      this.phraseIndex = 0;
      this.charIndex = 0;
      this.deleting = false;
      this.timerId = 0;
      this.running = false;
    }

    tick() {
      if (!this.running || !this.target) return;
      const phrase = this.phrases[this.phraseIndex] || "";

      if (this.deleting) this.charIndex -= 1;
      else this.charIndex += 1;

      this.target.textContent = phrase.slice(0, this.charIndex);

      if (!this.deleting && this.charIndex === phrase.length) {
        this.deleting = true;
        this.timerId = window.setTimeout(() => this.tick(), this.pause);
        return;
      }

      if (this.deleting && this.charIndex === 0) {
        this.deleting = false;
        this.phraseIndex = (this.phraseIndex + 1) % this.phrases.length;
      }

      const delay = this.deleting ? this.deleteSpeed : this.typeSpeed;
      this.timerId = window.setTimeout(() => this.tick(), delay);
    }

    start() {
      if (!this.target || this.running) return;
      this.running = true;
      this.tick();
    }

    stop() {
      this.running = false;
      if (this.timerId) window.clearTimeout(this.timerId);
      this.timerId = 0;
    }

    static fromDataset(target) {
      const phrasesAttr = target.dataset.typewriterPhrases || "";
      const phrases = phrasesAttr
        .split("|")
        .map((item) => item.trim())
        .filter(Boolean);

      return new TypewriterAnimator(target, {
        phrases: phrases.length ? phrases : undefined,
        typeSpeed: Number(target.dataset.typeSpeed),
        deleteSpeed: Number(target.dataset.deleteSpeed),
        pause: Number(target.dataset.typePause)
      });
    }
  }

  function initTypewriters() {
    if (typeof document === "undefined") return [];
    const targets = document.querySelectorAll("[data-typewriter], [data-typewriter-target]");
    const instances = [];
    targets.forEach((target) => {
      const animator = TypewriterAnimator.fromDataset(target);
      animator.start();
      instances.push(animator);
    });
    return instances;
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initTypewriters);
    } else {
      initTypewriters();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { TypewriterAnimator, initTypewriters };
  }

  if (typeof window !== "undefined") {
    window.TypewriterAnimator = TypewriterAnimator;
    window.initTypewriters = initTypewriters;
  }
})();
