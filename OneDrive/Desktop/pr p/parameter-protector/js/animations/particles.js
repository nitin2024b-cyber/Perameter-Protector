// Animation - Particle system for backgrounds and effects
class Particles {
  constructor(canvasId, options = {}) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    
    this.ctx = this.canvas.getContext('2d');
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    this.particles = [];
    this.animationId = null;
    this.density = options.density || 50;
    this.speed = options.speed || 2;
    this.radius = options.radius || 2;
    this.init();
  }

  init() {
    for (let i = 0; i < this.density; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * this.speed,
        vy: (Math.random() - 0.5) * this.speed,
        r: this.radius,
        life: 1,
        decay: Math.random() * 0.01 + 0.005
      });
    }
  }

  draw() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.ctx.fillStyle = 'rgba(0, 245, 255, 0.6)';

    this.particles.forEach((p, i) => {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;

      if (p.x < 0 || p.x > this.width) p.vx *= -1;
      if (p.y < 0 || p.y > this.height) p.vy *= -1;

      this.ctx.globalAlpha = p.life;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      this.ctx.fill();

      if (p.life <= 0) {
        this.particles[i] = {
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: (Math.random() - 0.5) * this.speed,
          vy: (Math.random() - 0.5) * this.speed,
          r: this.radius,
          life: 1,
          decay: Math.random() * 0.01 + 0.005
        };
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
    if (this.animationId) cancelAnimationFrame(this.animationId);
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.canvas.width = width;
    this.canvas.height = height;
  }
}

window.Particles = Particles;
(() => {
  "use strict";

  class ParticleField {
    constructor(canvas, options = {}) {
      if (!canvas || typeof canvas.getContext !== "function") {
        throw new Error("ParticleField: canvas element is required.");
      }

      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      if (!this.ctx) {
        throw new Error("ParticleField: could not create 2D context.");
      }

      this.count = Number.isFinite(options.count) ? options.count : 90;
      this.maxDistance = Number.isFinite(options.maxDistance) ? options.maxDistance : 120;
      this.particles = [];
      this.width = 1;
      this.height = 1;
      this.dpr = 1;
      this.rafId = 0;
      this.running = false;
      this.boundResize = this.resize.bind(this);
    }

    createParticle() {
      return {
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 1.8 + 0.4
      };
    }

    seed() {
      this.particles = Array.from({ length: this.count }, () => this.createParticle());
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
      this.seed();
    }

    update() {
      for (const particle of this.particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x <= 0 || particle.x >= this.width) particle.vx *= -1;
        if (particle.y <= 0 || particle.y >= this.height) particle.vy *= -1;
      }
    }

    render() {
      this.ctx.clearRect(0, 0, this.width, this.height);

      for (const particle of this.particles) {
        this.ctx.beginPath();
        this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        this.ctx.fillStyle = "rgba(34, 211, 238, 0.78)";
        this.ctx.fill();
      }

      for (let i = 0; i < this.particles.length; i += 1) {
        for (let j = i + 1; j < this.particles.length; j += 1) {
          const a = this.particles[i];
          const b = this.particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.hypot(dx, dy);
          if (distance > this.maxDistance) continue;

          const alpha = (this.maxDistance - distance) / this.maxDistance;
          this.ctx.beginPath();
          this.ctx.moveTo(a.x, a.y);
          this.ctx.lineTo(b.x, b.y);
          this.ctx.strokeStyle = "rgba(34, 211, 238, " + (alpha * 0.32) + ")";
          this.ctx.lineWidth = 1;
          this.ctx.stroke();
        }
      }
    }

    frame() {
      if (!this.running) return;
      this.update();
      this.render();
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

  function initParticleFields() {
    if (typeof document === "undefined") return [];
    const canvases = document.querySelectorAll("[data-particles-canvas], #heroParticles");
    const instances = [];
    canvases.forEach((canvas) => {
      try {
        const count = Number(canvas.dataset.particleCount);
        const distance = Number(canvas.dataset.particleDistance);
        const field = new ParticleField(canvas, {
          count: Number.isFinite(count) ? count : undefined,
          maxDistance: Number.isFinite(distance) ? distance : undefined
        });
        field.start();
        instances.push(field);
      } catch (_error) {
        // skip invalid canvas
      }
    });
    return instances;
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initParticleFields);
    } else {
      initParticleFields();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { ParticleField, initParticleFields };
  }

  if (typeof window !== "undefined") {
    window.ParticleField = ParticleField;
    window.initParticleFields = initParticleFields;
  }
})();
