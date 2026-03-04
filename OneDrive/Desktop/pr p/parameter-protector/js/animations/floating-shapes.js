// Animation - Floating shapes background effect
class FloatingShapes {
  constructor(container = document.body) {
    this.container = container;
    this.shapes = [];
    this.animationId = null;
  }

  createShape() {
    const shape = {
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 1.5,
      vy: (Math.random() - 0.5) * 1.5,
      size: Math.random() * 40 + 10,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 5,
      opacity: Math.random() * 0.4 + 0.1,
      type: Math.random() > 0.5 ? 'circle' : 'square'
    };
    return shape;
  }

  init(count = 8) {
    for (let i = 0; i < count; i++) {
      this.shapes.push(this.createShape());
    }
    this.animate();
  }

  animate() {
    const ctx = this.getContext();
    if (!ctx) return;

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--cyan-500').trim();

    this.shapes.forEach((shape) => {
      shape.x += shape.vx;
      shape.y += shape.vy;
      shape.rotation += shape.rotationSpeed;

      if (shape.x - shape.size > window.innerWidth) shape.x = -shape.size;
      if (shape.x + shape.size < 0) shape.x = window.innerWidth + shape.size;
      if (shape.y - shape.size > window.innerHeight) shape.y = -shape.size;
      if (shape.y + shape.size < 0) shape.y = window.innerHeight + shape.size;

      ctx.save();
      ctx.globalAlpha = shape.opacity;
      ctx.translate(shape.x, shape.y);
      ctx.rotate((shape.rotation * Math.PI) / 180);

      if (shape.type === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, shape.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-shape.size / 2, -shape.size / 2, shape.size, shape.size);
      }
      ctx.restore();
    });

    this.animationId = requestAnimationFrame(() => this.animate());
  }

  getContext() {
    const canvas = this.container.querySelector('canvas#floatingShapes');
    return canvas ? canvas.getContext('2d') : null;
  }

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }

  resize() {
    const canvas = this.container.querySelector('canvas#floatingShapes');
    if (canvas) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
  }
}

window.FloatingShapes = FloatingShapes;
(() => {
  "use strict";

  class FloatingShapes {
    constructor(container, options = {}) {
      this.container = container;
      this.count = Number.isFinite(options.count) ? options.count : 10;
      this.shapes = [];
      this.running = false;
      this.rafId = 0;
      this.boundResize = this.onResize.bind(this);
    }

    createShape(index) {
      const node = document.createElement("span");
      node.className = "floating-shape";
      node.setAttribute("aria-hidden", "true");
      node.style.position = "absolute";
      node.style.display = "block";
      node.style.borderRadius = Math.random() > 0.5 ? "50%" : "18%";
      node.style.opacity = String(0.14 + Math.random() * 0.28);
      node.style.background =
        Math.random() > 0.5 ? "rgba(34, 211, 238, 0.3)" : "rgba(139, 92, 246, 0.3)";
      node.style.pointerEvents = "none";
      node.style.willChange = "transform";
      node.style.width = 24 + Math.random() * 78 + "px";
      node.style.height = 24 + Math.random() * 78 + "px";

      this.container.appendChild(node);
      return {
        node,
        x: Math.random(),
        y: Math.random(),
        driftX: (Math.random() - 0.5) * 0.0004,
        driftY: (Math.random() - 0.5) * 0.0004,
        phase: Math.random() * Math.PI * 2,
        speed: 0.006 + Math.random() * 0.01,
        amplitude: 8 + Math.random() * 24,
        index
      };
    }

    seed() {
      this.clear();
      this.shapes = Array.from({ length: this.count }, (_, index) => this.createShape(index));
    }

    clear() {
      this.shapes.forEach((shape) => {
        if (shape.node && shape.node.parentNode) shape.node.parentNode.removeChild(shape.node);
      });
      this.shapes = [];
    }

    frame() {
      if (!this.running) return;
      const rect = this.container.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);

      for (const shape of this.shapes) {
        shape.phase += shape.speed;
        shape.x += shape.driftX;
        shape.y += shape.driftY;

        if (shape.x < 0) shape.x = 1;
        if (shape.x > 1) shape.x = 0;
        if (shape.y < 0) shape.y = 1;
        if (shape.y > 1) shape.y = 0;

        const px = shape.x * width + Math.sin(shape.phase) * shape.amplitude;
        const py = shape.y * height + Math.cos(shape.phase * 0.8) * shape.amplitude;

        shape.node.style.transform = "translate(" + px.toFixed(1) + "px, " + py.toFixed(1) + "px)";
      }

      this.rafId = window.requestAnimationFrame(() => this.frame());
    }

    onResize() {
      // no-op hook for future responsive recalibration
    }

    start() {
      if (!this.container || this.running) return;
      this.container.style.position = this.container.style.position || "relative";
      this.container.style.overflow = this.container.style.overflow || "hidden";
      this.seed();
      this.running = true;
      window.addEventListener("resize", this.boundResize);
      this.frame();
    }

    stop() {
      this.running = false;
      window.removeEventListener("resize", this.boundResize);
      if (this.rafId) window.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
      this.clear();
    }
  }

  function initFloatingShapes() {
    if (typeof document === "undefined") return [];
    const containers = document.querySelectorAll("[data-floating-shapes]");
    const instances = [];

    containers.forEach((container) => {
      const count = Number(container.dataset.shapeCount);
      const instance = new FloatingShapes(container, {
        count: Number.isFinite(count) ? count : undefined
      });
      instance.start();
      instances.push(instance);
    });

    return instances;
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initFloatingShapes);
    } else {
      initFloatingShapes();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { FloatingShapes, initFloatingShapes };
  }

  if (typeof window !== "undefined") {
    window.FloatingShapes = FloatingShapes;
    window.initFloatingShapes = initFloatingShapes;
  }
})();
