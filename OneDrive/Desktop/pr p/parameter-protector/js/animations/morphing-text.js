// Animation - Morphing text effect
class MorphingText {
  constructor(element, texts = [], speed = 100) {
    this.element = element;
    this.texts = texts;
    this.speed = speed;
    this.currentIndex = 0;
    this.currentCharIndex = 0;
    this.isDeleting = false;
    this.timeout = null;
  }

  type() {
    const currentText = this.texts[this.currentIndex];
    
    if (this.isDeleting) {
      this.element.textContent = currentText.substring(0, this.currentCharIndex - 1);
      this.currentCharIndex--;
    } else {
      this.element.textContent = currentText.substring(0, this.currentCharIndex + 1);
      this.currentCharIndex++;
    }

    let delay = this.isDeleting ? this.speed / 2 : this.speed;

    if (!this.isDeleting && this.currentCharIndex === currentText.length) {
      delay = 2000;
      this.isDeleting = true;
    } else if (this.isDeleting && this.currentCharIndex === 0) {
      this.isDeleting = false;
      this.currentIndex = (this.currentIndex + 1) % this.texts.length;
      delay = 500;
    }

    this.timeout = setTimeout(() => this.type(), delay);
  }

  start() {
    this.type();
  }

  stop() {
    if (this.timeout) clearTimeout(this.timeout);
  }

  setTexts(texts) {
    this.texts = texts;
    this.currentIndex = 0;
    this.currentCharIndex = 0;
    this.isDeleting = false;
  }
}

window.MorphingText = MorphingText;
(() => {
  "use strict";

  class MorphingText {
    constructor(target, options = {}) {
      this.target = target;
      this.words = Array.isArray(options.words) && options.words.length
        ? options.words
        : ["Analyze", "Visualize", "Protect", "Optimize"];
      this.interval = Number.isFinite(options.interval) ? options.interval : 1800;
      this.duration = Number.isFinite(options.duration) ? options.duration : 320;
      this.index = 0;
      this.timerId = 0;
      this.running = false;
    }

    applyWord(word, immediate = false) {
      if (!this.target) return;
      if (immediate) {
        this.target.textContent = word;
        this.target.style.opacity = "1";
        this.target.style.filter = "blur(0px)";
        return;
      }

      this.target.style.transition =
        "opacity " + this.duration + "ms ease, filter " + this.duration + "ms ease";
      this.target.style.opacity = "0";
      this.target.style.filter = "blur(4px)";

      window.setTimeout(() => {
        this.target.textContent = word;
        this.target.style.opacity = "1";
        this.target.style.filter = "blur(0px)";
      }, this.duration);
    }

    tick() {
      if (!this.running) return;
      this.index = (this.index + 1) % this.words.length;
      this.applyWord(this.words[this.index], false);
      this.timerId = window.setTimeout(() => this.tick(), this.interval);
    }

    start() {
      if (!this.target || this.running) return;
      this.running = true;
      this.applyWord(this.words[0], true);
      this.timerId = window.setTimeout(() => this.tick(), this.interval);
    }

    stop() {
      this.running = false;
      if (this.timerId) window.clearTimeout(this.timerId);
      this.timerId = 0;
    }

    static fromDataset(target) {
      const wordsAttr = target.dataset.morphWords || "";
      const words = wordsAttr
        .split("|")
        .map((item) => item.trim())
        .filter(Boolean);

      return new MorphingText(target, {
        words: words.length ? words : undefined,
        interval: Number(target.dataset.morphInterval),
        duration: Number(target.dataset.morphDuration)
      });
    }
  }

  function initMorphingText() {
    if (typeof document === "undefined") return [];
    const targets = document.querySelectorAll("[data-morphing-text]");
    const instances = [];

    targets.forEach((target) => {
      const instance = MorphingText.fromDataset(target);
      instance.start();
      instances.push(instance);
    });

    return instances;
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initMorphingText);
    } else {
      initMorphingText();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { MorphingText, initMorphingText };
  }

  if (typeof window !== "undefined") {
    window.MorphingText = MorphingText;
    window.initMorphingText = initMorphingText;
  }
})();
