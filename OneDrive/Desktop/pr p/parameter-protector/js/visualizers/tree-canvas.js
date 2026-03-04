// Visualizer - Tree Canvas for tree structure visualization
class TreeCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
    this.tree = null;
    this.nodeRadius = 20;
    this.levelHeight = 80;
  }

  setTree(tree) {
    this.tree = tree;
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    if (!this.tree) return;

    this.drawTree(this.tree, this.width / 2, 40, this.width / 4);
  }

  drawTree(node, x, y, offset) {
    if (!node) return;

    // Draw edges to children
    if (node.left) {
      this.drawLine(x, y, x - offset, y + this.levelHeight);
      this.drawTree(node.left, x - offset, y + this.levelHeight, offset / 2);
    }

    if (node.right) {
      this.drawLine(x, y, x + offset, y + this.levelHeight);
      this.drawTree(node.right, x + offset, y + this.levelHeight, offset / 2);
    }

    // Draw node
    this.drawNode(x, y, node.value, node.visited);
  }

  drawLine(x1, y1, x2, y2) {
    this.ctx.strokeStyle = 'rgba(0, 245, 255, 0.4)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(x1, y1);
    this.ctx.lineTo(x2, y2);
    this.ctx.stroke();
  }

  drawNode(x, y, value, visited = false) {
    this.ctx.fillStyle = visited ? 'rgba(0, 245, 255, 0.8)' : 'rgba(139, 92, 246, 0.6)';
    this.ctx.beginPath();
    this.ctx.arc(x, y, this.nodeRadius, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.strokeStyle = 'rgba(0, 245, 255, 1)';
    this.ctx.lineWidth = 2;
    this.ctx.stroke();

    this.ctx.fillStyle = 'rgba(248, 250, 252, 1)';
    this.ctx.font = 'bold 14px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText(String(value), x, y);
  }
}

window.TreeCanvas = TreeCanvas;
(() => {
  "use strict";

  class TreeCanvas {
    constructor(canvas, options = {}) {
      if (!canvas || typeof canvas.getContext !== "function") {
        throw new Error("TreeCanvas: canvas is required.");
      }
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      if (!this.ctx) throw new Error("TreeCanvas: unable to get 2D context.");

      this.nodeRadius = Number.isFinite(options.nodeRadius) ? options.nodeRadius : 18;
      this.levelGap = Number.isFinite(options.levelGap) ? options.levelGap : 90;
      this.siblingGap = Number.isFinite(options.siblingGap) ? options.siblingGap : 58;
      this.font = options.font || "12px 'JetBrains Mono', monospace";
      this.nodeFill = options.nodeFill || "#172235";
      this.nodeStroke = options.nodeStroke || "#7ba6c9";
      this.nodeText = options.nodeText || "#eaf6ff";
      this.edgeColor = options.edgeColor || "rgba(148, 163, 184, 0.55)";
      this.activeFill = options.activeFill || "#14546e";
      this.visitedFill = options.visitedFill || "#1f6b4e";

      this.tree = null;
      this.nodes = [];
      this.links = [];
      this.activeNodeId = null;
      this.visited = new Set();
      this.width = 1;
      this.height = 1;
      this.dpr = 1;

      this.resize();
      if (typeof window !== "undefined") {
        window.addEventListener("resize", () => this.resize());
      }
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
      this.render();
    }

    setTree(tree) {
      this.tree = tree || null;
      this.computeLayout();
      this.render();
    }

    setTraversalState(activeNodeId, visitedList) {
      this.activeNodeId = activeNodeId || null;
      this.visited = new Set(Array.isArray(visitedList) ? visitedList : []);
      this.render();
    }

    clearTraversalState() {
      this.activeNodeId = null;
      this.visited.clear();
      this.render();
    }

    computeLayout() {
      this.nodes = [];
      this.links = [];
      if (!this.tree) return;

      const leaves = [];
      const parentById = new Map();

      const walk = (node, depth) => {
        if (!node || typeof node !== "object") return;
        const id = String(node.id || node.value || "node-" + this.nodes.length);
        const label = String(node.label || node.value || id);
        const children = Array.isArray(node.children) ? node.children : [];

        const item = {
          id,
          label,
          depth,
          x: 0,
          y: depth * this.levelGap + 40,
          children: []
        };

        this.nodes.push(item);

        if (children.length === 0) {
          leaves.push(item);
        }

        children.forEach((child) => {
          const childItem = walk(child, depth + 1);
          if (!childItem) return;
          item.children.push(childItem.id);
          parentById.set(childItem.id, item.id);
          this.links.push({ from: item.id, to: childItem.id });
        });

        return item;
      };

      const root = walk(this.tree, 0);
      if (!root) return;

      leaves.forEach((leaf, index) => {
        leaf.x = 60 + index * this.siblingGap;
      });

      const byId = new Map(this.nodes.map((node) => [node.id, node]));
      const maxDepth = Math.max(...this.nodes.map((node) => node.depth));

      for (let depth = maxDepth; depth >= 0; depth -= 1) {
        const levelNodes = this.nodes.filter((node) => node.depth === depth);
        levelNodes.forEach((node) => {
          if (node.children.length === 0) return;
          const childXs = node.children
            .map((childId) => byId.get(childId))
            .filter(Boolean)
            .map((childNode) => childNode.x);
          if (childXs.length === 0) return;
          node.x = childXs.reduce((sum, value) => sum + value, 0) / childXs.length;
        });
      }

      const minX = Math.min(...this.nodes.map((node) => node.x));
      const maxX = Math.max(...this.nodes.map((node) => node.x));
      const span = Math.max(1, maxX - minX);
      const padding = 42;
      this.nodes.forEach((node) => {
        node.x = padding + ((node.x - minX) / span) * (this.width - padding * 2);
      });
    }

    drawEdge(fromNode, toNode) {
      this.ctx.beginPath();
      this.ctx.moveTo(fromNode.x, fromNode.y);
      this.ctx.lineTo(toNode.x, toNode.y);
      this.ctx.strokeStyle = this.edgeColor;
      this.ctx.lineWidth = 1.6;
      this.ctx.stroke();
    }

    drawNode(node) {
      let fill = this.nodeFill;
      if (this.visited.has(node.id)) fill = this.visitedFill;
      if (this.activeNodeId === node.id) fill = this.activeFill;

      this.ctx.beginPath();
      this.ctx.arc(node.x, node.y, this.nodeRadius, 0, Math.PI * 2);
      this.ctx.fillStyle = fill;
      this.ctx.fill();
      this.ctx.strokeStyle = this.nodeStroke;
      this.ctx.lineWidth = 1.6;
      this.ctx.stroke();

      this.ctx.font = this.font;
      this.ctx.fillStyle = this.nodeText;
      this.ctx.textAlign = "center";
      this.ctx.textBaseline = "middle";
      this.ctx.fillText(node.label, node.x, node.y);
    }

    render() {
      this.ctx.clearRect(0, 0, this.width, this.height);
      if (!this.tree || this.nodes.length === 0) return;

      const byId = new Map(this.nodes.map((node) => [node.id, node]));

      this.links.forEach((link) => {
        const fromNode = byId.get(link.from);
        const toNode = byId.get(link.to);
        if (!fromNode || !toNode) return;
        this.drawEdge(fromNode, toNode);
      });

      this.nodes.forEach((node) => this.drawNode(node));
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { TreeCanvas };
  }

  if (typeof window !== "undefined") {
    window.TreeCanvas = TreeCanvas;
  }
})();
