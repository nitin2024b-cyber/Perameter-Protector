(() => {
  "use strict";

  const NODE_STYLES = {
    default: { fill: "#182338", stroke: "#5f7fa0", text: "#e6f0ff" },
    active: { fill: "#174a63", stroke: "#22d3ee", text: "#dffaff" },
    visited: { fill: "#1a4a37", stroke: "#34d399", text: "#e7fff5" },
    settled: { fill: "#3b2f17", stroke: "#f59e0b", text: "#fff2d8" },
    error: { fill: "#4f1f2e", stroke: "#fb7185", text: "#ffe4eb" }
  };

  const EDGE_STYLES = {
    default: { stroke: "rgba(159, 183, 209, 0.6)", width: 2 },
    active: { stroke: "#22d3ee", width: 2.6 },
    visited: { stroke: "#34d399", width: 2.3 },
    settled: { stroke: "#f59e0b", width: 2.4 },
    error: { stroke: "#fb7185", width: 2.4 }
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function toFiniteNumber(value, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  function roundedRectPath(ctx, x, y, width, height, radius) {
    const r = Math.max(0, Math.min(radius, width / 2, height / 2));
    if (typeof ctx.roundRect === "function") {
      ctx.beginPath();
      ctx.roundRect(x, y, width, height, r);
      return;
    }
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function idSuffixNumber(id) {
    const match = String(id || "").match(/(\d+)$/);
    return match ? Number(match[1]) : NaN;
  }

  function getTouchDistance(a, b) {
    const dx = a.clientX - b.clientX;
    const dy = a.clientY - b.clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function toCanvasPoint(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }

  class GraphCanvas {
    constructor(canvas, options = {}) {
      if (!canvas || typeof canvas.getContext !== "function") {
        throw new Error("GraphCanvas: canvas is required.");
      }

      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      if (!this.ctx) {
        throw new Error("GraphCanvas: unable to create 2D context.");
      }

      this.nodes = new Map();
      this.edges = new Map();
      this.selectedNodes = new Set();
      this.isDragging = false;
      this.dragNode = null;
      this.scale = clamp(toFiniteNumber(options.scale, 1), 0.5, 3);
      this.offset = {
        x: toFiniteNumber(options.offset && options.offset.x, 0),
        y: toFiniteNumber(options.offset && options.offset.y, 0)
      };

      this.minScale = 0.5;
      this.maxScale = 3;
      this.nodeRadius = toFiniteNumber(options.nodeRadius, 22);
      this.gridSize = Math.max(8, toFiniteNumber(options.gridSize, 40));
      this.snapEnabled = Boolean(options.snapToGrid);
      this.directed = options.directed !== false;

      this.physicsConfig = {
        repulsion: toFiniteNumber(options.repulsion, 3600),
        springStrength: toFiniteNumber(options.springStrength, 0.005),
        springLength: toFiniteNumber(options.springLength, 120),
        damping: clamp(toFiniteNumber(options.damping, 0.9), 0.65, 0.98),
        maxVelocity: toFiniteNumber(options.maxVelocity, 18),
        settleVelocity: toFiniteNumber(options.settleVelocity, 0.04)
      };

      this.viewportWidth = 1;
      this.viewportHeight = 1;
      this.dpr = 1;
      this.nextNodeId = 1;
      this.nextEdgeId = 1;

      this.pointerMode = "idle";
      this.edgeDraftStartId = null;
      this.edgePreviewWorld = null;
      this.dragPointerOffset = { x: 0, y: 0 };
      this.lastPointerCanvas = { x: 0, y: 0 };
      this.lastPointerWorld = { x: 0, y: 0 };
      this.hoverNodeId = null;
      this.selectionBox = null;
      this.selectionAdditive = false;
      this.dragMoved = false;

      this.spacePressed = false;
      this.physicsActive = false;
      this.physicsRafId = null;
      this.renderRafId = null;
      this.lastRenderTs = 0;
      this.particles = [];
      this.touchState = {
        mode: "none",
        lastDistance: 0,
        lastCenter: null
      };

      this.onChange = typeof options.onChange === "function" ? options.onChange : null;
      this.onContextAction =
        typeof options.onContextAction === "function" ? options.onContextAction : null;

      this.contextMenu = this.resolveContextMenu(options.contextMenu);
      this.contextMenuNodeId = null;

      this.bound = {
        render: this.render.bind(this),
        physicsTick: this.physicsTick.bind(this),
        onResize: this.resizeCanvas.bind(this),
        onMouseDown: this.handleMouseDown.bind(this),
        onMouseMove: this.handleMouseMove.bind(this),
        onMouseUp: this.handleMouseUp.bind(this),
        onWheel: this.handleWheel.bind(this),
        onContextMenu: this.handleContextMenu.bind(this),
        onDoubleClick: this.handleDoubleClick.bind(this),
        onTouchStart: this.handleTouchStart.bind(this),
        onTouchMove: this.handleTouchMove.bind(this),
        onTouchEnd: this.handleTouchEnd.bind(this),
        onKeyDown: this.handleKeyDown.bind(this),
        onKeyUp: this.handleKeyUp.bind(this),
        onDocPointerDown: this.handleDocumentPointerDown.bind(this)
      };

      this.resizeCanvas();
      this.attachEvents();
      this.startRenderLoop();
    }

    resolveContextMenu(explicitElement) {
      const existing =
        explicitElement ||
        (typeof document !== "undefined" ? document.getElementById("graphContextMenu") : null);

      if (existing) {
        existing.style.position = existing.style.position || "fixed";
        existing.style.zIndex = existing.style.zIndex || "1000";
        existing.style.display = "none";
        if (!existing.dataset.gcBound) {
          const readAction = (node) =>
            node && node.dataset ? (node.dataset.action || node.dataset.contextAction || "") : "";
          existing.addEventListener("click", (event) => {
            const action = readAction(event.target);
            if (!action) return;
            this.executeContextAction(action);
          });
          existing.dataset.gcBound = "true";
        }
        return existing;
      }

      if (typeof document === "undefined") return null;

      const menu = document.createElement("div");
      menu.className = "gc-context-menu";
      menu.style.position = "fixed";
      menu.style.zIndex = "1000";
      menu.style.display = "none";
      menu.style.minWidth = "160px";
      menu.style.padding = "6px";
      menu.style.border = "1px solid rgba(148, 163, 184, 0.3)";
      menu.style.borderRadius = "10px";
      menu.style.background = "rgba(15, 23, 42, 0.97)";
      menu.style.backdropFilter = "blur(8px)";
      menu.style.boxShadow = "0 8px 22px rgba(2, 6, 23, 0.45)";

      const actions = [
        { action: "rename", label: "Rename Node" },
        { action: "delete", label: "Delete Node" },
        { action: "toggle-select", label: "Toggle Selection" },
        { action: "start-edge", label: "Start Edge Here" }
      ];

      actions.forEach((item) => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.action = item.action;
        button.textContent = item.label;
        button.style.display = "block";
        button.style.width = "100%";
        button.style.border = "0";
        button.style.textAlign = "left";
        button.style.background = "transparent";
        button.style.color = "#e2ecff";
        button.style.padding = "7px 8px";
        button.style.borderRadius = "8px";
        button.style.cursor = "pointer";
        button.addEventListener("mouseenter", () => {
          button.style.background = "rgba(34, 211, 238, 0.16)";
        });
        button.addEventListener("mouseleave", () => {
          button.style.background = "transparent";
        });
        menu.appendChild(button);
      });

      menu.addEventListener("click", (event) => {
        const action = event.target && event.target.dataset
          ? (event.target.dataset.action || event.target.dataset.contextAction || "")
          : "";
        if (!action) return;
        this.executeContextAction(action);
      });

      document.body.appendChild(menu);
      return menu;
    }

    attachEvents() {
      this.canvas.addEventListener("mousedown", this.bound.onMouseDown);
      window.addEventListener("mousemove", this.bound.onMouseMove);
      window.addEventListener("mouseup", this.bound.onMouseUp);
      this.canvas.addEventListener("wheel", this.bound.onWheel, { passive: false });
      this.canvas.addEventListener("contextmenu", this.bound.onContextMenu);
      this.canvas.addEventListener("dblclick", this.bound.onDoubleClick);
      this.canvas.addEventListener("touchstart", this.bound.onTouchStart, { passive: false });
      this.canvas.addEventListener("touchmove", this.bound.onTouchMove, { passive: false });
      this.canvas.addEventListener("touchend", this.bound.onTouchEnd, { passive: false });
      this.canvas.addEventListener("touchcancel", this.bound.onTouchEnd, { passive: false });
      window.addEventListener("resize", this.bound.onResize);
      window.addEventListener("keydown", this.bound.onKeyDown);
      window.addEventListener("keyup", this.bound.onKeyUp);
      document.addEventListener("pointerdown", this.bound.onDocPointerDown);

      if (typeof ResizeObserver === "function") {
        this.resizeObserver = new ResizeObserver(() => this.resizeCanvas());
        this.resizeObserver.observe(this.canvas);
      } else {
        this.resizeObserver = null;
      }
    }

    detachEvents() {
      this.canvas.removeEventListener("mousedown", this.bound.onMouseDown);
      window.removeEventListener("mousemove", this.bound.onMouseMove);
      window.removeEventListener("mouseup", this.bound.onMouseUp);
      this.canvas.removeEventListener("wheel", this.bound.onWheel);
      this.canvas.removeEventListener("contextmenu", this.bound.onContextMenu);
      this.canvas.removeEventListener("dblclick", this.bound.onDoubleClick);
      this.canvas.removeEventListener("touchstart", this.bound.onTouchStart);
      this.canvas.removeEventListener("touchmove", this.bound.onTouchMove);
      this.canvas.removeEventListener("touchend", this.bound.onTouchEnd);
      this.canvas.removeEventListener("touchcancel", this.bound.onTouchEnd);
      window.removeEventListener("resize", this.bound.onResize);
      window.removeEventListener("keydown", this.bound.onKeyDown);
      window.removeEventListener("keyup", this.bound.onKeyUp);
      document.removeEventListener("pointerdown", this.bound.onDocPointerDown);
      if (this.resizeObserver) this.resizeObserver.disconnect();
    }

    destroy() {
      this.detachEvents();
      this.stopPhysics();
      if (this.renderRafId) {
        cancelAnimationFrame(this.renderRafId);
        this.renderRafId = null;
      }
      this.hideContextMenu();
    }

    resizeCanvas() {
      const rect = this.canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width || this.canvas.width || 1));
      const height = Math.max(1, Math.round(rect.height || this.canvas.height || 1));
      const dpr = Math.max(1, toFiniteNumber(window.devicePixelRatio, 1));

      this.viewportWidth = width;
      this.viewportHeight = height;
      this.dpr = dpr;

      this.canvas.width = Math.round(width * dpr);
      this.canvas.height = Math.round(height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (this.offset.x === 0 && this.offset.y === 0) {
        this.offset.x = width * 0.5;
        this.offset.y = height * 0.5;
      }
    }

    startRenderLoop() {
      if (this.renderRafId) return;
      this.lastRenderTs = performance.now();
      this.renderRafId = requestAnimationFrame(this.bound.render);
    }

    render(timestamp) {
      const dt = Math.min(0.05, Math.max(0, (timestamp - this.lastRenderTs) / 1000));
      this.lastRenderTs = timestamp;
      this.updateParticles(dt);
      this.drawFrame(this.ctx, this.viewportWidth, this.viewportHeight, { includeSelection: true });
      this.renderRafId = requestAnimationFrame(this.bound.render);
    }

    drawFrame(ctx, width, height, options = {}) {
      ctx.clearRect(0, 0, width, height);
      const bg = ctx.createLinearGradient(0, 0, width, height);
      bg.addColorStop(0, "#0a1322");
      bg.addColorStop(1, "#101c2f");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      this.drawGrid(ctx, width, height);
      this.drawEdges(ctx);
      this.drawEdgePreview(ctx);
      this.particles.forEach((particle) => this.drawParticle(ctx, particle));
      this.drawNodes(ctx);
      if (options.includeSelection !== false) {
        this.drawSelectionBox(ctx);
      }
    }

    drawGrid(ctx, width, height) {
      const worldStart = this.screenToWorld(0, 0);
      const worldEnd = this.screenToWorld(width, height);
      let step = this.gridSize;

      let projectedColumns = Math.ceil((worldEnd.x - worldStart.x) / step);
      let projectedRows = Math.ceil((worldEnd.y - worldStart.y) / step);
      while (projectedColumns * projectedRows > 6000) {
        step *= 2;
        projectedColumns = Math.ceil((worldEnd.x - worldStart.x) / step);
        projectedRows = Math.ceil((worldEnd.y - worldStart.y) / step);
      }

      const minX = Math.floor(worldStart.x / step) * step;
      const maxX = Math.ceil(worldEnd.x / step) * step;
      const minY = Math.floor(worldStart.y / step) * step;
      const maxY = Math.ceil(worldEnd.y / step) * step;

      const alpha = clamp(0.18 * this.scale, 0.08, 0.22);
      ctx.fillStyle = "rgba(148, 163, 184, " + alpha + ")";

      for (let x = minX; x <= maxX; x += step) {
        for (let y = minY; y <= maxY; y += step) {
          const point = this.worldToScreen(x, y);
          ctx.fillRect(point.x - 0.7, point.y - 0.7, 1.4, 1.4);
        }
      }
    }

    drawEdges(ctx) {
      for (const edge of this.edges.values()) {
        const fromNode = this.nodes.get(edge.from);
        const toNode = this.nodes.get(edge.to);
        if (!fromNode || !toNode) continue;

        const from = this.worldToScreen(fromNode.x, fromNode.y);
        const to = this.worldToScreen(toNode.x, toNode.y);
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 0.001) continue;

        const ux = dx / dist;
        const uy = dy / dist;
        const radius = this.nodeRadius * this.scale;
        const startX = from.x + ux * radius;
        const startY = from.y + uy * radius;
        const endX = to.x - ux * radius;
        const endY = to.y - uy * radius;

        const style = this.getEdgeStyle(edge.state);
        ctx.strokeStyle = style.stroke;
        ctx.lineWidth = style.width;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        if (this.directed) {
          this.drawArrow(ctx, startX, startY, endX, endY, style.stroke);
        }

        if (edge.weight !== null && edge.weight !== undefined) {
          const midX = (startX + endX) * 0.5;
          const midY = (startY + endY) * 0.5;
          const label = String(edge.weight);
          ctx.font = "11px monospace";
          const textWidth = ctx.measureText(label).width;
          const boxW = textWidth + 10;
          const boxH = 16;
          roundedRectPath(ctx, midX - boxW / 2, midY - boxH / 2, boxW, boxH, 6);
          ctx.fillStyle = "rgba(6, 11, 20, 0.86)";
          ctx.fill();
          ctx.strokeStyle = "rgba(148, 163, 184, 0.42)";
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = "#d9ecff";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(label, midX, midY + 0.4);
        }
      }
    }

    drawEdgePreview(ctx) {
      if (!this.edgeDraftStartId || !this.edgePreviewWorld) return;
      const source = this.nodes.get(this.edgeDraftStartId);
      if (!source) return;
      const from = this.worldToScreen(source.x, source.y);
      const to = this.worldToScreen(this.edgePreviewWorld.x, this.edgePreviewWorld.y);
      ctx.strokeStyle = "rgba(34, 211, 238, 0.85)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    drawNodes(ctx) {
      for (const node of this.nodes.values()) {
        const point = this.worldToScreen(node.x, node.y);
        const radius = this.nodeRadius * this.scale;
        const style = this.getNodeStyle(node.state);

        ctx.fillStyle = style.fill;
        ctx.strokeStyle = style.stroke;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        if (this.selectedNodes.has(node.id)) {
          ctx.strokeStyle = "rgba(34, 211, 238, 0.95)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(point.x, point.y, radius + 4, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (this.hoverNodeId === node.id) {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(point.x, point.y, radius + 8, 0, Math.PI * 2);
          ctx.stroke();
        }

        const label = node.label || node.id;
        ctx.fillStyle = style.text;
        ctx.font = Math.max(11, Math.round(12 * this.scale)) + "px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, point.x, point.y);
      }
    }

    drawParticle(ctx, particle) {
      const edge = this.edges.get(particle.edgeId);
      if (!edge) return;
      const fromNode = this.nodes.get(edge.from);
      const toNode = this.nodes.get(edge.to);
      if (!fromNode || !toNode) return;

      const from = this.worldToScreen(fromNode.x, fromNode.y);
      const to = this.worldToScreen(toNode.x, toNode.y);
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;
      const radius = this.nodeRadius * this.scale;
      const startX = from.x + ux * radius;
      const startY = from.y + uy * radius;
      const endX = to.x - ux * radius;
      const endY = to.y - uy * radius;

      const t = clamp(particle.t, 0, 1);
      const x = startX + (endX - startX) * t;
      const y = startY + (endY - startY) * t;
      const glow = particle.glow || 11;

      ctx.save();
      ctx.fillStyle = particle.color || "#22d3ee";
      ctx.shadowColor = particle.color || "#22d3ee";
      ctx.shadowBlur = glow;
      ctx.beginPath();
      ctx.arc(x, y, particle.radius || 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawSelectionBox(ctx) {
      if (!this.selectionBox) return;
      const x = Math.min(this.selectionBox.x0, this.selectionBox.x1);
      const y = Math.min(this.selectionBox.y0, this.selectionBox.y1);
      const width = Math.abs(this.selectionBox.x1 - this.selectionBox.x0);
      const height = Math.abs(this.selectionBox.y1 - this.selectionBox.y0);
      ctx.fillStyle = "rgba(34, 211, 238, 0.12)";
      ctx.strokeStyle = "rgba(34, 211, 238, 0.9)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.fillRect(x, y, width, height);
      ctx.strokeRect(x, y, width, height);
      ctx.setLineDash([]);
    }

    drawArrow(ctx, fromX, fromY, toX, toY, color) {
      const angle = Math.atan2(toY - fromY, toX - fromX);
      const size = 8;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(toX, toY);
      ctx.lineTo(toX - Math.cos(angle - Math.PI / 7) * size, toY - Math.sin(angle - Math.PI / 7) * size);
      ctx.lineTo(toX - Math.cos(angle + Math.PI / 7) * size, toY - Math.sin(angle + Math.PI / 7) * size);
      ctx.closePath();
      ctx.fill();
    }

    getNodeStyle(state) {
      return NODE_STYLES[state] || NODE_STYLES.default;
    }

    getEdgeStyle(state) {
      return EDGE_STYLES[state] || EDGE_STYLES.default;
    }

    updateParticles(dt) {
      if (!this.particles.length) return;
      const next = [];
      for (const particle of this.particles) {
        particle.t += (particle.speed || 0.35) * dt;
        if (particle.t <= 1) {
          next.push(particle);
          continue;
        }
        if (particle.loop) {
          particle.t -= 1;
          next.push(particle);
        }
      }
      this.particles = next;
    }

    applyRepulsion() {
      const nodeList = [...this.nodes.values()];
      for (let i = 0; i < nodeList.length; i += 1) {
        for (let j = i + 1; j < nodeList.length; j += 1) {
          const a = nodeList[i];
          const b = nodeList[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distSq = Math.max(0.01, dx * dx + dy * dy);
          const dist = Math.sqrt(distSq);
          const force = this.physicsConfig.repulsion / distSq;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;

          a.vx -= fx;
          a.vy -= fy;
          b.vx += fx;
          b.vy += fy;
        }
      }
    }

    applyAttraction() {
      for (const edge of this.edges.values()) {
        const fromNode = this.nodes.get(edge.from);
        const toNode = this.nodes.get(edge.to);
        if (!fromNode || !toNode) continue;

        const dx = toNode.x - fromNode.x;
        const dy = toNode.y - fromNode.y;
        const dist = Math.max(0.01, Math.sqrt(dx * dx + dy * dy));
        const delta = dist - this.physicsConfig.springLength;
        const force = this.physicsConfig.springStrength * delta;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;

        fromNode.vx += fx;
        fromNode.vy += fy;
        toNode.vx -= fx;
        toNode.vy -= fy;
      }
    }

    applyDamping() {
      for (const node of this.nodes.values()) {
        node.vx *= this.physicsConfig.damping;
        node.vy *= this.physicsConfig.damping;
      }
    }

    updatePositions() {
      let maxVelocity = 0;
      for (const node of this.nodes.values()) {
        node.vx = clamp(node.vx, -this.physicsConfig.maxVelocity, this.physicsConfig.maxVelocity);
        node.vy = clamp(node.vy, -this.physicsConfig.maxVelocity, this.physicsConfig.maxVelocity);
        node.x += node.vx;
        node.y += node.vy;
        const speed = Math.sqrt(node.vx * node.vx + node.vy * node.vy);
        if (speed > maxVelocity) maxVelocity = speed;
      }
      return maxVelocity;
    }

    physicsLoop() {
      this.physicsActive = true;
      if (!this.physicsRafId) {
        this.physicsRafId = requestAnimationFrame(this.bound.physicsTick);
      }
    }

    stopPhysics() {
      this.physicsActive = false;
      if (this.physicsRafId) {
        cancelAnimationFrame(this.physicsRafId);
        this.physicsRafId = null;
      }
    }

    physicsTick() {
      if (!this.physicsActive) {
        this.physicsRafId = null;
        return;
      }
      if (this.nodes.size < 2) {
        this.physicsActive = false;
        this.physicsRafId = null;
        return;
      }

      this.applyRepulsion();
      this.applyAttraction();
      this.applyDamping();
      const maxVelocity = this.updatePositions();

      if (maxVelocity < this.physicsConfig.settleVelocity) {
        this.physicsActive = false;
        this.physicsRafId = null;
        return;
      }

      this.physicsRafId = requestAnimationFrame(this.bound.physicsTick);
    }
    addNode(nodeData = {}) {
      const id = String(nodeData.id || "n" + this.nextNodeId);
      if (!nodeData.id) this.nextNodeId += 1;
      if (this.nodes.has(id)) {
        throw new Error("GraphCanvas.addNode: duplicate node id '" + id + "'.");
      }

      const snapped = this.snapToGrid(
        toFiniteNumber(nodeData.x, 0),
        toFiniteNumber(nodeData.y, 0)
      );
      const node = {
        id,
        x: snapped.x,
        y: snapped.y,
        label: String(nodeData.label || this.defaultNodeLabel(this.nodes.size)),
        state: nodeData.state || "default",
        vx: toFiniteNumber(nodeData.vx, 0),
        vy: toFiniteNumber(nodeData.vy, 0)
      };

      this.nodes.set(id, node);
      this.notifyChange();
      return id;
    }

    addEdge(edgeData = {}) {
      const from = String(edgeData.from || "");
      const to = String(edgeData.to || "");
      if (!from || !to) {
        throw new Error("GraphCanvas.addEdge: both from and to are required.");
      }
      if (!this.nodes.has(from) || !this.nodes.has(to)) {
        throw new Error("GraphCanvas.addEdge: from/to node does not exist.");
      }

      const id = String(edgeData.id || "e" + this.nextEdgeId);
      if (!edgeData.id) this.nextEdgeId += 1;
      if (this.edges.has(id)) {
        throw new Error("GraphCanvas.addEdge: duplicate edge id '" + id + "'.");
      }

      const edge = {
        id,
        from,
        to,
        weight: edgeData.weight === undefined ? 1 : toFiniteNumber(edgeData.weight, 1),
        state: edgeData.state || "default"
      };
      this.edges.set(id, edge);
      this.physicsLoop();
      this.notifyChange();
      return id;
    }

    removeNode(nodeId) {
      const id = String(nodeId);
      if (!this.nodes.has(id)) return false;
      this.nodes.delete(id);
      this.selectedNodes.delete(id);
      if (this.dragNode && this.dragNode.id === id) this.dragNode = null;

      for (const [edgeId, edge] of this.edges.entries()) {
        if (edge.from === id || edge.to === id) {
          this.edges.delete(edgeId);
        }
      }

      this.notifyChange();
      return true;
    }

    removeEdge(edgeId) {
      const removed = this.edges.delete(String(edgeId));
      if (removed) this.notifyChange();
      return removed;
    }

    clear() {
      this.nodes.clear();
      this.edges.clear();
      this.selectedNodes.clear();
      this.particles = [];
      this.dragNode = null;
      this.edgeDraftStartId = null;
      this.edgePreviewWorld = null;
      this.selectionBox = null;
      this.notifyChange();
    }

    setNodeState(nodeId, state) {
      const node = this.nodes.get(String(nodeId));
      if (!node) return false;
      node.state = state || "default";
      return true;
    }

    setEdgeState(edgeId, state) {
      const edge = this.edges.get(String(edgeId));
      if (!edge) return false;
      edge.state = state || "default";
      return true;
    }

    spawnParticle(edgeId, options = {}) {
      if (!this.edges.has(String(edgeId))) return false;
      this.particles.push({
        edgeId: String(edgeId),
        t: clamp(toFiniteNumber(options.t, 0), 0, 1),
        speed: Math.max(0.01, toFiniteNumber(options.speed, 0.35)),
        color: options.color || "#22d3ee",
        radius: Math.max(1.6, toFiniteNumber(options.radius, 3.2)),
        glow: Math.max(0, toFiniteNumber(options.glow, 10)),
        loop: options.loop !== false
      });
      return true;
    }

    clearParticles() {
      this.particles = [];
    }

    screenToWorld(sx, sy) {
      return {
        x: (sx - this.offset.x) / this.scale,
        y: (sy - this.offset.y) / this.scale
      };
    }

    worldToScreen(wx, wy) {
      return {
        x: wx * this.scale + this.offset.x,
        y: wy * this.scale + this.offset.y
      };
    }

    getNodeAtPoint(worldX, worldY) {
      const radius = this.nodeRadius;
      const nodes = [...this.nodes.values()];
      for (let i = nodes.length - 1; i >= 0; i -= 1) {
        const node = nodes[i];
        const dx = worldX - node.x;
        const dy = worldY - node.y;
        if (dx * dx + dy * dy <= radius * radius) {
          return node;
        }
      }
      return null;
    }

    snapToGrid(x, y) {
      if (!this.snapEnabled) return { x, y };
      const step = this.gridSize;
      return {
        x: Math.round(x / step) * step,
        y: Math.round(y / step) * step
      };
    }

    toJSON() {
      const payload = {
        nodes: [...this.nodes.values()].map((node) => ({
          id: node.id,
          x: node.x,
          y: node.y,
          label: node.label,
          state: node.state,
          vx: node.vx,
          vy: node.vy
        })),
        edges: [...this.edges.values()].map((edge) => ({
          id: edge.id,
          from: edge.from,
          to: edge.to,
          weight: edge.weight,
          state: edge.state
        })),
        view: {
          scale: this.scale,
          offset: { x: this.offset.x, y: this.offset.y },
          directed: this.directed
        }
      };
      return JSON.stringify(payload);
    }

    fromJSON(json) {
      const parsed = typeof json === "string" ? JSON.parse(json) : json;
      if (!parsed || typeof parsed !== "object") {
        throw new Error("GraphCanvas.fromJSON: invalid input.");
      }

      this.clear();
      this.nextNodeId = 1;
      this.nextEdgeId = 1;

      const nodeList = Array.isArray(parsed.nodes) ? parsed.nodes : [];
      nodeList.forEach((node) => {
        const id = String(node.id || "n" + this.nextNodeId);
        this.nodes.set(id, {
          id,
          x: toFiniteNumber(node.x, 0),
          y: toFiniteNumber(node.y, 0),
          label: String(node.label || id),
          state: node.state || "default",
          vx: toFiniteNumber(node.vx, 0),
          vy: toFiniteNumber(node.vy, 0)
        });
        const suffix = idSuffixNumber(id);
        if (Number.isFinite(suffix)) this.nextNodeId = Math.max(this.nextNodeId, suffix + 1);
      });

      const edgeList = Array.isArray(parsed.edges) ? parsed.edges : [];
      edgeList.forEach((edge) => {
        if (!this.nodes.has(String(edge.from)) || !this.nodes.has(String(edge.to))) return;
        const id = String(edge.id || "e" + this.nextEdgeId);
        this.edges.set(id, {
          id,
          from: String(edge.from),
          to: String(edge.to),
          weight: toFiniteNumber(edge.weight, 1),
          state: edge.state || "default"
        });
        const suffix = idSuffixNumber(id);
        if (Number.isFinite(suffix)) this.nextEdgeId = Math.max(this.nextEdgeId, suffix + 1);
      });

      if (parsed.view && typeof parsed.view === "object") {
        this.scale = clamp(toFiniteNumber(parsed.view.scale, this.scale), this.minScale, this.maxScale);
        if (parsed.view.offset && typeof parsed.view.offset === "object") {
          this.offset.x = toFiniteNumber(parsed.view.offset.x, this.offset.x);
          this.offset.y = toFiniteNumber(parsed.view.offset.y, this.offset.y);
        }
        if (typeof parsed.view.directed === "boolean") {
          this.directed = parsed.view.directed;
        }
      }

      this.physicsLoop();
      this.notifyChange();
      return this;
    }

    toPNG() {
      const offscreen = document.createElement("canvas");
      offscreen.width = Math.round(this.viewportWidth * this.dpr);
      offscreen.height = Math.round(this.viewportHeight * this.dpr);
      const offCtx = offscreen.getContext("2d");
      if (!offCtx) {
        throw new Error("GraphCanvas.toPNG: failed to create offscreen canvas context.");
      }
      offCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.drawFrame(offCtx, this.viewportWidth, this.viewportHeight, { includeSelection: false });
      return offscreen.toDataURL("image/png");
    }

    defaultNodeLabel(index) {
      const n = Math.max(0, Number(index) || 0);
      let value = n;
      let label = "";
      do {
        const remainder = value % 26;
        label = String.fromCharCode(65 + remainder) + label;
        value = Math.floor(value / 26) - 1;
      } while (value >= 0);
      return label;
    }

    notifyChange() {
      if (!this.onChange) return;
      this.onChange({
        nodeCount: this.nodes.size,
        edgeCount: this.edges.size,
        selectedNodes: [...this.selectedNodes]
      });
    }
    handleMouseDown(event) {
      if (event.button === 2) return;
      this.hideContextMenu();

      const point = toCanvasPoint(this.canvas, event.clientX, event.clientY);
      const world = this.screenToWorld(point.x, point.y);
      this.lastPointerCanvas = point;
      this.lastPointerWorld = world;
      this.dragMoved = false;

      if (event.button === 1 || this.spacePressed) {
        this.pointerMode = "pan";
        this.isDragging = true;
        event.preventDefault();
        return;
      }

      const hitNode = this.getNodeAtPoint(world.x, world.y);

      if (event.shiftKey && hitNode) {
        this.pointerMode = "edge-draft";
        this.edgeDraftStartId = hitNode.id;
        this.edgePreviewWorld = world;
        this.isDragging = true;
        event.preventDefault();
        return;
      }

      if (event.shiftKey && !hitNode) {
        this.pointerMode = "selection";
        this.selectionBox = { x0: point.x, y0: point.y, x1: point.x, y1: point.y };
        this.selectionAdditive = event.ctrlKey || event.metaKey;
        this.isDragging = true;
        event.preventDefault();
        return;
      }

      if (hitNode) {
        if (event.ctrlKey || event.metaKey) {
          this.toggleNodeSelection(hitNode.id);
        } else if (!this.selectedNodes.has(hitNode.id)) {
          this.selectedNodes.clear();
          this.selectedNodes.add(hitNode.id);
        }

        this.pointerMode = "drag-node";
        this.isDragging = true;
        this.dragNode = hitNode;
        this.dragPointerOffset = {
          x: hitNode.x - world.x,
          y: hitNode.y - world.y
        };
        event.preventDefault();
        return;
      }

      const snapped = this.snapToGrid(world.x, world.y);
      const newId = this.addNode({ x: snapped.x, y: snapped.y });
      const newNode = this.nodes.get(newId);
      this.selectedNodes.clear();
      this.selectedNodes.add(newId);
      this.pointerMode = "drag-node";
      this.isDragging = true;
      this.dragNode = newNode;
      this.dragPointerOffset = { x: 0, y: 0 };
      this.physicsLoop();
      event.preventDefault();
    }

    handleMouseMove(event) {
      const point = toCanvasPoint(this.canvas, event.clientX, event.clientY);
      const world = this.screenToWorld(point.x, point.y);
      const deltaCanvasX = point.x - this.lastPointerCanvas.x;
      const deltaCanvasY = point.y - this.lastPointerCanvas.y;
      const deltaWorldX = world.x - this.lastPointerWorld.x;
      const deltaWorldY = world.y - this.lastPointerWorld.y;

      if (this.pointerMode === "pan" && this.isDragging) {
        this.offset.x += deltaCanvasX;
        this.offset.y += deltaCanvasY;
      } else if (this.pointerMode === "edge-draft" && this.isDragging) {
        this.edgePreviewWorld = world;
      } else if (this.pointerMode === "selection" && this.selectionBox) {
        this.selectionBox.x1 = point.x;
        this.selectionBox.y1 = point.y;
      } else if (this.pointerMode === "drag-node" && this.isDragging && this.dragNode) {
        this.dragMoved = true;
        if (this.selectedNodes.size > 1 && this.selectedNodes.has(this.dragNode.id)) {
          for (const nodeId of this.selectedNodes) {
            const node = this.nodes.get(nodeId);
            if (!node) continue;
            node.x += deltaWorldX;
            node.y += deltaWorldY;
            node.vx = 0;
            node.vy = 0;
          }
        } else {
          this.dragNode.x = world.x + this.dragPointerOffset.x;
          this.dragNode.y = world.y + this.dragPointerOffset.y;
          this.dragNode.vx = 0;
          this.dragNode.vy = 0;
        }
      } else {
        const hoverNode = this.getNodeAtPoint(world.x, world.y);
        this.hoverNodeId = hoverNode ? hoverNode.id : null;
      }

      this.lastPointerCanvas = point;
      this.lastPointerWorld = world;
    }

    handleMouseUp(event) {
      const point = toCanvasPoint(this.canvas, event.clientX, event.clientY);
      const world = this.screenToWorld(point.x, point.y);

      if (this.pointerMode === "edge-draft" && this.edgeDraftStartId) {
        const targetNode = this.getNodeAtPoint(world.x, world.y);
        if (targetNode && targetNode.id !== this.edgeDraftStartId) {
          this.addEdge({
            from: this.edgeDraftStartId,
            to: targetNode.id,
            weight: 1
          });
        }
      }

      if (this.pointerMode === "selection" && this.selectionBox) {
        this.selectNodesBySelectionBox(this.selectionAdditive);
      }

      if (this.pointerMode === "drag-node" && this.dragMoved) {
        this.physicsLoop();
      }

      this.pointerMode = "idle";
      this.isDragging = false;
      this.dragNode = null;
      this.edgeDraftStartId = null;
      this.edgePreviewWorld = null;
      this.selectionBox = null;
      this.selectionAdditive = false;
      this.dragMoved = false;
    }

    handleWheel(event) {
      event.preventDefault();
      const point = toCanvasPoint(this.canvas, event.clientX, event.clientY);
      const worldBefore = this.screenToWorld(point.x, point.y);
      const factor = event.deltaY < 0 ? 1.1 : 0.9;
      const nextScale = clamp(this.scale * factor, this.minScale, this.maxScale);
      if (nextScale === this.scale) return;
      this.scale = nextScale;
      this.offset.x = point.x - worldBefore.x * this.scale;
      this.offset.y = point.y - worldBefore.y * this.scale;
    }

    handleContextMenu(event) {
      event.preventDefault();
      const point = toCanvasPoint(this.canvas, event.clientX, event.clientY);
      const world = this.screenToWorld(point.x, point.y);
      const node = this.getNodeAtPoint(world.x, world.y);
      if (!node) {
        this.hideContextMenu();
        return;
      }
      this.showContextMenu(node.id, event.clientX, event.clientY);
    }

    handleDoubleClick(event) {
      event.preventDefault();
      const point = toCanvasPoint(this.canvas, event.clientX, event.clientY);
      const world = this.screenToWorld(point.x, point.y);
      const node = this.getNodeAtPoint(world.x, world.y);
      if (node) {
        this.renameNode(node.id);
        return;
      }
      const snapped = this.snapToGrid(world.x, world.y);
      const nodeId = this.addNode({ x: snapped.x, y: snapped.y });
      this.selectedNodes.clear();
      this.selectedNodes.add(nodeId);
      this.physicsLoop();
    }

    handleTouchStart(event) {
      if (event.touches.length === 2) {
        const a = event.touches[0];
        const b = event.touches[1];
        const center = toCanvasPoint(this.canvas, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
        this.touchState.mode = "pinch";
        this.touchState.lastDistance = getTouchDistance(a, b);
        this.touchState.lastCenter = center;
        this.pointerMode = "idle";
        this.isDragging = false;
        event.preventDefault();
        return;
      }

      if (event.touches.length !== 1) return;
      const touch = event.touches[0];
      const point = toCanvasPoint(this.canvas, touch.clientX, touch.clientY);
      const world = this.screenToWorld(point.x, point.y);
      const node = this.getNodeAtPoint(world.x, world.y);

      this.lastPointerCanvas = point;
      this.lastPointerWorld = world;
      this.dragMoved = false;

      if (node) {
        this.pointerMode = "drag-node";
        this.dragNode = node;
        this.isDragging = true;
        if (!this.selectedNodes.has(node.id)) {
          this.selectedNodes.clear();
          this.selectedNodes.add(node.id);
        }
        this.dragPointerOffset = { x: node.x - world.x, y: node.y - world.y };
      } else {
        this.pointerMode = "pan";
        this.dragNode = null;
        this.isDragging = true;
      }

      event.preventDefault();
    }

    handleTouchMove(event) {
      if (this.touchState.mode === "pinch" && event.touches.length === 2) {
        const a = event.touches[0];
        const b = event.touches[1];
        const center = toCanvasPoint(this.canvas, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
        const distance = getTouchDistance(a, b);
        if (this.touchState.lastDistance > 0) {
          const factor = distance / this.touchState.lastDistance;
          const worldBefore = this.screenToWorld(center.x, center.y);
          const nextScale = clamp(this.scale * factor, this.minScale, this.maxScale);
          this.scale = nextScale;
          this.offset.x = center.x - worldBefore.x * this.scale;
          this.offset.y = center.y - worldBefore.y * this.scale;
          if (this.touchState.lastCenter) {
            this.offset.x += center.x - this.touchState.lastCenter.x;
            this.offset.y += center.y - this.touchState.lastCenter.y;
          }
        }
        this.touchState.lastDistance = distance;
        this.touchState.lastCenter = center;
        event.preventDefault();
        return;
      }

      if (event.touches.length !== 1) return;
      const touch = event.touches[0];
      const point = toCanvasPoint(this.canvas, touch.clientX, touch.clientY);
      const world = this.screenToWorld(point.x, point.y);
      const deltaCanvasX = point.x - this.lastPointerCanvas.x;
      const deltaCanvasY = point.y - this.lastPointerCanvas.y;
      const deltaWorldX = world.x - this.lastPointerWorld.x;
      const deltaWorldY = world.y - this.lastPointerWorld.y;

      if (this.pointerMode === "pan") {
        this.offset.x += deltaCanvasX;
        this.offset.y += deltaCanvasY;
      } else if (this.pointerMode === "drag-node" && this.dragNode) {
        this.dragMoved = true;
        if (this.selectedNodes.size > 1 && this.selectedNodes.has(this.dragNode.id)) {
          for (const nodeId of this.selectedNodes) {
            const node = this.nodes.get(nodeId);
            if (!node) continue;
            node.x += deltaWorldX;
            node.y += deltaWorldY;
            node.vx = 0;
            node.vy = 0;
          }
        } else {
          this.dragNode.x = world.x + this.dragPointerOffset.x;
          this.dragNode.y = world.y + this.dragPointerOffset.y;
          this.dragNode.vx = 0;
          this.dragNode.vy = 0;
        }
      }

      this.lastPointerCanvas = point;
      this.lastPointerWorld = world;
      event.preventDefault();
    }

    handleTouchEnd(event) {
      if (event.touches.length === 0) {
        if (this.pointerMode === "drag-node" && this.dragMoved) this.physicsLoop();
        this.pointerMode = "idle";
        this.isDragging = false;
        this.dragNode = null;
        this.dragMoved = false;
        this.touchState.mode = "none";
        this.touchState.lastDistance = 0;
        this.touchState.lastCenter = null;
        return;
      }

      if (event.touches.length === 1 && this.touchState.mode === "pinch") {
        const touch = event.touches[0];
        const point = toCanvasPoint(this.canvas, touch.clientX, touch.clientY);
        const world = this.screenToWorld(point.x, point.y);
        this.lastPointerCanvas = point;
        this.lastPointerWorld = world;
        this.touchState.mode = "none";
        this.touchState.lastDistance = 0;
        this.touchState.lastCenter = null;
      }
    }

    handleKeyDown(event) {
      if (event.code === "Space") {
        this.spacePressed = true;
      }
    }

    handleKeyUp(event) {
      if (event.code === "Space") {
        this.spacePressed = false;
      }
    }

    handleDocumentPointerDown(event) {
      if (!this.contextMenu || this.contextMenu.style.display === "none") return;
      if (event.target && this.contextMenu.contains(event.target)) return;
      this.hideContextMenu();
    }

    showContextMenu(nodeId, clientX, clientY) {
      if (!this.contextMenu) return;
      this.contextMenuNodeId = String(nodeId);
      this.contextMenu.style.left = Math.round(clientX + 6) + "px";
      this.contextMenu.style.top = Math.round(clientY + 6) + "px";
      this.contextMenu.style.display = "block";
    }

    hideContextMenu() {
      if (!this.contextMenu) return;
      this.contextMenu.style.display = "none";
      this.contextMenuNodeId = null;
    }

    executeContextAction(action) {
      const nodeId = this.contextMenuNodeId;
      if (!nodeId || !this.nodes.has(nodeId)) {
        this.hideContextMenu();
        return;
      }

      if (action === "rename") {
        this.renameNode(nodeId);
      } else if (action === "delete") {
        this.removeNode(nodeId);
      } else if (action === "toggle-select") {
        this.toggleNodeSelection(nodeId);
      } else if (action === "start-edge") {
        this.edgeDraftStartId = nodeId;
        const node = this.nodes.get(nodeId);
        this.edgePreviewWorld = node ? { x: node.x, y: node.y } : null;
        this.pointerMode = "edge-draft";
      }

      if (this.onContextAction) {
        this.onContextAction(action, nodeId, this);
      }

      this.hideContextMenu();
    }

    renameNode(nodeId) {
      const node = this.nodes.get(String(nodeId));
      if (!node) return false;
      const nextLabel = window.prompt("Rename node:", node.label || node.id);
      if (nextLabel === null) return false;
      const trimmed = String(nextLabel).trim();
      if (!trimmed) return false;
      node.label = trimmed;
      this.notifyChange();
      return true;
    }

    toggleNodeSelection(nodeId) {
      const id = String(nodeId);
      if (!this.nodes.has(id)) return;
      if (this.selectedNodes.has(id)) this.selectedNodes.delete(id);
      else this.selectedNodes.add(id);
    }

    selectNodesBySelectionBox(additive) {
      if (!this.selectionBox) return;
      if (!additive) this.selectedNodes.clear();

      const x1 = Math.min(this.selectionBox.x0, this.selectionBox.x1);
      const x2 = Math.max(this.selectionBox.x0, this.selectionBox.x1);
      const y1 = Math.min(this.selectionBox.y0, this.selectionBox.y1);
      const y2 = Math.max(this.selectionBox.y0, this.selectionBox.y1);

      for (const node of this.nodes.values()) {
        const point = this.worldToScreen(node.x, node.y);
        if (point.x >= x1 && point.x <= x2 && point.y >= y1 && point.y <= y2) {
          this.selectedNodes.add(node.id);
        }
      }
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { GraphCanvas };
  }

  if (typeof window !== "undefined") {
    window.GraphCanvas = GraphCanvas;
  }
})();
