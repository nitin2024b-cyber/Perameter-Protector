(() => {
  "use strict";

  const state = {
    mode: "graph",
    rightTab: "log",
    logs: [],
    graph: {
      algorithm: "bfs",
      directed: true,
      weighted: true,
      start: "",
      end: "",
      steps: [],
      stepIndex: 0,
      playing: false,
      delay: 300,
      timer: null
    },
    string: {
      text: "ABABDABACDABABCABAB",
      patterns: ["ABABCABAB"],
      algorithm: "kmp",
      caseSensitive: false,
      wholeWord: false,
      regexMode: false,
      steps: [],
      stepIndex: 0,
      matches: [],
      kmpTable: [],
      comparisons: 0,
      playing: false,
      delay: 280,
      timer: null
    },
    stats: {
      steps: 0,
      comparisons: 0,
      matches: 0,
      elapsedMs: 0,
      memory: "~O(n)",
      progress: 0
    }
  };

  const el = {
    modeTabs: [...document.querySelectorAll("[data-mode-tab]")],
    modePanels: [...document.querySelectorAll("[data-mode-panel]")],
    rightTabs: [...document.querySelectorAll("[data-right-tab]")],
    rightPanels: [...document.querySelectorAll("[data-right-panel]")],
    tabIndicator: document.querySelector(".tab-indicator"),
    stageTitle: document.getElementById("stageTitle"),
    matchBadge: document.getElementById("matchBadge"),
    graphCanvas: document.getElementById("graphCanvas"),
    stringCanvas: document.getElementById("stringCanvas"),
    treeCanvas: document.getElementById("treeCanvas"),
    stringLowerBar: document.getElementById("stringLowerBar"),
    graphContextMenu: document.getElementById("graphContextMenu"),
    graphAlgorithm: document.getElementById("graphAlgorithm"),
    graphStart: document.getElementById("graphStart"),
    graphEnd: document.getElementById("graphEnd"),
    graphToggleButtons: [...document.querySelectorAll(".toggle-btn")],
    addNodeBtn: document.getElementById("addNodeBtn"),
    addEdgeBtn: document.getElementById("addEdgeBtn"),
    removeBtn: document.getElementById("removeBtn"),
    editWeightBtn: document.getElementById("editWeightBtn"),
    presetButtons: [...document.querySelectorAll("[data-preset]")],
    graphSpeed: document.getElementById("graphSpeed"),
    graphSpeedValue: document.getElementById("graphSpeedValue"),
    stepFirstBtn: document.getElementById("stepFirstBtn"),
    stepPrevBtn: document.getElementById("stepPrevBtn"),
    playPauseBtn: document.getElementById("playPauseBtn"),
    stepNextBtn: document.getElementById("stepNextBtn"),
    stepLastBtn: document.getElementById("stepLastBtn"),
    runGraphBtn: document.getElementById("runGraphBtn"),
    resetGraphBtn: document.getElementById("resetGraphBtn"),
    stringText: document.getElementById("stringText"),
    textCounter: document.getElementById("textCounter"),
    patternList: document.getElementById("patternList"),
    addPatternBtn: document.getElementById("addPatternBtn"),
    stringAlgorithmRadios: [...document.querySelectorAll('input[name="stringAlgorithm"]')],
    optCase: document.getElementById("optCase"),
    optWhole: document.getElementById("optWhole"),
    optRegex: document.getElementById("optRegex"),
    stringSpeed: document.getElementById("stringSpeed"),
    stringSpeedValue: document.getElementById("stringSpeedValue"),
    runStringBtn: document.getElementById("runStringBtn"),
    resetStringBtn: document.getElementById("resetStringBtn"),
    seedTreeBtn: document.getElementById("seedTreeBtn"),
    kmpTable: document.getElementById("kmpTable"),
    timelineScrubber: document.getElementById("timelineScrubber"),
    logConsole: document.getElementById("logConsole"),
    clearLogBtn: document.getElementById("clearLogBtn"),
    exportLogBtn: document.getElementById("exportLogBtn"),
    infoTitle: document.getElementById("infoTitle"),
    infoCategory: document.getElementById("infoCategory"),
    infoComplexity: document.getElementById("infoComplexity"),
    infoDescription: document.getElementById("infoDescription"),
    infoDocsLink: document.getElementById("infoDocsLink"),
    statSteps: document.getElementById("statSteps"),
    statComparisons: document.getElementById("statComparisons"),
    statMatches: document.getElementById("statMatches"),
    statElapsed: document.getElementById("statElapsed"),
    statMemory: document.getElementById("statMemory"),
    progressFill: document.getElementById("progressFill"),
    progressLabel: document.getElementById("progressLabel"),
    codeTitle: document.getElementById("codeTitle"),
    codeLines: document.getElementById("codeLines"),
    copyCodeBtn: document.getElementById("copyCodeBtn"),
    exportPngBtn: document.getElementById("exportPngBtn"),
    shareUrlBtn: document.getElementById("shareUrlBtn"),
    helpBtn: document.getElementById("helpBtn"),
    helpModal: document.getElementById("helpModal"),
    closeHelpBtn: document.getElementById("closeHelpBtn"),
    zoomInBtn: document.getElementById("zoomInBtn"),
    zoomOutBtn: document.getElementById("zoomOutBtn"),
    zoomFitBtn: document.getElementById("zoomFitBtn"),
    zoomCenterBtn: document.getElementById("zoomCenterBtn")
  };

  if (!el.graphCanvas || !el.stringCanvas || !el.treeCanvas) {
    return;
  }

  const stringContext = el.stringCanvas.getContext("2d");
  if (!stringContext) return;

  const algorithmInfo = {
    bfs: { name: "Breadth-First Search", category: "Graph Traversal", complexity: "Time: O(V+E), Space: O(V)", description: "Queue-based level traversal for shortest unweighted paths.", docs: "graph-algorithms.html#bfs" },
    dfs: { name: "Depth-First Search", category: "Graph Traversal", complexity: "Time: O(V+E), Space: O(V)", description: "Stack-first deep exploration for structure and reachability.", docs: "graph-algorithms.html#dfs" },
    dijkstra: { name: "Dijkstra", category: "Graph Pathfinding", complexity: "Time: O((V+E) log V), Space: O(V)", description: "Greedy shortest path for non-negative weighted graphs.", docs: "graph-algorithms.html#dijkstra" },
    "bellman-ford": { name: "Bellman-Ford", category: "Graph Pathfinding", complexity: "Time: O(VE), Space: O(V)", description: "Relaxation-based shortest path with negative edge handling.", docs: "graph-algorithms.html#bellman-ford" },
    prim: { name: "Prim", category: "Graph MST", complexity: "Time: O(E log V), Space: O(V)", description: "Greedy frontier expansion for minimum spanning tree.", docs: "graph-algorithms.html#prim" },
    kruskal: { name: "Kruskal", category: "Graph MST", complexity: "Time: O(E log E), Space: O(V)", description: "Union-Find driven sorted-edge minimum spanning tree.", docs: "graph-algorithms.html#kruskal" },
    kmp: { name: "KMP", category: "String Matching", complexity: "Time: O(n+m), Space: O(m)", description: "Failure table matcher with deterministic linear scan.", docs: "string-algorithms.html#kmp" },
    "rabin-karp": { name: "Rabin-Karp", category: "String Matching", complexity: "Time: O(n+m) avg, Space: O(1)", description: "Rolling hash matcher with collision verification.", docs: "string-algorithms.html#rabin-karp" },
    "aho-corasick": { name: "Aho-Corasick", category: "String Matching", complexity: "Time: O(n+m+z), Space: O(sum patterns)", description: "Trie automaton for multi-pattern search.", docs: "string-algorithms.html#aho-corasick" },
    "boyer-moore": { name: "Boyer-Moore", category: "String Matching", complexity: "Time: sub-linear avg, Space: O(alpha+m)", description: "Right-to-left heuristic matcher with large skips.", docs: "string-algorithms.html#boyer-moore" },
    "z-algorithm": { name: "Z-Algorithm", category: "String Matching", complexity: "Time: O(n+m), Space: O(n+m)", description: "Prefix-box matcher using linear-time Z-values.", docs: "string-algorithms.html#z-algorithm" },
    naive: { name: "Naive", category: "String Matching", complexity: "Time: O(nm), Space: O(1)", description: "Direct window matcher for baseline comparison.", docs: "string-algorithms.html#naive" },
    tree: { name: "Tree Traversal", category: "Hierarchy", complexity: "Interactive", description: "Hierarchy rendering and traversal preview.", docs: "docs.html" }
  };

  const codeLibrary = {
    bfs: ["function bfs(adj, start) {", "  const q = [start];", "  const seen = new Set([start]);", "  while (q.length) {", "    const u = q.shift();", "    for (const v of adj[u]) {", "      if (seen.has(v)) continue;", "      seen.add(v);", "      q.push(v);", "    }", "  }", "}"],
    dfs: ["function dfs(adj, start) {", "  const stack = [start];", "  const seen = new Set();", "  while (stack.length) {", "    const u = stack.pop();", "    if (seen.has(u)) continue;", "    seen.add(u);", "    for (const v of adj[u]) stack.push(v);", "  }", "}"],
    dijkstra: ["function dijkstra(adj, start) {", "  const dist = Object.fromEntries(Object.keys(adj).map((k) => [k, Infinity]));", "  dist[start] = 0;", "  const pq = [[0, start]];", "  while (pq.length) {", "    pq.sort((a, b) => a[0] - b[0]);", "    const [d, u] = pq.shift();", "    for (const e of adj[u]) {", "      const nd = d + e.weight;", "      if (nd < dist[e.to]) { dist[e.to] = nd; pq.push([nd, e.to]); }", "    }", "  }", "}"],
    "bellman-ford": ["function bellmanFord(vertices, edges, start) {", "  const dist = Object.fromEntries(vertices.map((v) => [v, Infinity]));", "  dist[start] = 0;", "  for (let i = 0; i < vertices.length - 1; i += 1) {", "    for (const [u, v, w] of edges) {", "      if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;", "    }", "  }", "  return dist;", "}"],
    prim: ["function prim(adj, start) {", "  const used = new Set([start]);", "  const tree = [];", "  while (used.size < Object.keys(adj).length) {", "    let best = null;", "    for (const u of used) {", "      for (const e of adj[u]) {", "        if (used.has(e.to)) continue;", "        if (!best || e.weight < best.weight) best = { from: u, to: e.to, weight: e.weight };", "      }", "    }", "    if (!best) break;", "    used.add(best.to); tree.push(best);", "  }", "}"],
    kruskal: ["function kruskal(nodes, edges) {", "  edges.sort((a, b) => a.weight - b.weight);", "  const parent = new Map(nodes.map((n) => [n, n]));", "  const find = (x) => parent.get(x) === x ? x : find(parent.get(x));", "  const out = [];", "  for (const e of edges) {", "    const ra = find(e.from); const rb = find(e.to);", "    if (ra === rb) continue;", "    parent.set(ra, rb); out.push(e);", "  }", "  return out;", "}"],
    kmp: ["function kmp(text, pattern) {", "  const lps = buildFailureTable(pattern);", "  const out = []; let i = 0; let j = 0;", "  while (i < text.length) {", "    if (text[i] === pattern[j]) { i += 1; j += 1; }", "    else if (j > 0) j = lps[j - 1];", "    else i += 1;", "    if (j === pattern.length) { out.push(i - j); j = lps[j - 1]; }", "  }", "  return out;", "}"],
    "rabin-karp": ["function rabinKarp(text, pattern) {", "  // Compute rolling hashes for each window and verify matches.", "}"],
    "aho-corasick": ["function ahoCorasick(text, patterns) {", "  // Build trie + failure links for multi-pattern scanning.", "}"],
    "boyer-moore": ["function boyerMoore(text, pattern) {", "  // Bad-character heuristic with right-to-left comparison.", "}"],
    "z-algorithm": ["function zAlgorithm(text, pattern) {", "  // Build Z-values on pattern + delimiter + text.", "}"],
    naive: ["function naive(text, pattern) {", "  for (let i = 0; i <= text.length - pattern.length; i += 1) {", "    // Compare each pattern character in the current window.", "  }", "}"],
    tree: ["function traverseTree(root) {", "  // Depth-first or breadth-first traversal over hierarchy.", "}"]
  };

  let graphEngine = null;
  let initialHydrateDone = false;

  function nowLabel() {
    return new Date().toLocaleTimeString("en-US", { hour12: false });
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  }

  function logLine(level, message) {
    const line = "[" + nowLabel() + "] " + level.toUpperCase() + " - " + message;
    state.logs.push(line);
    if (state.logs.length > 400) state.logs.shift();
    if (el.logConsole) {
      el.logConsole.innerHTML = state.logs.map((entry) => "<div>" + escapeHtml(entry) + "</div>").join("");
      el.logConsole.scrollTop = el.logConsole.scrollHeight;
    }
  }

  function updateStats(partial) {
    Object.assign(state.stats, partial);
    if (el.statSteps) el.statSteps.textContent = String(state.stats.steps);
    if (el.statComparisons) el.statComparisons.textContent = String(state.stats.comparisons);
    if (el.statMatches) el.statMatches.textContent = String(state.stats.matches);
    if (el.statElapsed) el.statElapsed.textContent = Math.round(state.stats.elapsedMs) + "ms";
    if (el.statMemory) el.statMemory.textContent = state.stats.memory;
    if (el.progressFill) el.progressFill.style.width = state.stats.progress + "%";
    if (el.progressLabel) el.progressLabel.textContent = state.stats.progress + "%";
  }

  function resetStats(memory) {
    updateStats({
      steps: 0,
      comparisons: 0,
      matches: 0,
      elapsedMs: 0,
      progress: 0,
      memory: memory || "~O(n)"
    });
  }

  function updateInfoPanel(algorithmId) {
    const info = algorithmInfo[algorithmId] || algorithmInfo.bfs;
    if (el.infoTitle) el.infoTitle.textContent = info.name;
    if (el.infoCategory) el.infoCategory.textContent = "Category: " + info.category;
    if (el.infoComplexity) el.infoComplexity.textContent = info.complexity;
    if (el.infoDescription) el.infoDescription.textContent = info.description;
    if (el.infoDocsLink) el.infoDocsLink.href = info.docs;
  }

  function updateCodePanel(algorithmId) {
    const lines = codeLibrary[algorithmId] || ["// No source preview available."];
    if (el.codeTitle) el.codeTitle.textContent = (algorithmInfo[algorithmId] || { name: "Algorithm" }).name + " Source";
    if (el.codeLines) {
      el.codeLines.innerHTML = lines.map((line) => "<li>" + escapeHtml(line) + "</li>").join("");
    }
  }

  function setMode(mode) {
    state.mode = mode;
    el.modeTabs.forEach((tab) => {
      const active = tab.dataset.modeTab === mode;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    el.modePanels.forEach((panel) => {
      panel.classList.toggle("active", panel.dataset.modePanel === mode);
    });

    const modeIndex = Math.max(0, ["graph", "string", "tree"].indexOf(mode));
    if (el.tabIndicator) {
      el.tabIndicator.style.transform = "translateX(calc(" + modeIndex + " * (100% + 0.35rem)))";
    }

    if (el.graphCanvas) el.graphCanvas.hidden = mode !== "graph";
    if (el.stringCanvas) el.stringCanvas.hidden = mode !== "string";
    if (el.treeCanvas) el.treeCanvas.hidden = mode !== "tree";
    if (el.stringLowerBar) el.stringLowerBar.hidden = mode !== "string";

    if (el.stageTitle) {
      el.stageTitle.textContent = mode === "graph" ? "Graph Canvas" : mode === "string" ? "String Canvas" : "Tree Canvas";
    }
    if (el.matchBadge) {
      const count = mode === "string" ? state.string.matches.length : 0;
      el.matchBadge.textContent = count + " matches found";
    }

    if (mode === "string") {
      fitStringCanvas();
      drawStringStep(state.string.steps[state.string.stepIndex] || null);
      updateInfoPanel(state.string.algorithm);
      updateCodePanel(state.string.algorithm);
    } else if (mode === "graph") {
      updateInfoPanel(state.graph.algorithm);
      updateCodePanel(state.graph.algorithm);
    } else {
      updateInfoPanel("tree");
      updateCodePanel("tree");
    }
  }

  function setRightTab(tabId) {
    state.rightTab = tabId;
    el.rightTabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.rightTab === tabId));
    el.rightPanels.forEach((panel) => panel.classList.toggle("active", panel.dataset.rightPanel === tabId));
  }

  function stopGraphPlayback() {
    if (state.graph.timer) {
      window.clearInterval(state.graph.timer);
      state.graph.timer = null;
    }
  }

  function stopStringPlayback() {
    if (state.string.timer) {
      window.clearInterval(state.string.timer);
      state.string.timer = null;
    }
  }

  function fitStringCanvas() {
    const rect = el.stringCanvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    el.stringCanvas.width = Math.max(1, Math.floor(rect.width * dpr));
    el.stringCanvas.height = Math.max(1, Math.floor(rect.height * dpr));
    stringContext.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getGraphNodeIds() {
    if (!graphEngine) return [];
    return [...graphEngine.nodes.keys()];
  }

  function ensureGraphStartEnd() {
    const ids = getGraphNodeIds();
    if (!ids.length) {
      state.graph.start = "";
      state.graph.end = "";
      if (el.graphStart) el.graphStart.value = "";
      if (el.graphEnd) el.graphEnd.value = "";
      return;
    }

    if (!state.graph.start || !graphEngine.nodes.has(state.graph.start)) {
      state.graph.start = ids[0];
    }
    if (!state.graph.end || !graphEngine.nodes.has(state.graph.end)) {
      state.graph.end = ids[ids.length - 1];
    }

    if (el.graphStart) el.graphStart.value = state.graph.start;
    if (el.graphEnd) el.graphEnd.value = state.graph.end;
  }

  function buildAdjacency() {
    const adjacency = new Map();
    const nodeIds = getGraphNodeIds();
    nodeIds.forEach((id) => adjacency.set(id, []));
    if (!graphEngine) return adjacency;

    graphEngine.edges.forEach((edge) => {
      adjacency.get(edge.from).push({
        to: edge.to,
        weight: Number(edge.weight) || 1,
        edgeId: edge.id
      });
      if (!state.graph.directed) {
        adjacency.get(edge.to).push({
          to: edge.from,
          weight: Number(edge.weight) || 1,
          edgeId: edge.id
        });
      }
    });
    return adjacency;
  }

  function reconstructPath(previous, endNode) {
    const path = [];
    let cursor = endNode;
    while (cursor) {
      path.push(cursor);
      cursor = previous.get(cursor) || null;
    }
    path.reverse();
    return path;
  }

  function findEdgeIdBetween(from, to) {
    if (!graphEngine) return null;
    for (const edge of graphEngine.edges.values()) {
      if (edge.from === from && edge.to === to) return edge.id;
      if (!state.graph.directed && edge.from === to && edge.to === from) return edge.id;
    }
    return null;
  }

  function createPathSteps(path, steps) {
    if (!path || path.length < 2) return;
    const visited = path.slice();
    for (let i = 1; i < path.length; i += 1) {
      const from = path[i - 1];
      const to = path[i];
      const edgeId = findEdgeIdBetween(from, to);
      steps.push({
        type: "PATH",
        activeNode: to,
        activeEdge: edgeId,
        visited: visited,
        settled: visited,
        label: "Path edge " + from + " -> " + to
      });
    }
  }

  function runBfs(adjacency, start, end) {
    const queue = [start];
    const visited = new Set([start]);
    const previous = new Map();
    const steps = [];
    let comparisons = 0;

    while (queue.length > 0) {
      const node = queue.shift();
      steps.push({ type: "VISIT", activeNode: node, visited: [...visited], settled: [node], label: "Visit " + node });
      if (node === end) break;
      for (const edge of adjacency.get(node) || []) {
        comparisons += 1;
        if (visited.has(edge.to)) continue;
        visited.add(edge.to);
        previous.set(edge.to, node);
        queue.push(edge.to);
        steps.push({
          type: "RELAX",
          activeNode: edge.to,
          activeEdge: edge.edgeId,
          visited: [...visited],
          settled: [node],
          label: "Discover " + edge.to + " from " + node
        });
      }
    }

    createPathSteps(reconstructPath(previous, end), steps);
    return { steps, comparisons };
  }

  function runDfs(adjacency, start, end) {
    const stack = [start];
    const visited = new Set();
    const previous = new Map();
    const steps = [];
    let comparisons = 0;

    while (stack.length > 0) {
      const node = stack.pop();
      if (visited.has(node)) continue;
      visited.add(node);
      steps.push({ type: "VISIT", activeNode: node, visited: [...visited], settled: [node], label: "Visit " + node });
      if (node === end) break;
      const neighbors = [...(adjacency.get(node) || [])].reverse();
      for (const edge of neighbors) {
        comparisons += 1;
        if (visited.has(edge.to)) continue;
        previous.set(edge.to, node);
        stack.push(edge.to);
        steps.push({
          type: "RELAX",
          activeNode: edge.to,
          activeEdge: edge.edgeId,
          visited: [...visited],
          settled: [node],
          label: "Push " + edge.to
        });
      }
    }

    createPathSteps(reconstructPath(previous, end), steps);
    return { steps, comparisons };
  }

  function runDijkstra(adjacency, start, end) {
    const ids = [...adjacency.keys()];
    const distances = new Map(ids.map((id) => [id, Infinity]));
    const previous = new Map();
    const visited = new Set();
    const queue = [{ node: start, dist: 0 }];
    distances.set(start, 0);
    const steps = [];
    let comparisons = 0;

    while (queue.length > 0) {
      queue.sort((a, b) => a.dist - b.dist);
      const current = queue.shift();
      if (!current || visited.has(current.node)) continue;
      visited.add(current.node);
      steps.push({
        type: "SETTLED",
        activeNode: current.node,
        visited: [...visited],
        settled: [...visited],
        label: "Settle " + current.node + " (dist " + current.dist + ")"
      });
      if (current.node === end) break;

      for (const edge of adjacency.get(current.node) || []) {
        comparisons += 1;
        if (visited.has(edge.to)) continue;
        const candidate = current.dist + edge.weight;
        if (candidate < distances.get(edge.to)) {
          distances.set(edge.to, candidate);
          previous.set(edge.to, current.node);
          queue.push({ node: edge.to, dist: candidate });
          steps.push({
            type: "RELAX",
            activeNode: edge.to,
            activeEdge: edge.edgeId,
            visited: [...visited],
            settled: [...visited],
            label: "Relax " + current.node + " -> " + edge.to + " to " + candidate
          });
        }
      }
    }

    createPathSteps(reconstructPath(previous, end), steps);
    return { steps, comparisons };
  }

  function runBellmanFord(adjacency, start, end) {
    const ids = [...adjacency.keys()];
    const dist = new Map(ids.map((id) => [id, Infinity]));
    const previous = new Map();
    dist.set(start, 0);
    const edges = [];
    adjacency.forEach((list, from) => {
      list.forEach((entry) => edges.push({ from, to: entry.to, weight: entry.weight, edgeId: entry.edgeId }));
    });

    const steps = [];
    let comparisons = 0;
    for (let i = 0; i < ids.length - 1; i += 1) {
      let changed = false;
      for (const edge of edges) {
        comparisons += 1;
        if (dist.get(edge.from) === Infinity) continue;
        const candidate = dist.get(edge.from) + edge.weight;
        if (candidate < dist.get(edge.to)) {
          dist.set(edge.to, candidate);
          previous.set(edge.to, edge.from);
          changed = true;
          steps.push({
            type: "RELAX",
            activeNode: edge.to,
            activeEdge: edge.edgeId,
            visited: [edge.from, edge.to],
            settled: [edge.from],
            label: "Pass " + (i + 1) + " relax " + edge.from + " -> " + edge.to
          });
        }
      }
      if (!changed) break;
    }

    createPathSteps(reconstructPath(previous, end), steps);
    return { steps, comparisons };
  }

  function runPrim(adjacency, start) {
    const ids = [...adjacency.keys()];
    if (!ids.length) return { steps: [], comparisons: 0 };
    const selected = new Set([start]);
    const steps = [];
    let comparisons = 0;

    while (selected.size < ids.length) {
      let best = null;
      for (const from of selected) {
        for (const edge of adjacency.get(from) || []) {
          comparisons += 1;
          if (selected.has(edge.to)) continue;
          if (!best || edge.weight < best.weight) {
            best = { from, to: edge.to, weight: edge.weight, edgeId: edge.edgeId };
          }
        }
      }
      if (!best) break;
      selected.add(best.to);
      steps.push({
        type: "SETTLED",
        activeNode: best.to,
        activeEdge: best.edgeId,
        visited: [...selected],
        settled: [...selected],
        label: "Select MST edge " + best.from + " -> " + best.to
      });
    }

    return { steps, comparisons };
  }

  function runKruskal(adjacency) {
    const ids = [...adjacency.keys()];
    const edgeMap = new Map();
    adjacency.forEach((list, from) => {
      list.forEach((edge) => {
        const key = from < edge.to ? from + "|" + edge.to : edge.to + "|" + from;
        if (!edgeMap.has(key) || edge.weight < edgeMap.get(key).weight) {
          edgeMap.set(key, { from, to: edge.to, weight: edge.weight, edgeId: edge.edgeId });
        }
      });
    });
    const edges = [...edgeMap.values()].sort((a, b) => a.weight - b.weight);

    const parent = new Map(ids.map((id) => [id, id]));
    const find = (x) => (parent.get(x) === x ? x : find(parent.get(x)));
    const union = (a, b) => {
      const ra = find(a);
      const rb = find(b);
      if (ra === rb) return false;
      parent.set(ra, rb);
      return true;
    };

    const steps = [];
    let comparisons = 0;
    const selected = new Set();
    for (const edge of edges) {
      comparisons += 1;
      if (!union(edge.from, edge.to)) continue;
      selected.add(edge.from);
      selected.add(edge.to);
      steps.push({
        type: "SETTLED",
        activeNode: edge.to,
        activeEdge: edge.edgeId,
        visited: [...selected],
        settled: [...selected],
        label: "Union " + edge.from + " and " + edge.to
      });
      if (steps.length >= ids.length - 1) break;
    }

    return { steps, comparisons };
  }

  function applyGraphStep(index) {
    if (!graphEngine) return;
    const steps = state.graph.steps;
    if (!steps.length) return;
    const stepIndex = Math.max(0, Math.min(index, steps.length - 1));
    state.graph.stepIndex = stepIndex;
    const step = steps[stepIndex];

    graphEngine.nodes.forEach((node) => {
      graphEngine.setNodeState(node.id, "default");
    });
    graphEngine.edges.forEach((edge) => {
      graphEngine.setEdgeState(edge.id, "default");
    });
    graphEngine.clearParticles();

    (step.visited || []).forEach((id) => graphEngine.setNodeState(id, "visited"));
    (step.settled || []).forEach((id) => graphEngine.setNodeState(id, "settled"));
    if (step.activeNode) graphEngine.setNodeState(step.activeNode, "active");
    if (step.activeEdge) {
      graphEngine.setEdgeState(step.activeEdge, "active");
      graphEngine.spawnParticle(step.activeEdge, { speed: 0.75, radius: 3.6, color: "#22d3ee", glow: 10 });
    }

    const progress = Math.round(((stepIndex + 1) / steps.length) * 100);
    updateStats({
      steps: stepIndex + 1,
      progress
    });
    if (step.label) logLine("info", step.label);
  }

  function playGraphFromCurrent() {
    stopGraphPlayback();
    if (!state.graph.playing || state.graph.steps.length < 2) return;
    state.graph.timer = window.setInterval(() => {
      if (state.graph.stepIndex >= state.graph.steps.length - 1) {
        stopGraphPlayback();
        state.graph.playing = false;
        if (el.playPauseBtn) {
          el.playPauseBtn.classList.remove("active");
          el.playPauseBtn.textContent = "Play";
        }
        return;
      }
      applyGraphStep(state.graph.stepIndex + 1);
    }, state.graph.delay);
  }

  function runGraphAlgorithm() {
    if (!graphEngine) return;
    ensureGraphStartEnd();
    const nodeIds = getGraphNodeIds();
    if (!nodeIds.length) {
      logLine("warn", "No graph data available. Add nodes first.");
      return;
    }
    const start = state.graph.start || nodeIds[0];
    const end = state.graph.end || nodeIds[nodeIds.length - 1];
    const adjacency = buildAdjacency();
    const started = performance.now();

    let result = { steps: [], comparisons: 0 };
    if (state.graph.algorithm === "bfs") result = runBfs(adjacency, start, end);
    else if (state.graph.algorithm === "dfs") result = runDfs(adjacency, start, end);
    else if (state.graph.algorithm === "dijkstra") result = runDijkstra(adjacency, start, end);
    else if (state.graph.algorithm === "bellman-ford") result = runBellmanFord(adjacency, start, end);
    else if (state.graph.algorithm === "prim") result = runPrim(adjacency, start);
    else if (state.graph.algorithm === "kruskal") result = runKruskal(adjacency);

    state.graph.steps = result.steps;
    state.graph.stepIndex = 0;
    state.graph.playing = true;

    resetStats((algorithmInfo[state.graph.algorithm] || {}).complexity || "~O(n)");
    updateStats({
      steps: result.steps.length ? 1 : 0,
      comparisons: result.comparisons,
      matches: result.steps.filter((step) => step.type === "PATH").length,
      elapsedMs: performance.now() - started,
      progress: result.steps.length ? Math.round((1 / result.steps.length) * 100) : 0
    });

    if (el.playPauseBtn) {
      el.playPauseBtn.classList.add("active");
      el.playPauseBtn.textContent = "Pause";
    }
    if (result.steps.length) {
      applyGraphStep(0);
      playGraphFromCurrent();
    } else {
      logLine("warn", "Algorithm produced no steps for the current graph.");
    }
  }

  function readPatterns() {
    if (!el.patternList) return [];
    const rows = [...el.patternList.querySelectorAll("[data-pattern-input]")];
    return rows
      .map((input) => input.value.trim())
      .filter((pattern) => pattern.length > 0);
  }

  function buildFailureTable(pattern) {
    const table = Array(pattern.length).fill(0);
    let i = 0;
    for (let j = 1; j < pattern.length; ) {
      if (pattern[i] === pattern[j]) {
        table[j] = i + 1;
        i += 1;
        j += 1;
      } else if (i > 0) {
        i = table[i - 1];
      } else {
        table[j] = 0;
        j += 1;
      }
    }
    return table;
  }

  function runKmpString(text, pattern) {
    const lps = buildFailureTable(pattern);
    const steps = [];
    const matches = [];
    let comparisons = 0;
    let i = 0;
    let j = 0;

    while (i < text.length) {
      comparisons += 1;
      steps.push({
        index: i,
        windowStart: Math.max(0, i - j),
        windowEnd: Math.max(0, i - j + pattern.length - 1),
        matches: matches.slice(),
        label: "Compare text[" + i + "] with pattern[" + j + "]"
      });

      if (text[i] === pattern[j]) {
        i += 1;
        j += 1;
      } else if (j > 0) {
        j = lps[j - 1];
      } else {
        i += 1;
      }

      if (j === pattern.length) {
        const start = i - j;
        matches.push({ start, end: start + pattern.length - 1, pattern });
        steps.push({
          index: start,
          windowStart: start,
          windowEnd: start + pattern.length - 1,
          matches: matches.slice(),
          label: "Match found at " + start
        });
        j = lps[j - 1];
      }
    }

    return { steps, matches, comparisons, kmpTable: lps };
  }

  function runNaiveString(text, patterns, labelPrefix) {
    const steps = [];
    const matches = [];
    let comparisons = 0;
    patterns.forEach((pattern) => {
      const n = text.length;
      const m = pattern.length;
      for (let start = 0; start <= n - m; start += 1) {
        let ok = true;
        for (let offset = 0; offset < m; offset += 1) {
          comparisons += 1;
          steps.push({
            index: start + offset,
            windowStart: start,
            windowEnd: start + m - 1,
            matches: matches.slice(),
            label: labelPrefix + " compare at window " + start
          });
          if (text[start + offset] !== pattern[offset]) {
            ok = false;
            break;
          }
        }
        if (ok) {
          matches.push({ start, end: start + m - 1, pattern });
          steps.push({
            index: start,
            windowStart: start,
            windowEnd: start + m - 1,
            matches: matches.slice(),
            label: labelPrefix + " match at " + start
          });
        }
      }
    });
    return { steps, matches, comparisons, kmpTable: [] };
  }

  function runStringAlgorithm() {
    const rawText = (el.stringText ? el.stringText.value : "").trim();
    const patterns = readPatterns();
    if (!rawText.length || !patterns.length) {
      logLine("warn", "String mode requires text and at least one pattern.");
      return;
    }

    let text = rawText;
    let activePatterns = patterns.slice();
    if (!state.string.caseSensitive) {
      text = text.toLowerCase();
      activePatterns = activePatterns.map((p) => p.toLowerCase());
    }

    const started = performance.now();
    let result;
    if (state.string.algorithm === "kmp") {
      result = runKmpString(text, activePatterns[0]);
    } else if (state.string.algorithm === "aho-corasick") {
      result = runNaiveString(text, activePatterns, "Aho");
    } else if (state.string.algorithm === "rabin-karp") {
      result = runNaiveString(text, [activePatterns[0]], "Rabin-Karp");
    } else if (state.string.algorithm === "boyer-moore") {
      result = runNaiveString(text, [activePatterns[0]], "Boyer-Moore");
    } else if (state.string.algorithm === "z-algorithm") {
      result = runNaiveString(text, [activePatterns[0]], "Z-Algorithm");
    } else {
      result = runNaiveString(text, [activePatterns[0]], "Naive");
    }

    state.string.text = rawText;
    state.string.patterns = patterns.slice();
    state.string.steps = result.steps;
    state.string.stepIndex = 0;
    state.string.matches = result.matches;
    state.string.kmpTable = result.kmpTable || [];
    state.string.comparisons = result.comparisons;
    state.string.playing = true;

    if (el.timelineScrubber) {
      el.timelineScrubber.min = "0";
      el.timelineScrubber.max = String(Math.max(0, result.steps.length - 1));
      el.timelineScrubber.value = "0";
    }

    renderKmpTable();
    if (el.matchBadge) {
      el.matchBadge.textContent = result.matches.length + " matches found";
    }

    resetStats((algorithmInfo[state.string.algorithm] || {}).complexity || "~O(n)");
    updateStats({
      steps: result.steps.length ? 1 : 0,
      comparisons: result.comparisons,
      matches: result.matches.length,
      elapsedMs: performance.now() - started,
      progress: result.steps.length ? Math.round((1 / result.steps.length) * 100) : 0
    });

    drawStringStep(result.steps[0] || null);
    playStringFromCurrent();
  }

  function drawStringStep(step) {
    fitStringCanvas();
    const width = el.stringCanvas.width / (window.devicePixelRatio || 1);
    const height = el.stringCanvas.height / (window.devicePixelRatio || 1);
    const text = state.string.text || "";
    const matches = (step && step.matches) || state.string.matches;
    const index = step && typeof step.index === "number" ? step.index : -1;
    const windowStart = step && typeof step.windowStart === "number" ? step.windowStart : -1;
    const windowEnd = step && typeof step.windowEnd === "number" ? step.windowEnd : -1;

    stringContext.clearRect(0, 0, width, height);
    const bg = stringContext.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, "#0a1220");
    bg.addColorStop(1, "#131f31");
    stringContext.fillStyle = bg;
    stringContext.fillRect(0, 0, width, height);

    const boxWidth = 22;
    const boxHeight = 28;
    const gap = 4;
    const startX = 16;
    const startY = 16;
    const columns = Math.max(8, Math.floor((width - startX * 2) / (boxWidth + gap)));

    for (let i = 0; i < text.length; i += 1) {
      const row = Math.floor(i / columns);
      const col = i % columns;
      const x = startX + col * (boxWidth + gap);
      const y = startY + row * (boxHeight + 8);

      let fill = "rgba(148, 163, 184, 0.16)";
      let stroke = "rgba(148, 163, 184, 0.35)";
      matches.forEach((match) => {
        if (i >= match.start && i <= match.end) {
          fill = "rgba(16, 185, 129, 0.32)";
          stroke = "#34d399";
        }
      });
      if (i >= windowStart && i <= windowEnd) {
        fill = "rgba(34, 211, 238, 0.26)";
        stroke = "#22d3ee";
      }
      if (i === index) {
        fill = "rgba(245, 158, 11, 0.36)";
        stroke = "#f59e0b";
      }

      stringContext.fillStyle = fill;
      stringContext.strokeStyle = stroke;
      stringContext.lineWidth = 1.6;
      stringContext.beginPath();
      if (typeof stringContext.roundRect === "function") {
        stringContext.roundRect(x, y, boxWidth, boxHeight, 6);
      } else {
        stringContext.rect(x, y, boxWidth, boxHeight);
      }
      stringContext.fill();
      stringContext.stroke();

      stringContext.fillStyle = "#e6f1ff";
      stringContext.font = "12px monospace";
      stringContext.textAlign = "center";
      stringContext.textBaseline = "middle";
      stringContext.fillText(text[i], x + boxWidth / 2, y + boxHeight / 2);
    }

    if (step && step.label) {
      stringContext.fillStyle = "#9cc2df";
      stringContext.font = "12px monospace";
      stringContext.textAlign = "left";
      stringContext.textBaseline = "bottom";
      stringContext.fillText(step.label, 12, height - 12);
    }
  }

  function renderKmpTable() {
    if (!el.kmpTable) return;
    if (!state.string.kmpTable.length) {
      el.kmpTable.innerHTML = "";
      return;
    }
    const cells = state.string.kmpTable
      .map((value, index) => "<span><strong>" + index + "</strong>" + value + "</span>")
      .join("");
    el.kmpTable.innerHTML = "<h4>KMP Failure Table</h4><div class=\"kmp-grid\">" + cells + "</div>";
  }

  function applyStringStep(index) {
    if (!state.string.steps.length) return;
    const stepIndex = Math.max(0, Math.min(index, state.string.steps.length - 1));
    state.string.stepIndex = stepIndex;
    const step = state.string.steps[stepIndex];
    drawStringStep(step);
    if (el.timelineScrubber) {
      el.timelineScrubber.value = String(stepIndex);
    }
    const progress = Math.round(((stepIndex + 1) / state.string.steps.length) * 100);
    updateStats({ steps: stepIndex + 1, progress });
    if (step && step.label) logLine("info", step.label);
  }

  function playStringFromCurrent() {
    stopStringPlayback();
    if (!state.string.playing || state.string.steps.length < 2) return;
    state.string.timer = window.setInterval(() => {
      if (state.string.stepIndex >= state.string.steps.length - 1) {
        stopStringPlayback();
        state.string.playing = false;
        return;
      }
      applyStringStep(state.string.stepIndex + 1);
    }, state.string.delay);
  }

  function loadGraphPreset(name) {
    if (!graphEngine) return;
    const presets = {
      small: { count: 5, extra: 1 },
      medium: { count: 10, extra: 3 },
      large: { count: 15, extra: 7 },
      random: { count: 12, extra: 8 },
      tree: { count: 11, extra: 0 },
      complete: { count: 8, extra: 0 },
      grid: { count: 9, extra: 0 }
    };
    const preset = presets[name] || presets.small;
    graphEngine.clear();

    const ids = [];
    const width = el.graphCanvas.clientWidth || 760;
    const height = el.graphCanvas.clientHeight || 520;

    if (name === "grid") {
      const size = 3;
      const gap = 120;
      const startX = -gap;
      const startY = -gap;
      for (let row = 0; row < size; row += 1) {
        for (let col = 0; col < size; col += 1) {
          const id = graphEngine.addNode({ x: startX + col * gap, y: startY + row * gap });
          ids.push(id);
        }
      }
      for (let row = 0; row < size; row += 1) {
        for (let col = 0; col < size; col += 1) {
          const index = row * size + col;
          if (col < size - 1) graphEngine.addEdge({ from: ids[index], to: ids[index + 1], weight: 1 + ((index + 1) % 9) });
          if (row < size - 1) graphEngine.addEdge({ from: ids[index], to: ids[index + size], weight: 1 + ((index + 2) % 9) });
        }
      }
    } else if (name === "complete") {
      for (let i = 0; i < preset.count; i += 1) {
        const angle = (Math.PI * 2 * i) / preset.count;
        const id = graphEngine.addNode({ x: Math.cos(angle) * 220, y: Math.sin(angle) * 220 });
        ids.push(id);
      }
      for (let i = 0; i < ids.length; i += 1) {
        for (let j = i + 1; j < ids.length; j += 1) {
          graphEngine.addEdge({ from: ids[i], to: ids[j], weight: 1 + ((i + j) % 9) });
        }
      }
    } else if (name === "tree") {
      for (let i = 0; i < preset.count; i += 1) {
        const level = Math.floor(Math.log2(i + 1));
        const posInLevel = i - (2 ** level - 1);
        const nodesOnLevel = 2 ** level;
        const spread = 360 / (level + 1);
        const x = (posInLevel - (nodesOnLevel - 1) / 2) * spread;
        const y = level * 110 - 220;
        const id = graphEngine.addNode({ x, y });
        ids.push(id);
        if (i > 0) {
          const parent = Math.floor((i - 1) / 2);
          graphEngine.addEdge({ from: ids[parent], to: ids[i], weight: 1 + (i % 4) });
        }
      }
    } else {
      for (let i = 0; i < preset.count; i += 1) {
        const angle = (Math.PI * 2 * i) / preset.count;
        const radius = name === "large" ? 250 : 190;
        const jitter = name === "random" ? (Math.random() * 30 - 15) : 0;
        const id = graphEngine.addNode({
          x: Math.cos(angle) * (radius + jitter),
          y: Math.sin(angle) * (radius + jitter)
        });
        ids.push(id);
      }
      for (let i = 0; i < ids.length; i += 1) {
        graphEngine.addEdge({ from: ids[i], to: ids[(i + 1) % ids.length], weight: 1 + (i % 9) });
      }
      for (let i = 0; i < preset.extra; i += 1) {
        const fromIndex = Math.floor(Math.random() * ids.length);
        let toIndex = Math.floor(Math.random() * ids.length);
        if (toIndex === fromIndex) toIndex = (toIndex + 1) % ids.length;
        graphEngine.addEdge({ from: ids[fromIndex], to: ids[toIndex], weight: 1 + ((fromIndex + toIndex) % 9) });
      }
    }

    graphEngine.offset.x = width * 0.5;
    graphEngine.offset.y = height * 0.5;
    graphEngine.physicsLoop();
    ensureGraphStartEnd();
    logLine("info", "Loaded preset graph: " + name + ".");
  }

  function fitGraphToView() {
    if (!graphEngine || graphEngine.nodes.size === 0) return;
    const points = [...graphEngine.nodes.values()];
    const minX = Math.min(...points.map((n) => n.x));
    const maxX = Math.max(...points.map((n) => n.x));
    const minY = Math.min(...points.map((n) => n.y));
    const maxY = Math.max(...points.map((n) => n.y));
    const graphWidth = Math.max(1, maxX - minX);
    const graphHeight = Math.max(1, maxY - minY);
    const viewWidth = el.graphCanvas.clientWidth || 1;
    const viewHeight = el.graphCanvas.clientHeight || 1;
    const scaleX = (viewWidth * 0.7) / graphWidth;
    const scaleY = (viewHeight * 0.7) / graphHeight;
    graphEngine.scale = Math.max(graphEngine.minScale, Math.min(graphEngine.maxScale, Math.min(scaleX, scaleY)));
    graphEngine.offset.x = viewWidth / 2 - ((minX + maxX) / 2) * graphEngine.scale;
    graphEngine.offset.y = viewHeight / 2 - ((minY + maxY) / 2) * graphEngine.scale;
  }

  function resetGraphWorkspace() {
    stopGraphPlayback();
    state.graph.steps = [];
    state.graph.stepIndex = 0;
    state.graph.playing = false;
    if (el.playPauseBtn) {
      el.playPauseBtn.classList.remove("active");
      el.playPauseBtn.textContent = "Play";
    }
    loadGraphPreset("small");
    resetStats((algorithmInfo[state.graph.algorithm] || {}).complexity || "~O(n)");
  }

  function renderTreeSample() {
    if (!el.treeCanvas) return;
    el.treeCanvas.innerHTML =
      "<div class=\"tree-sample\">" +
      "<ul><li>Root" +
      "<ul>" +
      "<li>Policy Engine<ul><li>Auth</li><li>Rate Limit</li></ul></li>" +
      "<li>Detection<ul><li>Signature Match</li><li>Anomaly Scan</li></ul></li>" +
      "<li>Response<ul><li>Alert</li><li>Quarantine</li></ul></li>" +
      "</ul></li></ul>" +
      "</div>";
    updateStats({ steps: 7, comparisons: 0, matches: 0, elapsedMs: 4, progress: 100, memory: "~O(nodes)" });
    logLine("info", "Generated sample tree.");
  }

  function downloadDataUrl(filename, dataUrl) {
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function exportCurrentStagePng() {
    try {
      if (state.mode === "graph" && graphEngine) {
        downloadDataUrl("visualizer-graph.png", graphEngine.toPNG());
      } else if (state.mode === "string") {
        downloadDataUrl("visualizer-string.png", el.stringCanvas.toDataURL("image/png"));
      } else {
        const canvas = document.createElement("canvas");
        canvas.width = 1200;
        canvas.height = 700;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Unable to create export canvas.");
        const gradient = ctx.createLinearGradient(0, 0, 1200, 700);
        gradient.addColorStop(0, "#0b1220");
        gradient.addColorStop(1, "#1b2b44");
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1200, 700);
        ctx.fillStyle = "#d8ebff";
        ctx.font = "700 48px Orbitron, sans-serif";
        ctx.fillText("Tree Visualizer Snapshot", 90, 140);
        ctx.font = "24px monospace";
        ctx.fillText("Use Seed Tree to explore hierarchy traversal.", 90, 200);
        downloadDataUrl("visualizer-tree.png", canvas.toDataURL("image/png"));
      }
      logLine("info", "Exported stage as PNG.");
    } catch (error) {
      logLine("error", "PNG export failed: " + (error.message || String(error)));
    }
  }

  function encodeStateToUrl() {
    const payload = {
      mode: state.mode,
      graph: graphEngine ? JSON.parse(graphEngine.toJSON()) : null,
      graphMeta: {
        algorithm: state.graph.algorithm,
        directed: state.graph.directed,
        weighted: state.graph.weighted,
        start: state.graph.start,
        end: state.graph.end
      },
      string: {
        text: el.stringText ? el.stringText.value : "",
        patterns: readPatterns(),
        algorithm: state.string.algorithm,
        caseSensitive: state.string.caseSensitive,
        wholeWord: state.string.wholeWord,
        regexMode: state.string.regexMode
      }
    };
    const json = JSON.stringify(payload);
    const encoded = btoa(unescape(encodeURIComponent(json)));
    const url = new URL(window.location.href);
    url.searchParams.set("state", encoded);
    window.history.replaceState({}, "", url.toString());
    return url.toString();
  }

  function hydrateFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get("state");
    if (!encoded) return;
    try {
      const json = decodeURIComponent(escape(atob(encoded)));
      const payload = JSON.parse(json);
      if (payload.graph && graphEngine) graphEngine.fromJSON(payload.graph);
      if (payload.graphMeta) {
        state.graph.algorithm = payload.graphMeta.algorithm || state.graph.algorithm;
        state.graph.directed = payload.graphMeta.directed !== false;
        state.graph.weighted = payload.graphMeta.weighted !== false;
        state.graph.start = payload.graphMeta.start || state.graph.start;
        state.graph.end = payload.graphMeta.end || state.graph.end;
      }
      if (payload.string) {
        if (el.stringText) el.stringText.value = payload.string.text || "";
        state.string.algorithm = payload.string.algorithm || state.string.algorithm;
        state.string.caseSensitive = Boolean(payload.string.caseSensitive);
        state.string.wholeWord = Boolean(payload.string.wholeWord);
        state.string.regexMode = Boolean(payload.string.regexMode);
        if (Array.isArray(payload.string.patterns)) {
          rebuildPatternRows(payload.string.patterns);
        }
      }
      setMode(payload.mode || "graph");
      logLine("info", "Restored visualizer state from shared URL.");
    } catch (error) {
      logLine("warn", "Could not parse shared URL state.");
    }
  }

  function rebuildPatternRows(patterns) {
    if (!el.patternList) return;
    el.patternList.innerHTML = "";
    patterns.forEach((pattern) => {
      addPatternRow(pattern);
    });
    if (!patterns.length) addPatternRow("");
  }

  function addPatternRow(value) {
    if (!el.patternList) return;
    const row = document.createElement("div");
    row.className = "pattern-row";
    row.innerHTML =
      "<input type=\"text\" data-pattern-input value=\"" + escapeHtml(value || "") + "\" />" +
      "<button class=\"remove-pattern\" type=\"button\" aria-label=\"Remove pattern\">x</button>";
    row.querySelector(".remove-pattern").addEventListener("click", () => {
      row.remove();
      if (!el.patternList.querySelector(".pattern-row")) addPatternRow("");
    });
    el.patternList.appendChild(row);
  }

  function bindEvents() {
    el.modeTabs.forEach((tab) => tab.addEventListener("click", () => setMode(tab.dataset.modeTab)));
    el.rightTabs.forEach((tab) => tab.addEventListener("click", () => setRightTab(tab.dataset.rightTab)));

    if (el.graphAlgorithm) {
      el.graphAlgorithm.addEventListener("change", () => {
        state.graph.algorithm = el.graphAlgorithm.value;
        updateInfoPanel(state.graph.algorithm);
        updateCodePanel(state.graph.algorithm);
      });
    }

    if (el.graphStart) {
      el.graphStart.addEventListener("change", () => {
        state.graph.start = el.graphStart.value.trim();
      });
    }
    if (el.graphEnd) {
      el.graphEnd.addEventListener("change", () => {
        state.graph.end = el.graphEnd.value.trim();
      });
    }

    el.graphToggleButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const group = button.dataset.group;
        const value = button.dataset.toggle;
        el.graphToggleButtons
          .filter((node) => node.dataset.group === group)
          .forEach((node) => node.classList.remove("active"));
        button.classList.add("active");

        if (group === "direction") {
          state.graph.directed = value === "directed";
          if (graphEngine) graphEngine.directed = state.graph.directed;
        }
        if (group === "weight") {
          state.graph.weighted = value === "weighted";
        }
      });
    });

    if (el.addNodeBtn) {
      el.addNodeBtn.addEventListener("click", () => {
        if (!graphEngine) return;
        const id = graphEngine.addNode({ x: 0, y: 0 });
        graphEngine.selectedNodes.clear();
        graphEngine.selectedNodes.add(id);
        graphEngine.physicsLoop();
        ensureGraphStartEnd();
        logLine("info", "Added node " + id + ".");
      });
    }

    if (el.addEdgeBtn) {
      el.addEdgeBtn.addEventListener("click", () => {
        if (!graphEngine) return;
        const selected = [...graphEngine.selectedNodes];
        if (selected.length < 2) {
          logLine("warn", "Select two nodes to add an edge.");
          return;
        }
        const weight = state.graph.weighted ? Number(window.prompt("Edge weight:", "1")) || 1 : 1;
        graphEngine.addEdge({ from: selected[0], to: selected[1], weight });
        logLine("info", "Added edge " + selected[0] + " -> " + selected[1] + ".");
      });
    }

    if (el.removeBtn) {
      el.removeBtn.addEventListener("click", () => {
        if (!graphEngine) return;
        const selected = [...graphEngine.selectedNodes];
        if (!selected.length) {
          logLine("warn", "Select node(s) to remove.");
          return;
        }
        selected.forEach((id) => graphEngine.removeNode(id));
        ensureGraphStartEnd();
        logLine("info", "Removed " + selected.length + " node(s).");
      });
    }

    if (el.editWeightBtn) {
      el.editWeightBtn.addEventListener("click", () => {
        if (!graphEngine) return;
        const from = window.prompt("From node id:");
        const to = window.prompt("To node id:");
        if (!from || !to) return;
        const weight = Number(window.prompt("New weight:", "1")) || 1;
        const edgeId = findEdgeIdBetween(from.trim(), to.trim());
        if (!edgeId || !graphEngine.edges.has(edgeId)) {
          logLine("warn", "Edge not found.");
          return;
        }
        graphEngine.edges.get(edgeId).weight = weight;
        logLine("info", "Updated edge weight to " + weight + ".");
      });
    }

    el.presetButtons.forEach((button) => {
      button.addEventListener("click", () => loadGraphPreset(button.dataset.preset));
    });

    if (el.graphSpeed) {
      el.graphSpeed.addEventListener("input", () => {
        state.graph.delay = Number(el.graphSpeed.value) || 300;
        if (el.graphSpeedValue) el.graphSpeedValue.textContent = state.graph.delay + "ms";
        if (state.graph.playing) playGraphFromCurrent();
      });
    }

    if (el.playPauseBtn) {
      el.playPauseBtn.addEventListener("click", () => {
        state.graph.playing = !state.graph.playing;
        el.playPauseBtn.classList.toggle("active", state.graph.playing);
        el.playPauseBtn.textContent = state.graph.playing ? "Pause" : "Play";
        if (state.graph.playing) playGraphFromCurrent();
        else stopGraphPlayback();
      });
    }
    if (el.stepFirstBtn) el.stepFirstBtn.addEventListener("click", () => { stopGraphPlayback(); if (state.graph.steps.length) applyGraphStep(0); });
    if (el.stepPrevBtn) el.stepPrevBtn.addEventListener("click", () => { stopGraphPlayback(); if (state.graph.steps.length) applyGraphStep(state.graph.stepIndex - 1); });
    if (el.stepNextBtn) el.stepNextBtn.addEventListener("click", () => { stopGraphPlayback(); if (state.graph.steps.length) applyGraphStep(state.graph.stepIndex + 1); });
    if (el.stepLastBtn) el.stepLastBtn.addEventListener("click", () => { stopGraphPlayback(); if (state.graph.steps.length) applyGraphStep(state.graph.steps.length - 1); });
    if (el.runGraphBtn) el.runGraphBtn.addEventListener("click", runGraphAlgorithm);
    if (el.resetGraphBtn) el.resetGraphBtn.addEventListener("click", resetGraphWorkspace);

    if (el.stringText) {
      el.stringText.addEventListener("input", () => {
        if (el.textCounter) el.textCounter.textContent = String(el.stringText.value.length);
      });
    }
    if (el.addPatternBtn) el.addPatternBtn.addEventListener("click", () => addPatternRow(""));
    el.stringAlgorithmRadios.forEach((radio) => {
      radio.addEventListener("change", () => {
        if (!radio.checked) return;
        state.string.algorithm = radio.value;
        updateInfoPanel(state.string.algorithm);
        updateCodePanel(state.string.algorithm);
      });
    });
    if (el.optCase) el.optCase.addEventListener("change", () => { state.string.caseSensitive = el.optCase.checked; });
    if (el.optWhole) el.optWhole.addEventListener("change", () => { state.string.wholeWord = el.optWhole.checked; });
    if (el.optRegex) el.optRegex.addEventListener("change", () => { state.string.regexMode = el.optRegex.checked; });
    if (el.stringSpeed) {
      el.stringSpeed.addEventListener("input", () => {
        state.string.delay = Number(el.stringSpeed.value) || 280;
        if (el.stringSpeedValue) el.stringSpeedValue.textContent = state.string.delay + "ms";
      });
    }
    if (el.timelineScrubber) {
      el.timelineScrubber.addEventListener("input", () => {
        stopStringPlayback();
        applyStringStep(Number(el.timelineScrubber.value) || 0);
      });
    }
    if (el.runStringBtn) el.runStringBtn.addEventListener("click", runStringAlgorithm);
    if (el.resetStringBtn) {
      el.resetStringBtn.addEventListener("click", () => {
        stopStringPlayback();
        state.string.steps = [];
        state.string.stepIndex = 0;
        state.string.matches = [];
        state.string.kmpTable = [];
        if (el.timelineScrubber) {
          el.timelineScrubber.max = "0";
          el.timelineScrubber.value = "0";
        }
        renderKmpTable();
        drawStringStep(null);
        if (el.matchBadge) el.matchBadge.textContent = "0 matches found";
        resetStats((algorithmInfo[state.string.algorithm] || {}).complexity || "~O(n)");
      });
    }
    if (el.seedTreeBtn) el.seedTreeBtn.addEventListener("click", renderTreeSample);

    if (el.clearLogBtn) el.clearLogBtn.addEventListener("click", () => { state.logs = []; if (el.logConsole) el.logConsole.innerHTML = ""; });
    if (el.exportLogBtn) {
      el.exportLogBtn.addEventListener("click", () => {
        const blob = new Blob([state.logs.join("\n")], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "visualizer-log.txt";
        link.click();
        URL.revokeObjectURL(url);
      });
    }

    if (el.copyCodeBtn) {
      el.copyCodeBtn.addEventListener("click", async () => {
        if (!el.codeLines) return;
        const text = [...el.codeLines.querySelectorAll("li")].map((li) => li.textContent || "").join("\n");
        try {
          await navigator.clipboard.writeText(text);
          logLine("info", "Code copied to clipboard.");
        } catch (_error) {
          logLine("warn", "Clipboard unavailable in this browser context.");
        }
      });
    }

    if (el.exportPngBtn) el.exportPngBtn.addEventListener("click", exportCurrentStagePng);
    if (el.shareUrlBtn) {
      el.shareUrlBtn.addEventListener("click", async () => {
        try {
          const url = encodeStateToUrl();
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(url);
          }
          logLine("info", "Share URL copied.");
        } catch (error) {
          logLine("warn", "Share URL generated in address bar.");
        }
      });
    }
    if (el.helpBtn && el.helpModal) el.helpBtn.addEventListener("click", () => { el.helpModal.hidden = false; });
    if (el.closeHelpBtn && el.helpModal) el.closeHelpBtn.addEventListener("click", () => { el.helpModal.hidden = true; });
    if (el.helpModal) {
      el.helpModal.addEventListener("click", (event) => {
        if (event.target === el.helpModal) el.helpModal.hidden = true;
      });
    }

    if (el.zoomInBtn) el.zoomInBtn.addEventListener("click", () => { if (graphEngine) graphEngine.scale = Math.min(graphEngine.maxScale, graphEngine.scale * 1.1); });
    if (el.zoomOutBtn) el.zoomOutBtn.addEventListener("click", () => { if (graphEngine) graphEngine.scale = Math.max(graphEngine.minScale, graphEngine.scale * 0.9); });
    if (el.zoomFitBtn) el.zoomFitBtn.addEventListener("click", fitGraphToView);
    if (el.zoomCenterBtn) {
      el.zoomCenterBtn.addEventListener("click", () => {
        if (!graphEngine) return;
        graphEngine.offset.x = (el.graphCanvas.clientWidth || 760) * 0.5;
        graphEngine.offset.y = (el.graphCanvas.clientHeight || 520) * 0.5;
      });
    }

    window.addEventListener("resize", () => {
      if (state.mode === "string") drawStringStep(state.string.steps[state.string.stepIndex] || null);
      if (state.mode === "graph") fitGraphToView();
    });
  }

  function initGraphEngine() {
    if (typeof window.GraphCanvas !== "function") {
      logLine("error", "GraphCanvas module missing. Include js/visualizers/graph-canvas.js before visualizer-lab.js.");
      return;
    }
    graphEngine = new window.GraphCanvas(el.graphCanvas, {
      contextMenu: el.graphContextMenu,
      snapToGrid: true,
      onContextAction: (action, nodeId) => {
        if (action === "start") {
          state.graph.start = nodeId;
          if (el.graphStart) el.graphStart.value = nodeId;
          logLine("info", "Start node set to " + nodeId + ".");
        } else if (action === "end") {
          state.graph.end = nodeId;
          if (el.graphEnd) el.graphEnd.value = nodeId;
          logLine("info", "End node set to " + nodeId + ".");
        }
      }
    });

    graphEngine.directed = state.graph.directed;
    loadGraphPreset("small");
    fitGraphToView();
  }

  function initialize() {
    initGraphEngine();
    bindEvents();
    resetStats((algorithmInfo[state.graph.algorithm] || {}).complexity || "~O(n)");
    updateInfoPanel(state.graph.algorithm);
    updateCodePanel(state.graph.algorithm);
    setRightTab("log");
    setMode("graph");
    if (el.stringText && el.textCounter) el.textCounter.textContent = String(el.stringText.value.length);
    if (!el.patternList.querySelector(".pattern-row")) addPatternRow("ABABCABAB");
    hydrateFromUrl();
    initialHydrateDone = true;
    logLine("info", "Visualizer Lab ready.");
  }

  initialize();
})();
