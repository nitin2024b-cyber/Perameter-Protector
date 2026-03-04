// Visualizer - Chart Engine for rendering algorithm data
class ChartEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
    this.padding = 40;
    this.data = [];
    this.options = {
      type: 'line',
      scale: 'linear',
      colors: ['#00f5ff', '#8b5cf6', '#10b981', '#f59e0b'],
      xLabel: 'X Axis',
      yLabel: 'Y Axis',
      title: 'Chart'
    };
  }

  setData(data, options = {}) {
    this.data = data;
    this.options = { ...this.options, ...options };
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    if (this.data.length === 0) return;

    this.drawAxes();
    this.drawGridlines();

    switch (this.options.type) {
      case 'line':
        this.drawLineChart();
        break;
      case 'bar':
        this.drawBarChart();
        break;
      case 'scatter':
        this.drawScatterChart();
        break;
    }

    this.drawTitle();
  }

  drawAxes() {
    this.ctx.strokeStyle = 'rgba(0, 245, 255, 0.3)';
    this.ctx.lineWidth = 2;

    // X-axis
    this.ctx.beginPath();
    this.ctx.moveTo(this.padding, this.height - this.padding);
    this.ctx.lineTo(this.width - this.padding, this.height - this.padding);
    this.ctx.stroke();

    // Y-axis
    this.ctx.beginPath();
    this.ctx.moveTo(this.padding, this.padding);
    this.ctx.lineTo(this.padding, this.height - this.padding);
    this.ctx.stroke();

    // Labels
    this.ctx.fillStyle = 'rgba(248, 250, 252, 0.8)';
    this.ctx.font = '12px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(this.options.xLabel, this.width / 2, this.height - 10);

    this.ctx.save();
    this.ctx.translate(10, this.height / 2);
    this.ctx.rotate(-Math.PI / 2);
    this.ctx.fillText(this.options.yLabel, 0, 0);
    this.ctx.restore();
  }

  drawGridlines() {
    this.ctx.strokeStyle = 'rgba(0, 245, 255, 0.1)';
    this.ctx.lineWidth = 1;

    const gridCount = 5;
    for (let i = 1; i < gridCount; i++) {
      const x = this.padding + ((this.width - 2 * this.padding) / gridCount) * i;
      const y = this.padding + ((this.height - 2 * this.padding) / gridCount) * i;

      this.ctx.beginPath();
      this.ctx.moveTo(x, this.padding);
      this.ctx.lineTo(x, this.height - this.padding);
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.moveTo(this.padding, y);
      this.ctx.lineTo(this.width - this.padding, y);
      this.ctx.stroke();
    }
  }

  drawLineChart() {
    const graphWidth = this.width - 2 * this.padding;
    const graphHeight = this.height - 2 * this.padding;

    const maxY = Math.max(...this.data.map(d => d.y));
    const maxX = this.data.length;

    this.ctx.strokeStyle = this.options.colors[0];
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();

    for (let i = 0; i < this.data.length; i++) {
      const x = this.padding + (i / maxX) * graphWidth;
      const y = this.height - this.padding - (this.data[i].y / maxY) * graphHeight;

      if (i === 0) {
        this.ctx.moveTo(x, y);
      } else {
        this.ctx.lineTo(x, y);
      }
    }

    this.ctx.stroke();

    // Draw points
    this.ctx.fillStyle = this.options.colors[0];
    for (let i = 0; i < this.data.length; i++) {
      const x = this.padding + (i / maxX) * graphWidth;
      const y = this.height - this.padding - (this.data[i].y / maxY) * graphHeight;
      this.ctx.beginPath();
      this.ctx.arc(x, y, 4, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  drawBarChart() {
    const graphWidth = this.width - 2 * this.padding;
    const graphHeight = this.height - 2 * this.padding;
    const maxY = Math.max(...this.data.map(d => d.y));
    const barWidth = graphWidth / this.data.length * 0.8;

    for (let i = 0; i < this.data.length; i++) {
      const x = this.padding + (i / this.data.length) * graphWidth + (graphWidth / this.data.length - barWidth) / 2;
      const barHeight = (this.data[i].y / maxY) * graphHeight;
      const y = this.height - this.padding - barHeight;

      this.ctx.fillStyle = this.options.colors[i % this.options.colors.length];
      this.ctx.fillRect(x, y, barWidth, barHeight);
    }
  }

  drawScatterChart() {
    const graphWidth = this.width - 2 * this.padding;
    const graphHeight = this.height - 2 * this.padding;
    const maxY = Math.max(...this.data.map(d => d.y));
    const maxX = Math.max(...this.data.map(d => d.x)) || this.data.length;

    this.ctx.fillStyle = this.options.colors[0];
    for (const point of this.data) {
      const x = this.padding + (point.x / maxX) * graphWidth;
      const y = this.height - this.padding - (point.y / maxY) * graphHeight;
      this.ctx.beginPath();
      this.ctx.arc(x, y, 6, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }

  drawTitle() {
    this.ctx.fillStyle = 'rgba(248, 250, 252, 1)';
    this.ctx.font = 'bold 16px sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(this.options.title, this.width / 2, 25);
  }
}

window.ChartEngine = ChartEngine;
(() => {
  "use strict";

  class ChartEngine {
    constructor(canvas, options = {}) {
      if (!canvas || typeof canvas.getContext !== "function") {
        throw new Error("ChartEngine: canvas is required.");
      }
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      if (!this.ctx) throw new Error("ChartEngine: unable to create 2D context.");

      this.type = options.type || "line";
      this.series = [];
      this.labels = [];
      this.padding = Number.isFinite(options.padding) ? options.padding : 34;
      this.width = 1;
      this.height = 1;
      this.dpr = 1;
      this.animationProgress = 1;
      this.rafId = 0;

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

    setType(type) {
      this.type = type === "bar" ? "bar" : "line";
      this.render();
    }

    setData({ labels = [], series = [] } = {}, animate = true) {
      this.labels = Array.isArray(labels) ? labels.map((item) => String(item)) : [];
      this.series = Array.isArray(series)
        ? series.map((item, index) => ({
            name: item.name || "Series " + (index + 1),
            color: item.color || this.pickColor(index),
            values: Array.isArray(item.values) ? item.values.map((v) => Number(v) || 0) : []
          }))
        : [];

      if (animate) {
        this.animateIn();
      } else {
        this.animationProgress = 1;
        this.render();
      }
    }

    pickColor(index) {
      const colors = ["#22d3ee", "#8b5cf6", "#34d399", "#f59e0b", "#fb7185", "#38bdf8"];
      return colors[index % colors.length];
    }

    animateIn(duration = 360) {
      const start = performance.now();
      const frame = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        this.animationProgress = 1 - Math.pow(1 - progress, 3);
        this.render();
        if (progress < 1) {
          this.rafId = window.requestAnimationFrame(frame);
        }
      };
      if (this.rafId) window.cancelAnimationFrame(this.rafId);
      this.rafId = window.requestAnimationFrame(frame);
    }

    getBounds() {
      const allValues = this.series.flatMap((item) => item.values);
      const max = allValues.length ? Math.max(...allValues) : 1;
      const min = allValues.length ? Math.min(...allValues) : 0;
      const floor = Math.min(0, min);
      const ceil = max === floor ? floor + 1 : max;
      return { min: floor, max: ceil };
    }

    xAt(index, count) {
      const drawWidth = this.width - this.padding * 2;
      if (count <= 1) return this.padding + drawWidth / 2;
      return this.padding + (index / (count - 1)) * drawWidth;
    }

    yAt(value, min, max) {
      const drawHeight = this.height - this.padding * 2;
      const t = (value - min) / (max - min);
      return this.height - this.padding - t * drawHeight;
    }

    drawAxes(min, max) {
      const left = this.padding;
      const right = this.width - this.padding;
      const top = this.padding;
      const bottom = this.height - this.padding;

      this.ctx.strokeStyle = "rgba(148, 163, 184, 0.55)";
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.moveTo(left, top);
      this.ctx.lineTo(left, bottom);
      this.ctx.lineTo(right, bottom);
      this.ctx.stroke();

      this.ctx.fillStyle = "rgba(148, 163, 184, 0.9)";
      this.ctx.font = "10px 'JetBrains Mono', monospace";
      this.ctx.textAlign = "right";
      this.ctx.textBaseline = "middle";

      const ticks = 4;
      for (let i = 0; i <= ticks; i += 1) {
        const value = min + ((max - min) * i) / ticks;
        const y = this.yAt(value, min, max);
        this.ctx.fillText(value.toFixed(0), left - 6, y);
        this.ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
        this.ctx.beginPath();
        this.ctx.moveTo(left, y);
        this.ctx.lineTo(right, y);
        this.ctx.stroke();
      }

      this.ctx.textAlign = "center";
      this.ctx.textBaseline = "top";
      const count = Math.max(1, this.labels.length);
      for (let i = 0; i < this.labels.length; i += 1) {
        const x = this.xAt(i, count);
        this.ctx.fillText(this.labels[i], x, bottom + 6);
      }
    }

    drawLineSeries(series, min, max) {
      const count = Math.max(1, series.values.length);

      this.ctx.strokeStyle = series.color;
      this.ctx.lineWidth = 2.2;
      this.ctx.beginPath();

      series.values.forEach((value, index) => {
        const x = this.xAt(index, count);
        const y = this.yAt(min + (value - min) * this.animationProgress, min, max);
        if (index === 0) this.ctx.moveTo(x, y);
        else this.ctx.lineTo(x, y);
      });
      this.ctx.stroke();

      series.values.forEach((value, index) => {
        const x = this.xAt(index, count);
        const y = this.yAt(min + (value - min) * this.animationProgress, min, max);
        this.ctx.beginPath();
        this.ctx.arc(x, y, 3.3, 0, Math.PI * 2);
        this.ctx.fillStyle = series.color;
        this.ctx.fill();
      });
    }

    drawBarSeries(series, min, max, seriesIndex, totalSeries) {
      const count = Math.max(1, series.values.length);
      const drawWidth = this.width - this.padding * 2;
      const groupWidth = drawWidth / count;
      const barWidth = Math.min(26, groupWidth / Math.max(1, totalSeries) - 6);

      series.values.forEach((value, index) => {
        const baseX = this.padding + index * groupWidth;
        const x = baseX + 5 + seriesIndex * (barWidth + 4);
        const y = this.yAt(min + (value - min) * this.animationProgress, min, max);
        const bottom = this.yAt(min, min, max);
        const h = bottom - y;

        this.ctx.fillStyle = series.color;
        this.ctx.fillRect(x, y, barWidth, h);
      });
    }

    drawLegend() {
      this.ctx.font = "10px 'JetBrains Mono', monospace";
      this.ctx.textBaseline = "middle";
      this.ctx.textAlign = "left";
      let x = this.padding;
      const y = 14;

      this.series.forEach((series) => {
        this.ctx.fillStyle = series.color;
        this.ctx.fillRect(x, y - 5, 10, 10);
        this.ctx.fillStyle = "rgba(203, 213, 225, 0.95)";
        this.ctx.fillText(series.name, x + 14, y);
        x += this.ctx.measureText(series.name).width + 34;
      });
    }

    render() {
      this.ctx.clearRect(0, 0, this.width, this.height);
      if (!this.series.length) return;
      const { min, max } = this.getBounds();

      this.drawAxes(min, max);
      this.drawLegend();

      if (this.type === "bar") {
        this.series.forEach((series, index) =>
          this.drawBarSeries(series, min, max, index, this.series.length)
        );
      } else {
        this.series.forEach((series) => this.drawLineSeries(series, min, max));
      }
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { ChartEngine };
  }

  if (typeof window !== "undefined") {
    window.ChartEngine = ChartEngine;
  }
})();
