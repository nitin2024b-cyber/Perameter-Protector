// Animation - Grid scanner effect for backgrounds
class GridScanner {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    
    this.ctx = this.canvas.getContext('2d');
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    this.scanLine = 0;
    this.speed = 2;
    this.animationId = null;
  }

  draw() {
    const cellSize = 40;
    this.ctx.clearRect(0, 0, this.width, this.height);
    
    // Draw grid
    this.ctx.strokeStyle = 'rgba(0, 245, 255, 0.1)';
    this.ctx.lineWidth = 1;
    
    for (let x = 0; x < this.width; x += cellSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.height);
      this.ctx.stroke();
    }
    
    for (let y = 0; y < this.height; y += cellSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.width, y);
      this.ctx.stroke();
    }
    
    // Draw scan line
    this.ctx.strokeStyle = 'rgba(0, 245, 255, 0.5)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(0, this.scanLine);
    this.ctx.lineTo(this.width, this.scanLine);
    this.ctx.stroke();
    
    // Glow effect
    this.ctx.fillStyle = 'rgba(0, 245, 255, 0.05)';
    this.ctx.fillRect(0, this.scanLine - 20, this.width, 40);
    
    this.scanLine += this.speed;
    if (this.scanLine > this.height) {
      this.scanLine = 0;
    }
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

  setSpeed(speed) {
    this.speed = speed;
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.canvas.width = width;
    this.canvas.height = height;
  }
}

window.GridScanner = GridScanner;
(() => {
  "use strict";

  class GridScanner {
    constructor(canvas, options = {}) {
      if (!canvas || typeof canvas.getContext !== "function") {
        throw new Error("GridScanner: canvas is required.");
      }
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      if (!this.ctx) throw new Error("GridScanner: 2D context unavailable.");

      this.gridSize = Number.isFinite(options.gridSize) ? options.gridSize : 24;
      this.lineColor = options.lineColor || "rgba(34, 211, 238, 0.16)";
      this.scanColor = options.scanColor || "rgba(34, 211, 238, 0.45)";
      this.speed = Number.isFinite(options.speed) ? options.speed : 0.7;
      this.scanY = 0;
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
      this.scanY = 0;
    }

    drawGrid() {
      this.ctx.strokeStyle = this.lineColor;
      this.ctx.lineWidth = 1;

      for (let x = 0; x <= this.width; x += this.gridSize) {
        this.ctx.beginPath();
        this.ctx.moveTo(x + 0.5, 0);
        this.ctx.lineTo(x + 0.5, this.height);
        this.ctx.stroke();
      }

      for (let y = 0; y <= this.height; y += this.gridSize) {
        this.ctx.beginPath();
        this.ctx.moveTo(0, y + 0.5);
        this.ctx.lineTo(this.width, y + 0.5);
        this.ctx.stroke();
      }
    }

    drawScanner() {
      const gradient = this.ctx.createLinearGradient(0, this.scanY - 36, 0, this.scanY + 36);
      gradient.addColorStop(0, "rgba(34, 211, 238, 0)");
      gradient.addColorStop(0.5, this.scanColor);
      gradient.addColorStop(1, "rgba(34, 211, 238, 0)");

      this.ctx.fillStyle = gradient;
      this.ctx.fillRect(0, this.scanY - 36, this.width, 72);
    }

    frame() {
      if (!this.running) return;
      this.ctx.clearRect(0, 0, this.width, this.height);
      this.drawGrid();
      this.drawScanner();

      this.scanY += this.speed;
      if (this.scanY > this.height + 40) this.scanY = -40;

      this.rafId = window.requestAnimationFrame(() => this.frame());
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.resize();
      window.addEventListener("resize", this.boundResize);
      this.frame();
    }

    stop() {
      this.running = false;
      window.removeEventListener("resize", this.boundResize);
      if (this.rafId) window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  function initGridScanner() {
    if (typeof document === "undefined") return [];
    const canvases = document.querySelectorAll("[data-grid-scanner]");
    const instances = [];

    canvases.forEach((canvas) => {
      try {
        const scanner = new GridScanner(canvas, {
          gridSize: Number(canvas.dataset.gridSize),
          speed: Number(canvas.dataset.gridSpeed),
          lineColor: canvas.dataset.gridLineColor || undefined,
          scanColor: canvas.dataset.gridScanColor || undefined
        });
        scanner.start();
        instances.push(scanner);
      } catch (_error) {
        // skip invalid target
      }
    });

    return instances;
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initGridScanner);
    } else {
      initGridScanner();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { GridScanner, initGridScanner };
  }

  if (typeof window !== "undefined") {
    window.GridScanner = GridScanner;
    window.initGridScanner = initGridScanner;
  }
})();
