(() => {
  "use strict";

  const qs = (selector, scope = document) => scope.querySelector(selector);

  const nodes = {
    nSlider: qs("#nSlider"),
    nValue: qs("#nValue"),
    selectedValuesSummary: qs("#selectedValuesSummary"),
    growthChart: qs("#growthChart"),
    growthTooltip: qs("#growthTooltip"),
    complexityDescriptionGrid: qs("#complexityDescriptionGrid"),
    algorithmCards: qs("#algorithmCards"),
    masterForm: qs("#masterForm"),
    masterOutput: qs("#masterOutput"),
    tradeoffPlot: qs("#tradeoffPlot"),
    scatterTooltip: qs("#scatterTooltip"),
    recurrenceGrid: qs("#recurrenceGrid")
  };

  const LOG10_2 = Math.log10(2);
  const log2 = (value) => Math.log(value) / Math.log(2);

  const complexityCurves = [
    {
      key: "constant",
      label: "O(1)",
      colorVar: "--green-500",
      description: "Constant time, independent of input size.",
      logValue: () => 0
    },
    {
      key: "logn",
      label: "O(log n)",
      colorVar: "--cyan-400",
      description: "Logarithmic growth, efficient for divide-and-conquer shrinkage.",
      logValue: (n) => Math.log10(Math.max(1, log2(n + 1)))
    },
    {
      key: "linear",
      label: "O(n)",
      colorVar: "--cyan-500",
      description: "Linear scan. Work scales directly with input.",
      logValue: (n) => Math.log10(Math.max(1, n))
    },
    {
      key: "nlogn",
      label: "O(n log n)",
      colorVar: "--violet-500",
      description: "Balanced split/merge behavior. Common for optimal sorting.",
      logValue: (n) => Math.log10(Math.max(1, n * log2(n + 1)))
    },
    {
      key: "quadratic",
      label: "O(n²)",
      colorVar: "--amber-500",
      description: "Nested loops over input. Quickly becomes expensive.",
      logValue: (n) => Math.log10(Math.max(1, n * n))
    },
    {
      key: "cubic",
      label: "O(n³)",
      colorVar: "--red-500",
      description: "Triple nesting, often used in all-pairs style problems.",
      logValue: (n) => Math.log10(Math.max(1, n * n * n))
    },
    {
      key: "exponential",
      label: "O(2ⁿ)",
      colorVar: "--red-500",
      description: "Combinatorial explosion; infeasible for moderate n.",
      logValue: (n) => Math.max(0, n * LOG10_2)
    }
  ];

  const algorithmComplexityData = [
    { name: "BFS", family: "Graph", best: "O(V + E)", average: "O(V + E)", worst: "O(V + E)", space: "O(V)" },
    { name: "DFS", family: "Graph", best: "O(V + E)", average: "O(V + E)", worst: "O(V + E)", space: "O(V)" },
    { name: "Dijkstra", family: "Graph", best: "O((V + E) log V)", average: "O((V + E) log V)", worst: "O((V + E) log V)", space: "O(V + E)" },
    { name: "Bellman-Ford", family: "Graph", best: "O(VE)", average: "O(VE)", worst: "O(VE)", space: "O(V)" },
    { name: "Floyd-Warshall", family: "Graph", best: "O(V³)", average: "O(V³)", worst: "O(V³)", space: "O(V²)" },
    { name: "Kruskal", family: "Graph", best: "O(E log E)", average: "O(E log E)", worst: "O(E log E)", space: "O(V + E)" },
    { name: "KMP", family: "String", best: "O(n + m)", average: "O(n + m)", worst: "O(n + m)", space: "O(m)" },
    { name: "Rabin-Karp", family: "String", best: "O(n + m)", average: "O(n + m)", worst: "O(nm)", space: "O(1)" },
    { name: "Aho-Corasick", family: "String", best: "O(n + z)", average: "O(n + z)", worst: "O(n + z)", space: "O(sum pattern lengths)" },
    { name: "Boyer-Moore", family: "String", best: "Sub-linear", average: "O(n/m)", worst: "O(nm)", space: "O(alphabet)" },
    { name: "Z-Algorithm", family: "String", best: "O(n)", average: "O(n)", worst: "O(n)", space: "O(n)" },
    { name: "Naive Match", family: "String", best: "O(n)", average: "O(nm)", worst: "O(nm)", space: "O(1)" }
  ];

  const tradeoffPoints = [
    { name: "BFS", family: "Graph", timeRank: 2, spaceRank: 3 },
    { name: "DFS", family: "Graph", timeRank: 2, spaceRank: 2 },
    { name: "Dijkstra", family: "Graph", timeRank: 3, spaceRank: 4 },
    { name: "Bellman-Ford", family: "Graph", timeRank: 5, spaceRank: 3 },
    { name: "Floyd-Warshall", family: "Graph", timeRank: 6, spaceRank: 5 },
    { name: "KMP", family: "String", timeRank: 2, spaceRank: 2 },
    { name: "Rabin-Karp", family: "String", timeRank: 3, spaceRank: 1 },
    { name: "Aho-Corasick", family: "String", timeRank: 2, spaceRank: 4 },
    { name: "Boyer-Moore", family: "String", timeRank: 4, spaceRank: 2 },
    { name: "Naive", family: "String", timeRank: 5, spaceRank: 1 }
  ];

  const recurrenceSamples = [
    {
      title: "Merge Sort",
      recurrence: "T(n) = 2T(n/2) + n",
      insight: "Each level costs n; depth is log n, so total is n log n.",
      tree: "Level 0: n\nLevel 1: n\nLevel 2: n\n...\nLevel log n: n"
    },
    {
      title: "Binary Search",
      recurrence: "T(n) = T(n/2) + 1",
      insight: "Single branch each level, cost accumulates logarithmically.",
      tree: "n -> n/2 -> n/4 -> ... -> 1"
    },
    {
      title: "Strassen",
      recurrence: "T(n) = 7T(n/2) + n²",
      insight: "Sub-cubic matrix multiplication, dominated by n^(log2 7).",
      tree: "7^0 nodes\n7^1 nodes\n7^2 nodes\n... depth log n"
    },
    {
      title: "Karatsuba",
      recurrence: "T(n) = 3T(n/2) + n",
      insight: "Sub-quadratic multiplication via algebraic decomposition.",
      tree: "3^0 * n\n3^1 * n/2\n3^2 * n/4\n..."
    }
  ];

  let chartHoverState = null;
  let chartRedrawFrame = null;

  function cssVar(name, fallback) {
    const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return value || fallback;
  }

  function formatApproxFromLog10(logValue) {
    if (!Number.isFinite(logValue)) return "∞";
    if (logValue <= 6) {
      return Math.pow(10, logValue).toFixed(logValue < 1 ? 3 : 2);
    }
    return `~1e${logValue.toFixed(1)}`;
  }

  function getCurveLogAtN(curve, n) {
    return Math.max(0, curve.logValue(Math.max(1, n)));
  }

  function setupCanvas(canvas) {
    if (!canvas) return null;
    const context = canvas.getContext("2d");
    if (!context) return null;

    const ratio = Math.max(1, window.devicePixelRatio || 1);
    const width = canvas.clientWidth || canvas.width || 1000;
    const height = canvas.clientHeight || canvas.height || 440;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { context, width, height };
  }

  function drawGrowthChart() {
    if (!nodes.growthChart) return;

    const setup = setupCanvas(nodes.growthChart);
    if (!setup) return;
    const { context, width, height } = setup;
    const nMax = Number(nodes.nSlider?.value || 256);
    const padding = { top: 34, right: 22, bottom: 44, left: 54 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const maxLog = Math.max(...complexityCurves.map((curve) => getCurveLogAtN(curve, nMax)));
    const sampleStep = Math.max(1, Math.floor(nMax / 140));

    context.clearRect(0, 0, width, height);
    context.fillStyle = "rgba(255, 255, 255, 0.02)";
    context.fillRect(0, 0, width, height);

    context.strokeStyle = cssVar("--border-subtle", "rgba(148, 163, 184, 0.2)");
    context.lineWidth = 1;
    for (let i = 0; i <= 5; i += 1) {
      const y = padding.top + (chartHeight / 5) * i;
      context.beginPath();
      context.moveTo(padding.left, y);
      context.lineTo(width - padding.right, y);
      context.stroke();
    }

    context.font = "11px var(--font-body), Segoe UI, sans-serif";
    context.fillStyle = cssVar("--text-muted", "#94a3b8");
    context.textAlign = "right";
    context.textBaseline = "middle";
    for (let i = 0; i <= 5; i += 1) {
      const y = padding.top + (chartHeight / 5) * i;
      const ratio = 1 - i / 5;
      const labelLog = ratio * maxLog;
      context.fillText(formatApproxFromLog10(labelLog), padding.left - 8, y);
    }

    context.textAlign = "left";
    context.textBaseline = "top";
    context.fillStyle = cssVar("--text-primary", "#f8fafc");
    context.font = "12px var(--font-display), Segoe UI, sans-serif";
    context.fillText("Growth Curves (log-scaled y-axis)", 12, 10);

    const activeN = Math.max(1, Math.min(nMax, chartHoverState?.n || nMax));
    const activeX = padding.left + ((activeN - 1) / Math.max(1, nMax - 1)) * chartWidth;
    let hoverPayload = null;

    complexityCurves.forEach((curve) => {
      const color = cssVar(curve.colorVar, "#22d3ee");
      context.beginPath();

      for (let n = 1; n <= nMax; n += sampleStep) {
        const x = padding.left + ((n - 1) / Math.max(1, nMax - 1)) * chartWidth;
        const logV = getCurveLogAtN(curve, n);
        const y = padding.top + chartHeight - (logV / Math.max(1, maxLog)) * chartHeight;
        if (n === 1) context.moveTo(x, y);
        else context.lineTo(x, y);
      }

      context.strokeStyle = color;
      context.lineWidth = 2;
      context.stroke();

      const activeLog = getCurveLogAtN(curve, activeN);
      const activeY = padding.top + chartHeight - (activeLog / Math.max(1, maxLog)) * chartHeight;
      context.beginPath();
      context.arc(activeX, activeY, 3.2, 0, Math.PI * 2);
      context.fillStyle = color;
      context.fill();

      if (chartHoverState && Number.isFinite(chartHoverState.x) && Number.isFinite(chartHoverState.y)) {
        const dy = Math.abs(activeY - chartHoverState.y);
        if (!hoverPayload || dy < hoverPayload.distance) {
          hoverPayload = {
            curve,
            n: activeN,
            logV: activeLog,
            x: activeX,
            y: activeY,
            distance: dy
          };
        }
      }
    });

    context.beginPath();
    context.moveTo(activeX, padding.top);
    context.lineTo(activeX, padding.top + chartHeight);
    context.strokeStyle = "rgba(148, 163, 184, 0.35)";
    context.setLineDash([4, 4]);
    context.stroke();
    context.setLineDash([]);

    if (chartHoverState && hoverPayload) {
      showGrowthTooltip(hoverPayload);
    } else {
      hideGrowthTooltip();
    }
  }

  function showGrowthTooltip(payload) {
    if (!nodes.growthTooltip || !nodes.growthChart) return;
    const rect = nodes.growthChart.getBoundingClientRect();
    const localX = payload.x;
    const localY = payload.y;

    nodes.growthTooltip.hidden = false;
    nodes.growthTooltip.innerHTML =
      `<strong>${payload.curve.label}</strong><br/>` +
      `n = ${payload.n}<br/>` +
      `Value: ${formatApproxFromLog10(payload.logV)}`;

    const tipWidth = 150;
    const left = Math.max(8, Math.min(rect.width - tipWidth - 8, localX + 12));
    const top = Math.max(8, Math.min(rect.height - 72, localY - 12));
    nodes.growthTooltip.style.left = `${left}px`;
    nodes.growthTooltip.style.top = `${top}px`;
  }

  function hideGrowthTooltip() {
    if (nodes.growthTooltip) nodes.growthTooltip.hidden = true;
  }

  function updateSliderReadout() {
    if (!nodes.nSlider || !nodes.nValue || !nodes.selectedValuesSummary) return;
    const n = Number(nodes.nSlider.value || 256);
    nodes.nValue.textContent = String(n);

    const summary = complexityCurves
      .slice(0, 4)
      .map((curve) => `${curve.label}: ${formatApproxFromLog10(getCurveLogAtN(curve, n))}`)
      .join("  |  ");
    nodes.selectedValuesSummary.textContent = summary;
  }

  function initBigOChart() {
    if (!nodes.growthChart || !nodes.nSlider) return;

    updateSliderReadout();
    drawGrowthChart();

    nodes.nSlider.addEventListener("input", () => {
      updateSliderReadout();
      drawGrowthChart();
    });

    nodes.growthChart.addEventListener("mousemove", (event) => {
      const rect = nodes.growthChart.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const nMax = Number(nodes.nSlider.value || 256);
      const paddingLeft = 54;
      const paddingRight = 22;
      const width = rect.width - paddingLeft - paddingRight;
      const ratio = Math.max(0, Math.min(1, (x - paddingLeft) / Math.max(1, width)));
      const n = Math.round(1 + ratio * (nMax - 1));
      chartHoverState = { x, y, n };
      drawGrowthChart();
    });

    nodes.growthChart.addEventListener("mouseleave", () => {
      chartHoverState = null;
      hideGrowthTooltip();
      drawGrowthChart();
    });
  }

  function renderCurveDescriptions() {
    if (!nodes.complexityDescriptionGrid) return;
    nodes.complexityDescriptionGrid.innerHTML = complexityCurves
      .map(
        (curve) =>
          `<article class="complexity-description-card">` +
            `<h3 style="color:${cssVar(curve.colorVar, "#22d3ee")}">${curve.label}</h3>` +
            `<p>${curve.description}</p>` +
          `</article>`
      )
      .join("");
  }

  function renderAlgorithmCards() {
    if (!nodes.algorithmCards) return;
    nodes.algorithmCards.innerHTML = algorithmComplexityData
      .map(
        (algorithm) =>
          `<article class="complexity-algo-card glass-card">` +
            `<span class="algo-chip">${algorithm.family}</span>` +
            `<h3>${algorithm.name}</h3>` +
            `<div class="algo-stats">` +
              `<p><strong>Best:</strong> ${algorithm.best}</p>` +
              `<p><strong>Average:</strong> ${algorithm.average}</p>` +
              `<p><strong>Worst:</strong> ${algorithm.worst}</p>` +
              `<p><strong>Space:</strong> ${algorithm.space}</p>` +
            `</div>` +
          `</article>`
      )
      .join("");
  }

  function describeExponent(value) {
    const rounded = Number(value.toFixed(4));
    if (Math.abs(rounded - Math.round(rounded)) < 0.0001) {
      return String(Math.round(rounded));
    }
    return rounded.toString();
  }

  function solveMasterTheorem(a, b, fnKind) {
    const fnConfig = {
      "1": { k: 0, logPower: 0, label: "Theta(1)" },
      logn: { k: 0, logPower: 1, label: "Theta(log n)" },
      n: { k: 1, logPower: 0, label: "Theta(n)" },
      nlogn: { k: 1, logPower: 1, label: "Theta(n log n)" },
      n2: { k: 2, logPower: 0, label: "Theta(n^2)" },
      n3: { k: 3, logPower: 0, label: "Theta(n^3)" }
    };

    const conf = fnConfig[fnKind] || fnConfig.n;
    const critical = Math.log(a) / Math.log(b);
    const epsilon = 0.00001;
    const k = conf.k;

    if (k < critical - epsilon) {
      return {
        caseLabel: "Case 1",
        explanation: `f(n) = ${conf.label} grows slower than n^(log_b a). Recursion dominates.`,
        result: `Theta(n^${describeExponent(critical)})`
      };
    }

    if (Math.abs(k - critical) <= epsilon) {
      const exponent = conf.logPower > 0 ? conf.logPower + 1 : 1;
      return {
        caseLabel: "Case 2",
        explanation: `f(n) = ${conf.label} matches n^(log_b a). Add a logarithmic factor.`,
        result:
          exponent === 1
            ? `Theta(n^${describeExponent(critical)} log n)`
            : `Theta(n^${describeExponent(critical)} (log n)^${exponent})`
      };
    }

    return {
      caseLabel: "Case 3",
      explanation: `f(n) = ${conf.label} grows faster than n^(log_b a). Leaf work dominates.`,
      result: conf.label
    };
  }

  function initMasterForm() {
    if (!nodes.masterForm || !nodes.masterOutput) return;

    const render = (a, b, f) => {
      if (!Number.isFinite(a) || !Number.isFinite(b) || a < 1 || b <= 1) {
        nodes.masterOutput.textContent = "Invalid parameters: require a >= 1 and b > 1.";
        return;
      }

      const solved = solveMasterTheorem(a, b, f);
      const critical = describeExponent(Math.log(a) / Math.log(b));
      nodes.masterOutput.innerHTML =
        `<strong>${solved.caseLabel}</strong><br/>` +
        `log_b(a) = ${critical}<br/>` +
        `${solved.explanation}<br/>` +
        `<strong>Result:</strong> ${solved.result}`;
    };

    nodes.masterForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(nodes.masterForm);
      const a = Number(formData.get("a"));
      const b = Number(formData.get("b"));
      const f = String(formData.get("f") || "n");
      render(a, b, f);
    });

    render(2, 2, "n");
  }

  function svgElement(name, attrs = {}) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
    return node;
  }

  function showScatterTooltip(text, x, y) {
    if (!nodes.scatterTooltip || !nodes.tradeoffPlot) return;
    const box = nodes.tradeoffPlot.getBoundingClientRect();
    nodes.scatterTooltip.hidden = false;
    nodes.scatterTooltip.textContent = text;
    nodes.scatterTooltip.style.left = `${Math.min(box.width - 190, Math.max(8, x + 12))}px`;
    nodes.scatterTooltip.style.top = `${Math.max(8, y - 12)}px`;
  }

  function hideScatterTooltip() {
    if (nodes.scatterTooltip) nodes.scatterTooltip.hidden = true;
  }

  function renderTradeoffPlot() {
    if (!nodes.tradeoffPlot) return;
    const svg = nodes.tradeoffPlot;
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const width = 980;
    const height = 560;
    const pad = { left: 72, right: 38, top: 36, bottom: 62 };
    const plotWidth = width - pad.left - pad.right;
    const plotHeight = height - pad.top - pad.bottom;

    const axisColor = cssVar("--text-muted", "#94a3b8");
    const gridColor = cssVar("--border-subtle", "rgba(148, 163, 184, 0.18)");
    const graphColor = cssVar("--cyan-400", "#22d3ee");
    const stringColor = cssVar("--violet-500", "#8b5cf6");

    for (let i = 1; i <= 6; i += 1) {
      const x = pad.left + (plotWidth * (i - 1)) / 5;
      const y = pad.top + (plotHeight * (i - 1)) / 5;

      svg.appendChild(
        svgElement("line", {
          x1: x,
          y1: pad.top,
          x2: x,
          y2: pad.top + plotHeight,
          stroke: gridColor,
          "stroke-width": 1
        })
      );
      svg.appendChild(
        svgElement("line", {
          x1: pad.left,
          y1: y,
          x2: pad.left + plotWidth,
          y2: y,
          stroke: gridColor,
          "stroke-width": 1
        })
      );

      const xTick = svgElement("text", {
        x,
        y: pad.top + plotHeight + 24,
        fill: axisColor,
        "font-size": 12,
        "text-anchor": "middle"
      });
      xTick.textContent = String(i);
      svg.appendChild(xTick);

      const yTick = svgElement("text", {
        x: pad.left - 14,
        y: pad.top + plotHeight - (plotHeight * (i - 1)) / 5 + 4,
        fill: axisColor,
        "font-size": 12,
        "text-anchor": "end"
      });
      yTick.textContent = String(i);
      svg.appendChild(yTick);
    }

    svg.appendChild(
      svgElement("line", {
        x1: pad.left,
        y1: pad.top + plotHeight,
        x2: pad.left + plotWidth,
        y2: pad.top + plotHeight,
        stroke: axisColor,
        "stroke-width": 1.5
      })
    );
    svg.appendChild(
      svgElement("line", {
        x1: pad.left,
        y1: pad.top,
        x2: pad.left,
        y2: pad.top + plotHeight,
        stroke: axisColor,
        "stroke-width": 1.5
      })
    );

    const xLabel = svgElement("text", {
      x: pad.left + plotWidth / 2,
      y: height - 14,
      fill: axisColor,
      "font-size": 13,
      "text-anchor": "middle"
    });
    xLabel.textContent = "Time Complexity Rank (1 = faster)";
    svg.appendChild(xLabel);

    const yLabel = svgElement("text", {
      x: 16,
      y: pad.top + plotHeight / 2,
      fill: axisColor,
      "font-size": 13,
      transform: `rotate(-90 16 ${pad.top + plotHeight / 2})`,
      "text-anchor": "middle"
    });
    yLabel.textContent = "Space Complexity Rank (1 = leaner)";
    svg.appendChild(yLabel);

    tradeoffPoints.forEach((point) => {
      const cx = pad.left + ((point.timeRank - 1) / 5) * plotWidth;
      const cy = pad.top + plotHeight - ((point.spaceRank - 1) / 5) * plotHeight;
      const color = point.family === "Graph" ? graphColor : stringColor;

      const circle = svgElement("circle", {
        cx,
        cy,
        r: 7,
        fill: color,
        stroke: "#dff8ff",
        "stroke-width": 1.2,
        cursor: "pointer"
      });

      const label = svgElement("text", {
        x: cx + 10,
        y: cy - 10,
        fill: axisColor,
        "font-size": 11
      });
      label.textContent = point.name;

      circle.addEventListener("mouseenter", () => {
        showScatterTooltip(
          `${point.name} (${point.family}) | time: ${point.timeRank}, space: ${point.spaceRank}`,
          cx,
          cy
        );
      });
      circle.addEventListener("mouseleave", hideScatterTooltip);

      svg.appendChild(circle);
      svg.appendChild(label);
    });
  }

  function renderRecurrenceCards() {
    if (!nodes.recurrenceGrid) return;
    nodes.recurrenceGrid.innerHTML = recurrenceSamples
      .map(
        (item) =>
          `<article class="recurrence-card">` +
            `<h3>${item.title}</h3>` +
            `<p class="recurrence-eq">${item.recurrence}</p>` +
            `<p>${item.insight}</p>` +
            `<div class="recurrence-tree">${item.tree}</div>` +
          `</article>`
      )
      .join("");
  }

  function initResizeHandling() {
    const redraw = () => {
      if (chartRedrawFrame) cancelAnimationFrame(chartRedrawFrame);
      chartRedrawFrame = requestAnimationFrame(() => {
        drawGrowthChart();
        renderTradeoffPlot();
      });
    };

    window.addEventListener("resize", redraw);
    window.addEventListener("pp:themechange", redraw);
  }

  function init() {
    if (!document.body.classList.contains("complexity-page")) return;
    initBigOChart();
    renderCurveDescriptions();
    renderAlgorithmCards();
    initMasterForm();
    renderTradeoffPlot();
    renderRecurrenceCards();
    initResizeHandling();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
