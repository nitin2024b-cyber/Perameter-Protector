// Animation - Matrix rain effect (digital cascade)
class MatrixRain {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    
    this.ctx = this.canvas.getContext('2d');
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    this.drops = [];
    this.fontSize = 16;
    this.chars = '01アウエオカキくけこさしすせそたちつてとなにぬねはひふほまみむめもやゆよらりるれろわをん';
    this.animationId = null;
    this.init();
  }

  init() {
    const columns = this.width / this.fontSize;
    for (let i = 0; i < columns; i++) {
      this.drops.push({
        x: i,
        y: Math.random() * this.height,
        speed: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.5 + 0.5
      });
    }
  }

  draw() {
    this.ctx.fillStyle = 'rgba(3, 7, 18, 0.05)';
    this.ctx.fillRect(0, 0, this.width, this.height);

    this.ctx.fillStyle = 'rgba(0, 245, 255, 0.8)';
    this.ctx.font = this.fontSize + 'px monospace';

    this.drops.forEach((drop) => {
      const char = this.chars.charAt(Math.floor(Math.random() * this.chars.length));
      this.ctx.globalAlpha = drop.opacity;
      this.ctx.fillText(
        char,
        drop.x * this.fontSize,
        drop.y * this.fontSize
      );

      drop.y += drop.speed;
      if (drop.y * this.fontSize > this.height) {
        drop.y = 0;
        drop.opacity = Math.random() * 0.5 + 0.5;
      }
    });

    this.ctx.globalAlpha = 1;
  }

  animate() {
    this.draw();
    this.animationId = requestAnimationFrame(() => this.animate());
  }

  start() {
    this.animate();
  }

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.canvas.width = width;
    this.canvas.height = height;
    this.drops = [];
    this.init();
  }
}

window.MatrixRain = MatrixRain;
(() => {
  "use strict";

  class MatrixRain {
    constructor(canvas, options = {}) {
      if (!canvas || typeof canvas.getContext !== "function") {
        throw new Error("MatrixRain: canvas is required.");
      }

      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      if (!this.ctx) throw new Error("MatrixRain: 2D context unavailable.");

      this.fontSize = Number.isFinite(options.fontSize) ? options.fontSize : 14;
      this.chars = options.chars || "01ABCDEFGHIJKLMNOPQRSTUVWXYZ#$%&*";
      this.speed = Number.isFinite(options.speed) ? options.speed : 0.92;
      this.columns = 0;
      this.drops = [];
      this.width = 1;
      this.height = 1;
      this.dpr = 1;
      this.running = false;
      this.rafId = 0;
      this.boundResize = this.resize.bind(this);
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(1, rect.width || this.canvas.width || 1);
      this.height = Math.max(1, rect.height || this.canvas.height || 1);
      this.dpr = Math.max(1, window.devicePixelRatio || 1);

      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = this.width + "px";
      this.canvas.style.height = this.height + "px";
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.ctx.font = this.fontSize + "px monospace";

      this.columns = Math.max(1, Math.floor(this.width / this.fontSize));
      this.drops = Array.from({ length: this.columns }, () => Math.random() * this.height / this.fontSize);
    }

    renderFrame() {
      if (!this.running) return;

      this.ctx.fillStyle = "rgba(2, 6, 23, 0.08)";
      this.ctx.fillRect(0, 0, this.width, this.height);

      this.ctx.fillStyle = "rgba(34, 211, 238, 0.75)";
      this.ctx.font = this.fontSize + "px monospace";

      for (let i = 0; i < this.columns; i += 1) {
        const char = this.chars[Math.floor(Math.random() * this.chars.length)];
        const x = i * this.fontSize;
        const y = this.drops[i] * this.fontSize;
        this.ctx.fillText(char, x, y);

        if (y > this.height && Math.random() > this.speed) {
          this.drops[i] = 0;
        }

        this.drops[i] += 1;
      }

      this.rafId = window.requestAnimationFrame(() => this.renderFrame());
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.resize();
      window.addEventListener("resize", this.boundResize);
      this.renderFrame();
    }

    stop() {
      this.running = false;
      window.removeEventListener("resize", this.boundResize);
      if (this.rafId) window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  function initMatrixRain() {
    if (typeof document === "undefined") return [];
    const canvases = document.querySelectorAll("[data-matrix-rain]");
    const instances = [];

    canvases.forEach((canvas) => {
      try {
        const fontSize = Number(canvas.dataset.matrixFontSize);
        const speed = Number(canvas.dataset.matrixSpeed);
        const instance = new MatrixRain(canvas, {
          fontSize: Number.isFinite(fontSize) ? fontSize : undefined,
          speed: Number.isFinite(speed) ? speed : undefined,
          chars: canvas.dataset.matrixChars || undefined
        });
        instance.start();
        instances.push(instance);
      } catch (_error) {
        // skip invalid target
      }
    });

    return instances;
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initMatrixRain);
    } else {
      initMatrixRain();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { MatrixRain, initMatrixRain };
  }

  if (typeof window !== "undefined") {
    window.MatrixRain = MatrixRain;
    window.initMatrixRain = initMatrixRain;
  }
})();
