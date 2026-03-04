(() => {
  "use strict";

  class BenchmarkRunner {
    constructor(options = {}) {
      this.results = [];
      this.isRunning = false;
      this.algorithms = new Map();
      this.defaultIterations = Number.isFinite(options.defaultIterations)
        ? Math.max(1, Math.floor(options.defaultIterations))
        : 10;
    }

    registerAlgorithm(name, handler, meta = {}) {
      if (typeof name !== "string" || !name.trim()) {
        throw new Error("Algorithm name must be a non-empty string.");
      }

      let entry = null;
      if (typeof handler === "function") {
        entry = { run: handler };
      } else if (handler && typeof handler.run === "function") {
        entry = { ...handler };
      }

      if (!entry) {
        throw new Error("Algorithm handler must be a function or an object with a run(input) method.");
      }

      entry.type = entry.type || meta.type || "generic";
      entry.displayName = entry.displayName || meta.displayName || name.toUpperCase();
      entry.inputFactory = entry.inputFactory || meta.inputFactory || null;

      this.algorithms.set(name, entry);
      return this;
    }

    hasAlgorithm(name) {
      return this.algorithms.has(name);
    }

    listAlgorithms() {
      return Array.from(this.algorithms.entries()).map(([id, entry]) => ({
        id,
        displayName: entry.displayName,
        type: entry.type
      }));
    }

    async runBenchmark(algorithmName, inputSize, iterations = this.defaultIterations) {
      if (this.isRunning) {
        throw new Error("A benchmark is already in progress.");
      }

      const entry = this.algorithms.get(algorithmName);
      if (!entry) {
        throw new Error(`Algorithm "${algorithmName}" is not registered.`);
      }

      const requestedSize = this.normalizeInputSize(inputSize);
      const normalizedSize = this.normalizeInputByType(requestedSize, entry.type);
      const safeIterations = Math.min(100, Math.max(1, Math.floor(Number(iterations) || this.defaultIterations)));

      const times = [];
      const memoryDeltas = [];
      this.isRunning = true;

      try {
        for (let i = 0; i < safeIterations; i += 1) {
          const input = this.generateInput(normalizedSize, entry.type, entry.inputFactory);

          const heapBefore = this.readHeapUsageMb();
          const startTime = performance.now();
          entry.run(input);
          const endTime = performance.now();
          const heapAfter = this.readHeapUsageMb();

          times.push(endTime - startTime);
          memoryDeltas.push(Math.max(0, heapAfter - heapBefore));

          // Yield between runs so UI remains responsive.
          await this.idleStep();
        }
      } finally {
        this.isRunning = false;
      }

      const metrics = this.summarize(times);
      const memoryMetrics = this.summarize(memoryDeltas);

      const result = {
        algorithm: algorithmName,
        displayName: entry.displayName,
        type: entry.type,
        requestedSize,
        normalizedSize,
        iterations: safeIterations,
        times,
        average: metrics.average,
        min: metrics.min,
        max: metrics.max,
        median: metrics.median,
        p95: metrics.p95,
        standardDeviation: metrics.standardDeviation,
        memoryAverageMb: memoryMetrics.average,
        memoryPeakMb: memoryMetrics.max,
        timestamp: Date.now()
      };

      this.results.push(result);
      return result;
    }

    async compareBenchmarks(algorithms, inputSize, iterations = this.defaultIterations) {
      if (!Array.isArray(algorithms) || !algorithms.length) return [];
      const output = [];

      for (const algorithmName of algorithms) {
        const result = await this.runBenchmark(algorithmName, inputSize, iterations);
        output.push(result);
      }

      return output;
    }

    getBestAlgorithm(results) {
      const list = Array.isArray(results) ? results : [];
      if (!list.length) return null;
      return list.reduce((best, current) => {
        if (!best) return current;
        return current.average < best.average ? current : best;
      }, null);
    }

    getResults() {
      return [...this.results];
    }

    clearResults() {
      this.results = [];
    }

    generateReport() {
      const totalRuns = this.results.length;
      const totalAverage = this.results.reduce((sum, result) => sum + result.average, 0);

      return {
        totalRuns,
        averageTime: totalRuns ? totalAverage / totalRuns : 0,
        bestRun: this.getBestAlgorithm(this.results),
        results: this.getResults(),
        timestamp: new Date().toISOString()
      };
    }

    exportResults(format = "json") {
      const report = this.generateReport();
      if (format === "json") {
        return JSON.stringify(report, null, 2);
      }

      if (format === "csv") {
        const headers = [
          "algorithm",
          "requestedSize",
          "normalizedSize",
          "iterations",
          "averageMs",
          "minMs",
          "maxMs",
          "medianMs",
          "p95Ms",
          "stdDevMs",
          "memoryAvgMb",
          "memoryPeakMb",
          "timestamp"
        ];

        const rows = this.results.map((item) => [
          item.algorithm,
          item.requestedSize,
          item.normalizedSize,
          item.iterations,
          item.average.toFixed(6),
          item.min.toFixed(6),
          item.max.toFixed(6),
          item.median.toFixed(6),
          item.p95.toFixed(6),
          item.standardDeviation.toFixed(6),
          item.memoryAverageMb.toFixed(4),
          item.memoryPeakMb.toFixed(4),
          new Date(item.timestamp).toISOString()
        ]);

        return [headers, ...rows].map((row) => row.join(",")).join("\n");
      }

      return report;
    }

    summarize(values) {
      if (!values.length) {
        return {
          average: 0,
          min: 0,
          max: 0,
          median: 0,
          p95: 0,
          standardDeviation: 0
        };
      }

      const sorted = [...values].sort((a, b) => a - b);
      const average = values.reduce((sum, value) => sum + value, 0) / values.length;
      const min = sorted[0];
      const max = sorted[sorted.length - 1];
      const middle = Math.floor(sorted.length / 2);
      const median = sorted.length % 2
        ? sorted[middle]
        : (sorted[middle - 1] + sorted[middle]) / 2;
      const p95 = sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.95) - 1)];
      const variance = values.reduce((sum, value) => sum + Math.pow(value - average, 2), 0) / values.length;
      const standardDeviation = Math.sqrt(variance);

      return { average, min, max, median, p95, standardDeviation };
    }

    normalizeInputSize(size) {
      const numeric = Math.floor(Number(size));
      if (!Number.isFinite(numeric)) return 1000;
      return Math.max(10, numeric);
    }

    normalizeInputByType(size, type) {
      if (type === "graph") return Math.min(size, 6000);
      if (type === "string") return Math.min(size, 250000);
      return Math.min(size, 50000);
    }

    readHeapUsageMb() {
      const perf = typeof performance !== "undefined" ? performance : null;
      if (perf && perf.memory && Number.isFinite(perf.memory.usedJSHeapSize)) {
        return perf.memory.usedJSHeapSize / (1024 * 1024);
      }
      return 0;
    }

    idleStep() {
      return new Promise((resolve) => {
        if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
          window.requestAnimationFrame(() => resolve());
        } else {
          setTimeout(resolve, 0);
        }
      });
    }

    generateInput(size, type, inputFactory) {
      if (typeof inputFactory === "function") {
        return inputFactory(size);
      }

      if (type === "graph") {
        return this.generateGraphInput(size);
      }

      if (type === "string") {
        return this.generateStringInput(size);
      }

      return Array.from({ length: size }, () => Math.floor(Math.random() * 100000));
    }

    generateGraphInput(size) {
      const nodeCount = Math.max(12, Math.floor(size));
      const adjacency = Array.from({ length: nodeCount }, () => []);
      const targetEdges = Math.max(nodeCount * 2, Math.floor(nodeCount * 2.8));

      for (let i = 0; i < targetEdges; i += 1) {
        const from = Math.floor(Math.random() * nodeCount);
        const to = Math.floor(Math.random() * nodeCount);
        if (from === to) continue;
        adjacency[from].push(to);
        adjacency[to].push(from);
      }

      return { adjacency, start: 0 };
    }

    generateStringInput(size) {
      const alphabet = "abcdefghijklmnopqrstuvwxyz";
      const textLength = Math.max(24, Math.floor(size));
      const patternLength = Math.max(4, Math.floor(textLength * 0.035));

      let text = "";
      for (let i = 0; i < textLength; i += 1) {
        text += alphabet[Math.floor(Math.random() * alphabet.length)];
      }

      const insertAt = Math.max(0, Math.floor(textLength * 0.55) - Math.floor(patternLength / 2));
      const pattern = text.slice(insertAt, insertAt + patternLength);
      return { text, pattern };
    }
  }

  class BenchmarkPageController {
    constructor(runner) {
      this.runner = runner;
      this.tabs = [];
      this.panels = [];
      this.chartRegistry = [];
      this.algorithmField = null;
      this.sizeField = null;
      this.runButton = null;
      this.resultNode = null;
      this.resizeTimer = null;
    }

    init() {
      this.tabs = Array.from(document.querySelectorAll(".benchmark-tabs [data-tab]"));
      this.panels = Array.from(document.querySelectorAll(".benchmark-panel"));
      this.algorithmField = document.querySelector("#benchAlgorithm");
      this.sizeField = document.querySelector("#benchSize");
      this.runButton = document.querySelector("#runBenchmark");
      this.resultNode = document.querySelector("#benchmarkResult");

      this.bindTabs();
      this.buildChartsFromTables();
      this.drawComparisonChart();
      this.bindCustomRunner();
      this.bindRedrawSignals();
      this.showMessage("Select an algorithm and input size, then run a custom benchmark.");
    }

    bindTabs() {
      if (!this.tabs.length || !this.panels.length) return;

      this.tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
          const name = tab.dataset.tab;
          this.setActiveTab(name);
        });
      });
    }

    setActiveTab(name) {
      const targetId = `${name}Bench`;

      this.tabs.forEach((tab) => {
        const active = tab.dataset.tab === name;
        tab.setAttribute("aria-selected", active ? "true" : "false");
        tab.classList.toggle("is-active", active);
      });

      this.panels.forEach((panel) => {
        panel.classList.toggle("active", panel.id === targetId);
      });
    }

    bindCustomRunner() {
      if (!this.runButton || !this.algorithmField || !this.sizeField) return;

      this.runButton.addEventListener("click", () => this.handleCustomRun());
      this.sizeField.addEventListener("keydown", (event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        this.handleCustomRun();
      });
    }

    async handleCustomRun() {
      const algorithm = this.algorithmField?.value || "";
      const requestedSize = Number(this.sizeField?.value || 1000);
      const iterations = requestedSize > 80000 ? 6 : requestedSize > 30000 ? 8 : 10;

      if (!this.runner.hasAlgorithm(algorithm)) {
        this.showError(`Algorithm "${algorithm}" is not available in the runner.`);
        return;
      }

      if (this.runButton) {
        this.runButton.disabled = true;
        this.runButton.textContent = "Running...";
      }
      this.showMessage("Benchmark is running. Please wait...");

      try {
        const result = await this.runner.runBenchmark(algorithm, requestedSize, iterations);
        this.renderRunResult(result);
      } catch (error) {
        this.showError(error && error.message ? error.message : "Unable to run benchmark.");
      } finally {
        if (this.runButton) {
          this.runButton.disabled = false;
          this.runButton.textContent = "Run Benchmark";
        }
      }
    }

    renderRunResult(result) {
      if (!this.resultNode) return;

      const safe = (value, digits = 4) => Number.isFinite(value) ? Number(value).toFixed(digits) : "0.0000";
      const sizeNote = result.requestedSize === result.normalizedSize
        ? `${result.normalizedSize.toLocaleString()} elements`
        : `${result.requestedSize.toLocaleString()} requested, normalized to ${result.normalizedSize.toLocaleString()} for ${result.type} benchmarking`;

      this.resultNode.classList.remove("error");
      this.resultNode.innerHTML =
        `<article class="benchmark-result-card">` +
          `<header class="benchmark-result-head">` +
            `<h3 class="benchmark-result-title">${result.displayName} completed</h3>` +
            `<span class="benchmark-result-pill">${result.iterations} iterations</span>` +
          `</header>` +
          `<div class="benchmark-result-grid">` +
            `<div class="benchmark-result-item"><strong>${safe(result.average)} ms</strong><span>Average</span></div>` +
            `<div class="benchmark-result-item"><strong>${safe(result.min)} ms</strong><span>Min</span></div>` +
            `<div class="benchmark-result-item"><strong>${safe(result.max)} ms</strong><span>Max</span></div>` +
            `<div class="benchmark-result-item"><strong>${safe(result.p95)} ms</strong><span>P95</span></div>` +
          `</div>` +
          `<p class="benchmark-result-foot">${sizeNote}</p>` +
        `</article>`;
    }

    showMessage(message) {
      if (!this.resultNode) return;
      this.resultNode.classList.remove("error");
      this.resultNode.innerHTML = `<p class="benchmark-result-message">${message}</p>`;
    }

    showError(message) {
      if (!this.resultNode) return;
      this.resultNode.classList.add("error");
      this.resultNode.innerHTML =
        `<article class="benchmark-result-card">` +
          `<header class="benchmark-result-head">` +
            `<h3 class="benchmark-result-title">Benchmark failed</h3>` +
            `<span class="benchmark-result-pill">Error</span>` +
          `</header>` +
          `<p class="benchmark-result-foot">${message}</p>` +
        `</article>`;
    }

    buildChartsFromTables() {
      const cards = Array.from(document.querySelectorAll(".benchmark-card"));
      cards.forEach((card) => {
        const canvas = card.querySelector("canvas");
        const table = card.querySelector("table");
        if (!canvas || !table) return;

        const parsed = this.parseTableData(table);
        if (!parsed) return;

        this.chartRegistry.push({
          kind: "line",
          canvas,
          labels: parsed.labels,
          values: parsed.values,
          title: card.querySelector("h3")?.textContent?.trim() || "Benchmark"
        });
      });

      this.redrawCharts();
    }

    drawComparisonChart() {
      const canvas = document.querySelector("#comparisonChart");
      if (!canvas) return;

      const labels = ["BFS", "DFS", "Dijkstra", "Floyd-W", "Boyer-M", "KMP", "Rabin-K", "Naive"];
      const values = [1.0, 1.1, 2.5, 5.0, 1.2, 1.4, 1.6, 3.8];

      this.chartRegistry.push({
        kind: "bar",
        canvas,
        labels,
        values,
        title: "Relative Time-Complexity Cost (Lower is Better)"
      });

      this.redrawCharts();
    }

    parseTableData(table) {
      const headers = Array.from(table.querySelectorAll("thead th")).map((th) => th.textContent.trim());
      const rows = Array.from(table.querySelectorAll("tbody tr"));
      if (!rows.length) return null;

      let yIndex = headers.findIndex((label) => /time/i.test(label));
      if (yIndex < 0) yIndex = 1;

      const labels = [];
      const values = [];
      rows.forEach((row) => {
        const cells = Array.from(row.querySelectorAll("td")).map((td) => td.textContent.trim());
        if (cells.length <= yIndex) return;

        const xLabel = cells[0];
        const rawValue = cells[yIndex].replace(/[^\d.]+/g, "");
        const numeric = Number(rawValue);
        if (!Number.isFinite(numeric)) return;

        labels.push(xLabel);
        values.push(numeric);
      });

      return labels.length ? { labels, values } : null;
    }

    bindRedrawSignals() {
      const redraw = () => {
        clearTimeout(this.resizeTimer);
        this.resizeTimer = setTimeout(() => this.redrawCharts(), 120);
      };

      window.addEventListener("resize", redraw);
      window.addEventListener("pp:themechange", redraw);
    }

    redrawCharts() {
      this.chartRegistry.forEach((chart) => {
        if (chart.kind === "line") {
          this.drawLineChart(chart.canvas, chart.labels, chart.values, chart.title);
        } else if (chart.kind === "bar") {
          this.drawBarChart(chart.canvas, chart.labels, chart.values, chart.title);
        }
      });
    }

    drawLineChart(canvas, labels, values, title) {
      const context = this.prepareCanvas(canvas);
      if (!context || !values.length) return;

      const palette = this.getPalette();
      const width = canvas.clientWidth || 400;
      const height = canvas.clientHeight || 190;
      const padding = { top: 28, right: 20, bottom: 34, left: 48 };
      const chartWidth = width - padding.left - padding.right;
      const chartHeight = height - padding.top - padding.bottom;

      context.clearRect(0, 0, width, height);

      const background = context.createLinearGradient(0, 0, 0, height);
      background.addColorStop(0, palette.panelTop);
      background.addColorStop(1, palette.panelBottom);
      context.fillStyle = background;
      context.fillRect(0, 0, width, height);

      const min = Math.min(...values);
      const max = Math.max(...values);
      const spread = Math.max(0.0001, max - min);
      const minBound = Math.max(0, min - spread * 0.16);
      const maxBound = max + spread * 0.16;

      context.strokeStyle = palette.grid;
      context.lineWidth = 1;

      for (let i = 0; i <= 4; i += 1) {
        const y = padding.top + (chartHeight / 4) * i;
        context.beginPath();
        context.moveTo(padding.left, y);
        context.lineTo(width - padding.right, y);
        context.stroke();

        const value = maxBound - ((maxBound - minBound) * i) / 4;
        context.fillStyle = palette.axisLabel;
        context.font = "11px var(--font-body), Segoe UI, sans-serif";
        context.textAlign = "right";
        context.textBaseline = "middle";
        context.fillText(value.toFixed(2), padding.left - 8, y);
      }

      const points = values.map((value, index) => {
        const x = padding.left + (chartWidth * index) / Math.max(1, values.length - 1);
        const normalized = (value - minBound) / (maxBound - minBound);
        const y = padding.top + chartHeight - normalized * chartHeight;
        return { x, y, value };
      });

      const area = context.createLinearGradient(0, padding.top, 0, padding.top + chartHeight);
      area.addColorStop(0, palette.areaStart);
      area.addColorStop(1, palette.areaEnd);

      context.beginPath();
      points.forEach((point, index) => {
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      });
      context.lineTo(points[points.length - 1].x, padding.top + chartHeight);
      context.lineTo(points[0].x, padding.top + chartHeight);
      context.closePath();
      context.fillStyle = area;
      context.fill();

      context.beginPath();
      points.forEach((point, index) => {
        if (index === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      });
      context.strokeStyle = palette.line;
      context.lineWidth = 2.2;
      context.stroke();

      points.forEach((point) => {
        context.beginPath();
        context.arc(point.x, point.y, 3.5, 0, Math.PI * 2);
        context.fillStyle = palette.point;
        context.fill();
      });

      const labelIndexes = this.pickLabelIndexes(labels.length);
      context.font = "11px var(--font-body), Segoe UI, sans-serif";
      context.fillStyle = palette.axisLabel;
      context.textAlign = "center";
      context.textBaseline = "top";
      labelIndexes.forEach((index) => {
        const point = points[index];
        const label = labels[index];
        if (!point || !label) return;
        context.fillText(label, point.x, padding.top + chartHeight + 8);
      });

      context.textAlign = "left";
      context.textBaseline = "top";
      context.fillStyle = palette.title;
      context.font = "12px var(--font-display), Segoe UI, sans-serif";
      context.fillText(title, 12, 8);
    }

    drawBarChart(canvas, labels, values, title) {
      const context = this.prepareCanvas(canvas);
      if (!context || !values.length) return;

      const palette = this.getPalette();
      const width = canvas.clientWidth || 400;
      const height = canvas.clientHeight || 190;
      const padding = { top: 30, right: 14, bottom: 42, left: 46 };
      const chartWidth = width - padding.left - padding.right;
      const chartHeight = height - padding.top - padding.bottom;

      context.clearRect(0, 0, width, height);

      const max = Math.max(...values) * 1.1;
      const barWidth = chartWidth / values.length;

      context.strokeStyle = palette.grid;
      context.lineWidth = 1;
      for (let i = 0; i <= 4; i += 1) {
        const y = padding.top + (chartHeight / 4) * i;
        context.beginPath();
        context.moveTo(padding.left, y);
        context.lineTo(width - padding.right, y);
        context.stroke();
      }

      values.forEach((value, index) => {
        const x = padding.left + index * barWidth + 4;
        const h = (value / max) * chartHeight;
        const y = padding.top + chartHeight - h;
        const w = Math.max(6, barWidth - 8);

        const gradient = context.createLinearGradient(0, y, 0, y + h);
        gradient.addColorStop(0, palette.barStart);
        gradient.addColorStop(1, palette.barEnd);
        context.fillStyle = gradient;
        context.fillRect(x, y, w, h);

        context.fillStyle = palette.axisLabel;
        context.font = "10px var(--font-body), Segoe UI, sans-serif";
        context.textAlign = "center";
        context.textBaseline = "top";
        context.fillText(labels[index], x + w / 2, padding.top + chartHeight + 8);
      });

      context.fillStyle = palette.title;
      context.font = "12px var(--font-display), Segoe UI, sans-serif";
      context.textAlign = "left";
      context.textBaseline = "top";
      context.fillText(title, 12, 8);
    }

    pickLabelIndexes(total) {
      if (total <= 4) return Array.from({ length: total }, (_, index) => index);
      const middle = Math.floor(total / 2);
      return Array.from(new Set([0, middle, total - 1]));
    }

    prepareCanvas(canvas) {
      if (!canvas) return null;
      const context = canvas.getContext("2d");
      if (!context) return null;

      const ratio = Math.max(1, window.devicePixelRatio || 1);
      const width = canvas.clientWidth || canvas.width || 400;
      const height = canvas.clientHeight || canvas.height || 190;

      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      return context;
    }

    getPalette() {
      const styles = getComputedStyle(document.documentElement);
      const read = (name, fallback) => {
        const value = styles.getPropertyValue(name).trim();
        return value || fallback;
      };

      return {
        panelTop: "rgba(255, 255, 255, 0.01)",
        panelBottom: "rgba(255, 255, 255, 0)",
        grid: "rgba(148, 163, 184, 0.2)",
        axisLabel: read("--text-muted", "#94a3b8"),
        title: read("--text-primary", "#f8fafc"),
        line: read("--cyan-400", "#22d3ee"),
        point: read("--cyan-500", "#00f5ff"),
        areaStart: "rgba(34, 211, 238, 0.28)",
        areaEnd: "rgba(34, 211, 238, 0.03)",
        barStart: read("--cyan-400", "#22d3ee"),
        barEnd: read("--violet-500", "#8b5cf6")
      };
    }
  }

  function bfsTraversal(input) {
    const adjacency = input.adjacency;
    const start = input.start || 0;
    const visited = new Uint8Array(adjacency.length);
    const queue = [start];
    visited[start] = 1;
    let cursor = 0;
    let checksum = 0;

    while (cursor < queue.length) {
      const node = queue[cursor++];
      checksum ^= node;
      const neighbors = adjacency[node];

      for (let i = 0; i < neighbors.length; i += 1) {
        const next = neighbors[i];
        if (visited[next]) continue;
        visited[next] = 1;
        queue.push(next);
      }
    }

    return checksum;
  }

  function dfsTraversal(input) {
    const adjacency = input.adjacency;
    const start = input.start || 0;
    const visited = new Uint8Array(adjacency.length);
    const stack = [start];
    let checksum = 0;

    while (stack.length) {
      const node = stack.pop();
      if (visited[node]) continue;
      visited[node] = 1;
      checksum ^= node;

      const neighbors = adjacency[node];
      for (let i = neighbors.length - 1; i >= 0; i -= 1) {
        const next = neighbors[i];
        if (!visited[next]) {
          stack.push(next);
        }
      }
    }

    return checksum;
  }

  function boyerMooreSearch(input) {
    const text = input.text;
    const pattern = input.pattern;
    if (!pattern || pattern.length > text.length) return -1;

    const badChar = new Map();
    for (let i = 0; i < pattern.length; i += 1) {
      badChar.set(pattern[i], i);
    }

    let shift = 0;
    while (shift <= text.length - pattern.length) {
      let j = pattern.length - 1;

      while (j >= 0 && pattern[j] === text[shift + j]) {
        j -= 1;
      }

      if (j < 0) {
        return shift;
      }

      const char = text[shift + j];
      const nextShift = Math.max(1, j - (badChar.has(char) ? badChar.get(char) : -1));
      shift += nextShift;
    }

    return -1;
  }

  function kmpSearch(input) {
    const text = input.text;
    const pattern = input.pattern;
    if (!pattern || pattern.length > text.length) return -1;

    const lps = new Array(pattern.length).fill(0);
    for (let i = 1, length = 0; i < pattern.length;) {
      if (pattern[i] === pattern[length]) {
        length += 1;
        lps[i] = length;
        i += 1;
      } else if (length) {
        length = lps[length - 1];
      } else {
        lps[i] = 0;
        i += 1;
      }
    }

    for (let i = 0, j = 0; i < text.length;) {
      if (text[i] === pattern[j]) {
        i += 1;
        j += 1;
        if (j === pattern.length) {
          return i - j;
        }
      } else if (j) {
        j = lps[j - 1];
      } else {
        i += 1;
      }
    }

    return -1;
  }

  const benchmarkRunner = new BenchmarkRunner();
  benchmarkRunner
    .registerAlgorithm("bfs", bfsTraversal, { type: "graph", displayName: "Breadth-First Search" })
    .registerAlgorithm("dfs", dfsTraversal, { type: "graph", displayName: "Depth-First Search" })
    .registerAlgorithm("boyer-moore", boyerMooreSearch, { type: "string", displayName: "Boyer-Moore" })
    .registerAlgorithm("kmp", kmpSearch, { type: "string", displayName: "Knuth-Morris-Pratt" });

  const boot = () => {
    const controller = new BenchmarkPageController(benchmarkRunner);
    controller.init();
    window.ppBenchmarkPage = controller;
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      BenchmarkRunner,
      BenchmarkPageController,
      benchmarkRunner
    };
  }

  if (typeof window !== "undefined") {
    window.BenchmarkRunnerClass = BenchmarkRunner;
    window.BenchmarkPageController = BenchmarkPageController;
    window.BenchmarkRunner = benchmarkRunner;
  }
})();
