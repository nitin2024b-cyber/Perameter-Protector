// Visualizer - Heatmap for data visualization
class Heatmap {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
    this.data = [];
    this.cellSize = 20;
    this.minValue = 0;
    this.maxValue = 1;
  }

  setData(data, minValue = 0, maxValue = 1) {
    this.data = data;
    this.minValue = minValue;
    this.maxValue = maxValue;
  }

  getColor(value) {
    const normalized = (value - this.minValue) / (this.maxValue - this.minValue);
    const hue = (1 - normalized) * 240;
    return `hsl(${hue}, 100%, 50%)`;
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    if (!this.data || this.data.length === 0) return;

    const rows = this.data.length;
    const cols = this.data[0].length;

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const value = this.data[i][j];
        const x = j * this.cellSize;
        const y = i * this.cellSize;

        this.ctx.fillStyle = this.getColor(value);
        this.ctx.fillRect(x, y, this.cellSize, this.cellSize);

        this.ctx.strokeStyle = 'rgba(0, 245, 255, 0.2)';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(x, y, this.cellSize, this.cellSize);

        // Draw value
        if (this.cellSize > 30) {
          this.ctx.fillStyle = 'rgba(248, 250, 252, 0.8)';
          this.ctx.font = '10px sans-serif';
          this.ctx.textAlign = 'center';
          this.ctx.textBaseline = 'middle';
          this.ctx.fillText(value.toFixed(2), x + this.cellSize / 2, y + this.cellSize / 2);
        }
      }
    }

    this.drawLegend();
  }

  drawLegend() {
    const legendX = 20;
    const legendY = this.height - 40;
    const legendWidth = 200;

    // Draw gradient
    for (let i = 0; i < legendWidth; i++) {
      const value = this.minValue + (this.maxValue - this.minValue) * (i / legendWidth);
      this.ctx.fillStyle = this.getColor(value);
      this.ctx.fillRect(legendX + i, legendY, 1, 20);
    }

    // Labels
    this.ctx.fillStyle = 'rgba(248, 250, 252, 0.8)';
    this.ctx.font = '10px sans-serif';
    this.ctx.textAlign = 'left';
    this.ctx.fillText(this.minValue.toFixed(2), legendX, legendY - 5);
    this.ctx.textAlign = 'right';
    this.ctx.fillText(this.maxValue.toFixed(2), legendX + legendWidth, legendY - 5);
  }

  setCellSize(size) {
    this.cellSize = size;
  }
}

window.Heatmap = Heatmap;
(() => {
  "use strict";

  class Heatmap {
    constructor(canvas, options = {}) {
      if (!canvas || typeof canvas.getContext !== "function") {
        throw new Error("Heatmap: canvas is required.");
      }
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      if (!this.ctx) throw new Error("Heatmap: unable to create 2D context.");

      this.padding = Number.isFinite(options.padding) ? options.padding : 36;
      this.font = options.font || "11px 'JetBrains Mono', monospace";
      this.valueFont = options.valueFont || "10px 'JetBrains Mono', monospace";
      this.lowColor = options.lowColor || [13, 27, 42];
      this.highColor = options.highColor || [34, 211, 238];
      this.matrix = [];
      this.rowLabels = [];
      this.colLabels = [];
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

    setData(matrix, rowLabels = [], colLabels = []) {
      this.matrix = Array.isArray(matrix)
        ? matrix.map((row) => (Array.isArray(row) ? row.map((v) => Number(v) || 0) : []))
        : [];
      this.rowLabels = Array.isArray(rowLabels) ? rowLabels.map((v) => String(v)) : [];
      this.colLabels = Array.isArray(colLabels) ? colLabels.map((v) => String(v)) : [];
      this.render();
    }

    normalize(value, min, max) {
      if (max <= min) return 0;
      return (value - min) / (max - min);
    }

    colorFromValue(value, min, max) {
      const t = this.normalize(value, min, max);
      const r = Math.round(this.lowColor[0] + (this.highColor[0] - this.lowColor[0]) * t);
      const g = Math.round(this.lowColor[1] + (this.highColor[1] - this.lowColor[1]) * t);
      const b = Math.round(this.lowColor[2] + (this.highColor[2] - this.lowColor[2]) * t);
      return "rgb(" + r + ", " + g + ", " + b + ")";
    }

    render() {
      this.ctx.clearRect(0, 0, this.width, this.height);
      if (!this.matrix.length || !this.matrix[0] || !this.matrix[0].length) return;

      const rows = this.matrix.length;
      const cols = this.matrix[0].length;
      const drawWidth = this.width - this.padding * 2;
      const drawHeight = this.height - this.padding * 2;
      const cellW = drawWidth / cols;
      const cellH = drawHeight / rows;

      const values = this.matrix.flat();
      const min = Math.min(...values);
      const max = Math.max(...values);

      this.ctx.font = this.font;
      this.ctx.textBaseline = "middle";
      this.ctx.textAlign = "center";

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const value = this.matrix[r][c];
          const x = this.padding + c * cellW;
          const y = this.padding + r * cellH;
          this.ctx.fillStyle = this.colorFromValue(value, min, max);
          this.ctx.fillRect(x, y, cellW, cellH);
          this.ctx.strokeStyle = "rgba(148, 163, 184, 0.3)";
          this.ctx.strokeRect(x, y, cellW, cellH);

          this.ctx.fillStyle = "rgba(226, 241, 255, 0.9)";
          this.ctx.font = this.valueFont;
          this.ctx.fillText(value.toFixed(1), x + cellW / 2, y + cellH / 2);
        }
      }

      this.ctx.font = this.font;
      this.ctx.fillStyle = "rgba(203, 213, 225, 0.95)";
      for (let c = 0; c < cols; c += 1) {
        const label = this.colLabels[c] || String(c + 1);
        const x = this.padding + c * cellW + cellW / 2;
        this.ctx.fillText(label, x, this.padding * 0.55);
      }

      this.ctx.textAlign = "right";
      for (let r = 0; r < rows; r += 1) {
        const label = this.rowLabels[r] || String(r + 1);
        const y = this.padding + r * cellH + cellH / 2;
        this.ctx.fillText(label, this.padding - 8, y);
      }
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { Heatmap };
  }

  if (typeof window !== "undefined") {
    window.Heatmap = Heatmap;
  }
})();
