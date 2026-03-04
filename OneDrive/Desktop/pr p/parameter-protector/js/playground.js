(() => {
  "use strict";

  const dom = {
    select: document.getElementById("algorithmSelect"),
    runBtn: document.getElementById("runBtn"),
    resetBtn: document.getElementById("resetBtn"),
    shareBtn: document.getElementById("shareBtn"),
    clearConsoleBtn: document.getElementById("clearConsoleBtn"),
    codeArea: document.getElementById("codeEditorArea"),
    consoleOutput: document.getElementById("consoleOutput"),
    vizTitle: document.getElementById("vizTitle"),
    vizMeta: document.getElementById("vizMeta"),
    canvas: document.getElementById("playCanvas"),
    refName: document.getElementById("refName"),
    refSummary: document.getElementById("refSummary"),
    refComplexity: document.getElementById("refComplexity"),
    refMistakes: document.getElementById("refMistakes")
  };

  const state = {
    editor: null,
    canvasContext: null,
    currentAlgorithmId: "",
    editedCodeById: new Map(),
    defaultCodeById: new Map(),
    currentInput: null,
    currentFamily: "graph",
    currentSteps: [],
    currentStepIndex: 0,
    stepIntervalHandle: null,
    renderScale: 1
  };

  const GRAPH_COLORS = {
    bg: "#0b1220",
    grid: "rgba(148, 163, 184, 0.12)",
    edge: "rgba(148, 163, 184, 0.36)",
    edgeActive: "#22d3ee",
    edgeSelected: "#34d399",
    node: "#162238",
    nodeStroke: "rgba(148, 163, 184, 0.55)",
    nodeVisited: "#163f34",
    nodeActive: "#f59e0b",
    nodeText: "#e5f0ff",
    label: "#9ec6e2"
  };

  function createTraversalInput() {
    return {
      directed: false,
      nodes: ["A", "B", "C", "D", "E", "F", "G"],
      edges: [
        { from: "A", to: "B", w: 1 },
        { from: "A", to: "C", w: 1 },
        { from: "B", to: "D", w: 1 },
        { from: "C", to: "D", w: 1 },
        { from: "C", to: "E", w: 1 },
        { from: "D", to: "F", w: 1 },
        { from: "E", to: "G", w: 1 },
        { from: "F", to: "G", w: 1 }
      ],
      start: "A",
      target: "G"
    };
  }

  function createWeightedInput() {
    return {
      directed: false,
      nodes: ["A", "B", "C", "D", "E", "F"],
      edges: [
        { from: "A", to: "B", w: 4 },
        { from: "A", to: "C", w: 2 },
        { from: "B", to: "C", w: 1 },
        { from: "B", to: "D", w: 5 },
        { from: "C", to: "D", w: 8 },
        { from: "C", to: "E", w: 10 },
        { from: "D", to: "E", w: 2 },
        { from: "D", to: "F", w: 6 },
        { from: "E", to: "F", w: 3 }
      ],
      start: "A",
      target: "F"
    };
  }

  function createDagInput() {
    return {
      directed: true,
      nodes: ["S", "A", "B", "C", "D", "E"],
      edges: [
        { from: "S", to: "A", w: 1 },
        { from: "S", to: "B", w: 1 },
        { from: "A", to: "C", w: 1 },
        { from: "B", to: "C", w: 1 },
        { from: "B", to: "D", w: 1 },
        { from: "C", to: "E", w: 1 },
        { from: "D", to: "E", w: 1 }
      ],
      start: "S",
      target: "E"
    };
  }

  function createSinglePatternInput() {
    return {
      text: "ABABDABACDABABCABABXABABCABAB",
      pattern: "ABABCABAB"
    };
  }

  function createRollingHashInput() {
    return {
      text: "AABAACAADAABAABA",
      pattern: "AABA",
      base: 256,
      prime: 101
    };
  }

  function createMultiPatternInput() {
    return {
      text: "error timeout warning critical timeout error",
      patterns: ["error", "timeout", "critical"]
    };
  }

  function createAlgorithmRegistry() {
    const templates = createTemplateLibrary();
    return [
      {
        id: "bfs",
        name: "Breadth-First Search (BFS)",
        family: "graph",
        complexity: "Time O(V + E), Space O(V)",
        summary: "Level-order traversal that explores nearest nodes first.",
        mistakes: ["Forgetting to mark visited when enqueued.", "Using a stack behavior instead of FIFO queue."],
        inputFactory: createTraversalInput,
        template: templates.bfs
      },
      {
        id: "dfs",
        name: "Depth-First Search (DFS)",
        family: "graph",
        complexity: "Time O(V + E), Space O(V)",
        summary: "Explores one branch deeply before backtracking.",
        mistakes: ["Missing visited checks causing cycles.", "Recursion depth overflow on large graphs."],
        inputFactory: createTraversalInput,
        template: templates.dfs
      },
      {
        id: "dijkstra",
        name: "Dijkstra's Algorithm",
        family: "graph",
        complexity: "Time O((V + E) log V), Space O(V)",
        summary: "Computes shortest paths with non-negative edge weights.",
        mistakes: ["Using negative edges.", "Not relaxing both directions for undirected graphs."],
        inputFactory: createWeightedInput,
        template: templates.dijkstra
      },
      {
        id: "bellman-ford",
        name: "Bellman-Ford",
        family: "graph",
        complexity: "Time O(VE), Space O(V)",
        summary: "Handles negative weights and detects negative cycles.",
        mistakes: ["Skipping the V-1 relaxation phases.", "Ignoring negative-cycle check."],
        inputFactory: createWeightedInput,
        template: templates.bellmanFord
      },
      {
        id: "floyd-warshall",
        name: "Floyd-Warshall",
        family: "graph",
        complexity: "Time O(V^3), Space O(V^2)",
        summary: "All-pairs shortest path via dynamic programming.",
        mistakes: ["Wrong matrix initialization.", "Mutating matrix with wrong loop order."],
        inputFactory: createWeightedInput,
        template: templates.floydWarshall
      },
      {
        id: "prim",
        name: "Prim's MST",
        family: "graph",
        complexity: "Time O(E log V), Space O(V)",
        summary: "Builds minimum spanning tree by growing one frontier.",
        mistakes: ["Selecting edges that create a disconnected forest.", "Not updating best edge keys correctly."],
        inputFactory: createWeightedInput,
        template: templates.prim
      },
      {
        id: "kruskal",
        name: "Kruskal's MST",
        family: "graph",
        complexity: "Time O(E log E), Space O(V)",
        summary: "Sorts edges and unions disjoint components.",
        mistakes: ["Missing union-find path compression.", "Not guarding against cycles."],
        inputFactory: createWeightedInput,
        template: templates.kruskal
      },
      {
        id: "topological-sort",
        name: "Topological Sort",
        family: "graph",
        complexity: "Time O(V + E), Space O(V)",
        summary: "Orders DAG vertices so every edge points forward.",
        mistakes: ["Running on cyclic graphs without detection.", "Incorrectly updating in-degrees."],
        inputFactory: createDagInput,
        template: templates.topologicalSort
      },
      {
        id: "naive-string",
        name: "Naive String Matching",
        family: "string",
        complexity: "Time O(nm), Space O(1)",
        summary: "Slides pattern one index at a time and compares directly.",
        mistakes: ["Off-by-one bounds at window end.", "Not resetting match flag after mismatch."],
        inputFactory: createSinglePatternInput,
        template: templates.naiveString
      },
      {
        id: "kmp",
        name: "Knuth-Morris-Pratt (KMP)",
        family: "string",
        complexity: "Time O(n + m), Space O(m)",
        summary: "Uses failure function to skip redundant comparisons.",
        mistakes: ["Incorrect failure table transitions.", "Resetting j to 0 instead of lps[j-1]."],
        inputFactory: createSinglePatternInput,
        template: templates.kmp
      },
      {
        id: "rabin-karp",
        name: "Rabin-Karp",
        family: "string",
        complexity: "Average O(n + m), Worst O(nm)",
        summary: "Compares rolling hashes before verifying substrings.",
        mistakes: ["Forgetting modulo normalization.", "Using a poor prime causing collisions."],
        inputFactory: createRollingHashInput,
        template: templates.rabinKarp
      },
      {
        id: "aho-corasick",
        name: "Aho-Corasick",
        family: "string",
        complexity: "Time O(n + total pattern length + matches)",
        summary: "Finite automaton for simultaneous multi-pattern matching.",
        mistakes: ["Not propagating failure outputs.", "Missing fallback transitions."],
        inputFactory: createMultiPatternInput,
        template: templates.ahoCorasick
      },
      {
        id: "boyer-moore",
        name: "Boyer-Moore (Bad Character)",
        family: "string",
        complexity: "Best O(n/m), Worst O(nm)",
        summary: "Compares from right to left and jumps on mismatch.",
        mistakes: ["Incorrect shift after mismatch.", "Not handling absent characters in table."],
        inputFactory: createSinglePatternInput,
        template: templates.boyerMoore
      },
      {
        id: "z-algorithm",
        name: "Z-Algorithm",
        family: "string",
        complexity: "Time O(n + m), Space O(n + m)",
        summary: "Uses Z-array over pattern + delimiter + text.",
        mistakes: ["Wrong Z-box updates.", "Using delimiter that appears in inputs."],
        inputFactory: createSinglePatternInput,
        template: templates.zAlgorithm
      }
    ];
  }

  const algorithms = createAlgorithmRegistry();
  const algorithmById = new Map(algorithms.map((algorithm) => [algorithm.id, algorithm]));

  function createTemplateLibrary() {
    return {
      bfs: [
        "function runAlgorithm(input) {",
        "  const adjacency = new Map();",
        "  for (const node of input.nodes) adjacency.set(node, []);",
        "  for (const edge of input.edges) {",
        "    adjacency.get(edge.from).push(edge.to);",
        "    if (!input.directed) adjacency.get(edge.to).push(edge.from);",
        "  }",
        "  const queue = [input.start];",
        "  const seen = new Set([input.start]);",
        "  const steps = [];",
        "  while (queue.length > 0) {",
        "    const node = queue.shift();",
        "    steps.push({ activeNode: node, visited: Array.from(seen), queue: [node].concat(queue), label: 'Visit ' + node });",
        "    for (const next of adjacency.get(node)) {",
        "      if (seen.has(next)) continue;",
        "      seen.add(next);",
        "      queue.push(next);",
        "      steps.push({ activeNode: next, activeEdge: [node, next], visited: Array.from(seen), queue: queue.slice(), label: 'Discover ' + next });",
        "    }",
        "  }",
        "  return { type: 'graph', steps: steps, summary: { visitedCount: seen.size } };",
        "}"
      ].join("\n"),
      dfs: [
        "function runAlgorithm(input) {",
        "  const adjacency = new Map();",
        "  for (const node of input.nodes) adjacency.set(node, []);",
        "  for (const edge of input.edges) {",
        "    adjacency.get(edge.from).push(edge.to);",
        "    if (!input.directed) adjacency.get(edge.to).push(edge.from);",
        "  }",
        "  const stack = [input.start];",
        "  const seen = new Set();",
        "  const steps = [];",
        "  while (stack.length > 0) {",
        "    const node = stack.pop();",
        "    if (seen.has(node)) continue;",
        "    seen.add(node);",
        "    steps.push({ activeNode: node, visited: Array.from(seen), queue: stack.slice().reverse(), label: 'Visit ' + node });",
        "    const neighbors = adjacency.get(node).slice().reverse();",
        "    for (const next of neighbors) {",
        "      if (!seen.has(next)) {",
        "        stack.push(next);",
        "        steps.push({ activeNode: next, activeEdge: [node, next], visited: Array.from(seen), queue: stack.slice().reverse(), label: 'Push ' + next });",
        "      }",
        "    }",
        "  }",
        "  return { type: 'graph', steps: steps, summary: { visitedCount: seen.size } };",
        "}"
      ].join("\n"),
      dijkstra: [
        "function runAlgorithm(input) {",
        "  const adjacency = new Map();",
        "  for (const node of input.nodes) adjacency.set(node, []);",
        "  for (const edge of input.edges) {",
        "    adjacency.get(edge.from).push({ to: edge.to, w: edge.w });",
        "    if (!input.directed) adjacency.get(edge.to).push({ to: edge.from, w: edge.w });",
        "  }",
        "  const dist = Object.create(null);",
        "  for (const node of input.nodes) dist[node] = Infinity;",
        "  dist[input.start] = 0;",
        "  const done = new Set();",
        "  const steps = [];",
        "  while (done.size < input.nodes.length) {",
        "    let best = null;",
        "    for (const node of input.nodes) {",
        "      if (done.has(node)) continue;",
        "      if (best === null || dist[node] < dist[best]) best = node;",
        "    }",
        "    if (best === null || dist[best] === Infinity) break;",
        "    done.add(best);",
        "    steps.push({ activeNode: best, visited: Array.from(done), distances: Object.assign({}, dist), label: 'Extract ' + best });",
        "    for (const edge of adjacency.get(best)) {",
        "      if (done.has(edge.to)) continue;",
        "      const candidate = dist[best] + edge.w;",
        "      if (candidate < dist[edge.to]) {",
        "        dist[edge.to] = candidate;",
        "        steps.push({ activeNode: edge.to, activeEdge: [best, edge.to], visited: Array.from(done), distances: Object.assign({}, dist), label: 'Relax ' + best + ' -> ' + edge.to });",
        "      }",
        "    }",
        "  }",
        "  return { type: 'graph', steps: steps, summary: { distanceToTarget: dist[input.target], distances: dist } };",
        "}"
      ].join("\n"),
      bellmanFord: [
        "function runAlgorithm(input) {",
        "  const edges = [];",
        "  for (const edge of input.edges) {",
        "    edges.push({ from: edge.from, to: edge.to, w: edge.w });",
        "    if (!input.directed) edges.push({ from: edge.to, to: edge.from, w: edge.w });",
        "  }",
        "  const dist = Object.create(null);",
        "  for (const node of input.nodes) dist[node] = Infinity;",
        "  dist[input.start] = 0;",
        "  const steps = [];",
        "  for (let i = 0; i < input.nodes.length - 1; i += 1) {",
        "    let changed = false;",
        "    for (const edge of edges) {",
        "      if (dist[edge.from] === Infinity) continue;",
        "      const candidate = dist[edge.from] + edge.w;",
        "      if (candidate < dist[edge.to]) {",
        "        dist[edge.to] = candidate;",
        "        changed = true;",
        "        steps.push({ activeNode: edge.to, activeEdge: [edge.from, edge.to], distances: Object.assign({}, dist), visited: [edge.from, edge.to], label: 'Pass ' + (i + 1) + ': relax ' + edge.from + ' -> ' + edge.to });",
        "      }",
        "    }",
        "    if (!changed) break;",
        "  }",
        "  return { type: 'graph', steps: steps, summary: { distanceToTarget: dist[input.target], distances: dist } };",
        "}"
      ].join("\n"),
      floydWarshall: [
        "function runAlgorithm(input) {",
        "  const nodes = input.nodes;",
        "  const n = nodes.length;",
        "  const idx = Object.create(null);",
        "  for (let i = 0; i < n; i += 1) idx[nodes[i]] = i;",
        "  const dist = Array.from({ length: n }, function (_, r) {",
        "    return Array.from({ length: n }, function (_, c) { return r === c ? 0 : Infinity; });",
        "  });",
        "  for (const edge of input.edges) {",
        "    const u = idx[edge.from];",
        "    const v = idx[edge.to];",
        "    if (edge.w < dist[u][v]) dist[u][v] = edge.w;",
        "    if (!input.directed && edge.w < dist[v][u]) dist[v][u] = edge.w;",
        "  }",
        "  const steps = [];",
        "  for (let k = 0; k < n; k += 1) {",
        "    for (let i = 0; i < n; i += 1) {",
        "      for (let j = 0; j < n; j += 1) {",
        "        const candidate = dist[i][k] + dist[k][j];",
        "        if (candidate < dist[i][j]) {",
        "          dist[i][j] = candidate;",
        "          const distances = Object.create(null);",
        "          for (let p = 0; p < n; p += 1) distances[nodes[p]] = dist[idx[input.start]][p];",
        "          steps.push({ activeNode: nodes[k], activeEdge: [nodes[i], nodes[j]], visited: [nodes[k]], distances: distances, label: 'Use ' + nodes[k] + ' as intermediate' });",
        "        }",
        "      }",
        "    }",
        "  }",
        "  return { type: 'graph', steps: steps, summary: { matrix: dist } };",
        "}"
      ].join("\n"),
      prim: [
        "function runAlgorithm(input) {",
        "  const adjacency = new Map();",
        "  for (const node of input.nodes) adjacency.set(node, []);",
        "  for (const edge of input.edges) {",
        "    adjacency.get(edge.from).push({ to: edge.to, w: edge.w });",
        "    adjacency.get(edge.to).push({ to: edge.from, w: edge.w });",
        "  }",
        "  const visited = new Set([input.start]);",
        "  const chosen = [];",
        "  const steps = [];",
        "  while (visited.size < input.nodes.length) {",
        "    let bestEdge = null;",
        "    for (const from of visited) {",
        "      for (const edge of adjacency.get(from)) {",
        "        if (visited.has(edge.to)) continue;",
        "        if (!bestEdge || edge.w < bestEdge.w) bestEdge = { from: from, to: edge.to, w: edge.w };",
        "      }",
        "    }",
        "    if (!bestEdge) break;",
        "    visited.add(bestEdge.to);",
        "    chosen.push([bestEdge.from, bestEdge.to]);",
        "    steps.push({ activeNode: bestEdge.to, activeEdge: [bestEdge.from, bestEdge.to], selectedEdges: chosen.slice(), visited: Array.from(visited), label: 'Add edge ' + bestEdge.from + ' -> ' + bestEdge.to });",
        "  }",
        "  return { type: 'graph', steps: steps, summary: { selectedEdges: chosen } };",
        "}"
      ].join("\n"),
      kruskal: [
        "function runAlgorithm(input) {",
        "  const parent = Object.create(null);",
        "  const rank = Object.create(null);",
        "  for (const node of input.nodes) {",
        "    parent[node] = node;",
        "    rank[node] = 0;",
        "  }",
        "  function find(x) {",
        "    if (parent[x] !== x) parent[x] = find(parent[x]);",
        "    return parent[x];",
        "  }",
        "  function unite(a, b) {",
        "    const ra = find(a);",
        "    const rb = find(b);",
        "    if (ra === rb) return false;",
        "    if (rank[ra] < rank[rb]) parent[ra] = rb;",
        "    else if (rank[ra] > rank[rb]) parent[rb] = ra;",
        "    else { parent[rb] = ra; rank[ra] += 1; }",
        "    return true;",
        "  }",
        "  const sorted = input.edges.slice().sort(function (a, b) { return a.w - b.w; });",
        "  const selected = [];",
        "  const visited = new Set();",
        "  const steps = [];",
        "  for (const edge of sorted) {",
        "    if (!unite(edge.from, edge.to)) continue;",
        "    selected.push([edge.from, edge.to]);",
        "    visited.add(edge.from);",
        "    visited.add(edge.to);",
        "    steps.push({ activeNode: edge.to, activeEdge: [edge.from, edge.to], selectedEdges: selected.slice(), visited: Array.from(visited), label: 'Union ' + edge.from + ' and ' + edge.to });",
        "    if (selected.length === input.nodes.length - 1) break;",
        "  }",
        "  return { type: 'graph', steps: steps, summary: { selectedEdges: selected } };",
        "}"
      ].join("\n"),
      topologicalSort: [
        "function runAlgorithm(input) {",
        "  const adjacency = new Map();",
        "  const indegree = Object.create(null);",
        "  for (const node of input.nodes) {",
        "    adjacency.set(node, []);",
        "    indegree[node] = 0;",
        "  }",
        "  for (const edge of input.edges) {",
        "    adjacency.get(edge.from).push(edge.to);",
        "    indegree[edge.to] += 1;",
        "  }",
        "  const queue = [];",
        "  for (const node of input.nodes) if (indegree[node] === 0) queue.push(node);",
        "  const order = [];",
        "  const steps = [];",
        "  while (queue.length > 0) {",
        "    const node = queue.shift();",
        "    order.push(node);",
        "    steps.push({ activeNode: node, visited: order.slice(), queue: queue.slice(), label: 'Output ' + node });",
        "    for (const next of adjacency.get(node)) {",
        "      indegree[next] -= 1;",
        "      steps.push({ activeNode: next, activeEdge: [node, next], visited: order.slice(), queue: queue.slice(), label: 'Decrease indegree of ' + next });",
        "      if (indegree[next] === 0) queue.push(next);",
        "    }",
        "  }",
        "  return { type: 'graph', steps: steps, summary: { order: order } };",
        "}"
      ].join("\n"),
      naiveString: [
        "function runAlgorithm(input) {",
        "  const text = input.text;",
        "  const pattern = input.pattern;",
        "  const n = text.length;",
        "  const m = pattern.length;",
        "  const steps = [];",
        "  const matches = [];",
        "  for (let i = 0; i <= n - m; i += 1) {",
        "    let ok = true;",
        "    for (let j = 0; j < m; j += 1) {",
        "      steps.push({ index: i + j, windowStart: i, windowEnd: i + m - 1, matches: matches.slice(), label: 'Compare text[' + (i + j) + '] with pattern[' + j + ']' });",
        "      if (text[i + j] !== pattern[j]) { ok = false; break; }",
        "    }",
        "    if (ok) {",
        "      const match = { start: i, end: i + m - 1, pattern: pattern };",
        "      matches.push(match);",
        "      steps.push({ index: i, windowStart: i, windowEnd: i + m - 1, matches: matches.slice(), label: 'Match at index ' + i });",
        "    }",
        "  }",
        "  return { type: 'string', steps: steps, matches: matches };",
        "}"
      ].join("\n"),
      kmp: [
        "function runAlgorithm(input) {",
        "  const text = input.text;",
        "  const pattern = input.pattern;",
        "  const m = pattern.length;",
        "  const lps = Array(m).fill(0);",
        "  for (let i = 1, len = 0; i < m;) {",
        "    if (pattern[i] === pattern[len]) { len += 1; lps[i] = len; i += 1; }",
        "    else if (len > 0) len = lps[len - 1];",
        "    else { lps[i] = 0; i += 1; }",
        "  }",
        "  const steps = [];",
        "  const matches = [];",
        "  for (let i = 0, j = 0; i < text.length;) {",
        "    steps.push({ index: i, windowStart: i - j, windowEnd: i - j + m - 1, matches: matches.slice(), label: 'Compare i=' + i + ', j=' + j });",
        "    if (text[i] === pattern[j]) { i += 1; j += 1; }",
        "    if (j === m) {",
        "      const start = i - j;",
        "      matches.push({ start: start, end: start + m - 1, pattern: pattern });",
        "      steps.push({ index: start, windowStart: start, windowEnd: start + m - 1, matches: matches.slice(), label: 'Match at index ' + start });",
        "      j = lps[j - 1];",
        "    } else if (i < text.length && text[i] !== pattern[j]) {",
        "      j = j > 0 ? lps[j - 1] : 0;",
        "      if (j === 0 && text[i] !== pattern[0]) i += 1;",
        "    }",
        "  }",
        "  return { type: 'string', steps: steps, matches: matches, summary: { failureTable: lps } };",
        "}"
      ].join("\n"),
      rabinKarp: [
        "function runAlgorithm(input) {",
        "  const text = input.text;",
        "  const pattern = input.pattern;",
        "  const n = text.length;",
        "  const m = pattern.length;",
        "  const base = input.base || 256;",
        "  const prime = input.prime || 101;",
        "  let h = 1;",
        "  for (let i = 0; i < m - 1; i += 1) h = (h * base) % prime;",
        "  let pHash = 0;",
        "  let tHash = 0;",
        "  for (let i = 0; i < m; i += 1) {",
        "    pHash = (base * pHash + pattern.charCodeAt(i)) % prime;",
        "    tHash = (base * tHash + text.charCodeAt(i)) % prime;",
        "  }",
        "  const matches = [];",
        "  const steps = [];",
        "  for (let i = 0; i <= n - m; i += 1) {",
        "    const label = 'Window ' + i + ' hash=' + tHash;",
        "    steps.push({ index: i, windowStart: i, windowEnd: i + m - 1, hash: tHash, matches: matches.slice(), label: label });",
        "    if (pHash === tHash) {",
        "      let ok = true;",
        "      for (let j = 0; j < m; j += 1) { if (text[i + j] !== pattern[j]) { ok = false; break; } }",
        "      if (ok) {",
        "        matches.push({ start: i, end: i + m - 1, pattern: pattern });",
        "        steps.push({ index: i, windowStart: i, windowEnd: i + m - 1, hash: tHash, matches: matches.slice(), label: 'Match at index ' + i });",
        "      }",
        "    }",
        "    if (i < n - m) {",
        "      tHash = (base * (tHash - text.charCodeAt(i) * h) + text.charCodeAt(i + m)) % prime;",
        "      if (tHash < 0) tHash += prime;",
        "    }",
        "  }",
        "  return { type: 'string', steps: steps, matches: matches };",
        "}"
      ].join("\n"),
      ahoCorasick: [
        "function runAlgorithm(input) {",
        "  const patterns = input.patterns || [];",
        "  const text = input.text || '';",
        "  const trie = [{ next: Object.create(null), fail: 0, out: [] }];",
        "  for (const pattern of patterns) {",
        "    let node = 0;",
        "    for (const ch of pattern) {",
        "      if (trie[node].next[ch] == null) {",
        "        trie[node].next[ch] = trie.length;",
        "        trie.push({ next: Object.create(null), fail: 0, out: [] });",
        "      }",
        "      node = trie[node].next[ch];",
        "    }",
        "    trie[node].out.push(pattern);",
        "  }",
        "  const queue = [];",
        "  for (const ch in trie[0].next) queue.push(trie[0].next[ch]);",
        "  while (queue.length > 0) {",
        "    const v = queue.shift();",
        "    for (const ch in trie[v].next) {",
        "      const u = trie[v].next[ch];",
        "      queue.push(u);",
        "      let f = trie[v].fail;",
        "      while (f > 0 && trie[f].next[ch] == null) f = trie[f].fail;",
        "      if (trie[f].next[ch] != null) f = trie[f].next[ch];",
        "      trie[u].fail = f;",
        "      trie[u].out = trie[u].out.concat(trie[f].out);",
        "    }",
        "  }",
        "  const steps = [];",
        "  const matches = [];",
        "  let node = 0;",
        "  for (let i = 0; i < text.length; i += 1) {",
        "    const ch = text[i];",
        "    while (node > 0 && trie[node].next[ch] == null) node = trie[node].fail;",
        "    if (trie[node].next[ch] != null) node = trie[node].next[ch];",
        "    if (trie[node].out.length > 0) {",
        "      for (const pattern of trie[node].out) {",
        "        const start = i - pattern.length + 1;",
        "        matches.push({ start: start, end: i, pattern: pattern });",
        "      }",
        "    }",
        "    steps.push({ index: i, windowStart: Math.max(0, i - 10), windowEnd: i, matches: matches.slice(), label: 'State ' + node + ' after ' + ch });",
        "  }",
        "  return { type: 'string', steps: steps, matches: matches, summary: { states: trie.length } };",
        "}"
      ].join("\n"),
      boyerMoore: [
        "function runAlgorithm(input) {",
        "  const text = input.text;",
        "  const pattern = input.pattern;",
        "  const n = text.length;",
        "  const m = pattern.length;",
        "  const bad = Object.create(null);",
        "  for (let i = 0; i < m; i += 1) bad[pattern[i]] = i;",
        "  const steps = [];",
        "  const matches = [];",
        "  let s = 0;",
        "  while (s <= n - m) {",
        "    let j = m - 1;",
        "    while (j >= 0 && pattern[j] === text[s + j]) {",
        "      steps.push({ index: s + j, windowStart: s, windowEnd: s + m - 1, matches: matches.slice(), label: 'Match at j=' + j });",
        "      j -= 1;",
        "    }",
        "    if (j < 0) {",
        "      matches.push({ start: s, end: s + m - 1, pattern: pattern });",
        "      steps.push({ index: s, windowStart: s, windowEnd: s + m - 1, matches: matches.slice(), label: 'Found at ' + s });",
        "      s += s + m < n ? m - (bad[text[s + m]] != null ? bad[text[s + m]] : -1) : 1;",
        "    } else {",
        "      const shift = Math.max(1, j - (bad[text[s + j]] != null ? bad[text[s + j]] : -1));",
        "      steps.push({ index: s + j, windowStart: s, windowEnd: s + m - 1, matches: matches.slice(), label: 'Mismatch, shift=' + shift });",
        "      s += shift;",
        "    }",
        "  }",
        "  return { type: 'string', steps: steps, matches: matches };",
        "}"
      ].join("\n"),
      zAlgorithm: [
        "function runAlgorithm(input) {",
        "  const text = input.text;",
        "  const pattern = input.pattern;",
        "  const joined = pattern + '$' + text;",
        "  const z = Array(joined.length).fill(0);",
        "  let left = 0;",
        "  let right = 0;",
        "  const steps = [];",
        "  const matches = [];",
        "  for (let i = 1; i < joined.length; i += 1) {",
        "    if (i <= right) z[i] = Math.min(right - i + 1, z[i - left]);",
        "    while (i + z[i] < joined.length && joined[z[i]] === joined[i + z[i]]) z[i] += 1;",
        "    if (i + z[i] - 1 > right) { left = i; right = i + z[i] - 1; }",
        "    if (i > pattern.length && z[i] === pattern.length) {",
        "      const start = i - pattern.length - 1;",
        "      matches.push({ start: start, end: start + pattern.length - 1, pattern: pattern });",
        "    }",
        "    const textIndex = Math.max(0, i - pattern.length - 1);",
        "    steps.push({ index: textIndex, windowStart: textIndex, windowEnd: textIndex + pattern.length - 1, matches: matches.slice(), label: 'Z[' + i + ']=' + z[i] });",
        "  }",
        "  return { type: 'string', steps: steps, matches: matches, summary: { zValues: z } };",
        "}"
      ].join("\n")
    };
  }

  function safeClone(value) {
    if (typeof structuredClone === "function") {
      return structuredClone(value);
    }
    return JSON.parse(JSON.stringify(value));
  }

  function logLine(message, level) {
    if (!dom.consoleOutput) return;
    const stamp = new Date().toLocaleTimeString("en-US", { hour12: false });
    const prefix = level === "error" ? "[ERR]" : level === "warn" ? "[WARN]" : "[INFO]";
    dom.consoleOutput.textContent += stamp + " " + prefix + " " + message + "\n";
    dom.consoleOutput.scrollTop = dom.consoleOutput.scrollHeight;
  }

  function setVizMeta(message) {
    if (dom.vizMeta) {
      dom.vizMeta.textContent = message;
    }
  }

  function setRunButtonBusy(busy) {
    if (!dom.runBtn) return;
    dom.runBtn.disabled = busy;
    dom.runBtn.textContent = busy ? "Running..." : "RUN";
  }

  function initializeEditor() {
    if (!dom.codeArea) return;
    if (typeof window.CodeMirror !== "function") {
      logLine("CodeMirror not found. Falling back to plain textarea.", "warn");
      state.editor = null;
      return;
    }

    state.editor = window.CodeMirror.fromTextArea(dom.codeArea, {
      mode: "javascript",
      theme: "material-darker",
      lineNumbers: true,
      tabSize: 2,
      indentUnit: 2,
      lineWrapping: false,
      autofocus: false
    });
  }

  function getEditorCode() {
    if (state.editor && typeof state.editor.getValue === "function") {
      return state.editor.getValue();
    }
    return dom.codeArea ? dom.codeArea.value : "";
  }

  function setEditorCode(code) {
    if (state.editor && typeof state.editor.setValue === "function") {
      state.editor.setValue(code);
      state.editor.focus();
      state.editor.setCursor({ line: 0, ch: 0 });
      return;
    }
    if (dom.codeArea) {
      dom.codeArea.value = code;
    }
  }

  function getCurrentAlgorithm() {
    return algorithmById.get(state.currentAlgorithmId) || algorithms[0];
  }

  function renderAlgorithmOptions() {
    if (!dom.select) return;
    dom.select.innerHTML = "";

    const graphGroup = document.createElement("optgroup");
    graphGroup.label = "Graph Algorithms";

    const stringGroup = document.createElement("optgroup");
    stringGroup.label = "String Matching";

    algorithms.forEach((algorithm) => {
      const option = document.createElement("option");
      option.value = algorithm.id;
      option.textContent = algorithm.name;
      if (algorithm.family === "graph") graphGroup.appendChild(option);
      else stringGroup.appendChild(option);
      state.defaultCodeById.set(algorithm.id, algorithm.template);
    });

    dom.select.appendChild(graphGroup);
    dom.select.appendChild(stringGroup);
  }

  function updateReferencePanel(algorithm) {
    if (!algorithm) return;
    if (dom.refName) dom.refName.textContent = algorithm.name;
    if (dom.refSummary) dom.refSummary.textContent = algorithm.summary;
    if (dom.refComplexity) dom.refComplexity.textContent = algorithm.complexity;

    if (dom.refMistakes) {
      dom.refMistakes.innerHTML = "";
      algorithm.mistakes.forEach((mistake) => {
        const item = document.createElement("li");
        item.textContent = mistake;
        dom.refMistakes.appendChild(item);
      });
    }
  }

  function stopStepPlayback() {
    if (state.stepIntervalHandle) {
      window.clearInterval(state.stepIntervalHandle);
      state.stepIntervalHandle = null;
    }
  }

  function onAlgorithmSelected(nextId, preferredCode) {
    const fallback = algorithms[0] ? algorithms[0].id : "";
    const targetId = algorithmById.has(nextId) ? nextId : fallback;
    if (!targetId) return;

    if (state.currentAlgorithmId) {
      state.editedCodeById.set(state.currentAlgorithmId, getEditorCode());
    }

    state.currentAlgorithmId = targetId;
    state.currentFamily = algorithmById.get(targetId).family;
    if (dom.select) dom.select.value = targetId;

    const defaultCode = state.defaultCodeById.get(targetId) || "";
    const restoredCode = typeof preferredCode === "string"
      ? preferredCode
      : (state.editedCodeById.get(targetId) || defaultCode);

    setEditorCode(restoredCode);
    state.currentInput = safeClone(algorithmById.get(targetId).inputFactory());
    state.currentSteps = [];
    state.currentStepIndex = 0;
    stopStepPlayback();
    updateReferencePanel(algorithmById.get(targetId));
    drawCurrentFrame();
    logLine("Loaded " + algorithmById.get(targetId).name + " template.");
  }

  function setupCanvas() {
    if (!dom.canvas) return;
    const ctx = dom.canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = dom.canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      dom.canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      dom.canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      state.renderScale = dpr;
      drawCurrentFrame();
    };

    state.canvasContext = ctx;
    resize();
    window.addEventListener("resize", resize);
    if (typeof ResizeObserver === "function" && dom.canvas.parentElement) {
      const observer = new ResizeObserver(resize);
      observer.observe(dom.canvas.parentElement);
    }
  }

  function drawCurrentFrame() {
    const algorithm = getCurrentAlgorithm();
    const ctx = state.canvasContext;
    if (!algorithm || !ctx || !dom.canvas) return;

    if (dom.vizTitle) {
      dom.vizTitle.textContent = algorithm.name + " Visualization";
    }

    const width = dom.canvas.width / state.renderScale;
    const height = dom.canvas.height / state.renderScale;
    const step = state.currentSteps[state.currentStepIndex] || null;

    ctx.clearRect(0, 0, width, height);

    if (algorithm.family === "graph") {
      drawGraphFrame(ctx, width, height, state.currentInput, step);
    } else {
      drawStringFrame(ctx, width, height, state.currentInput, step);
    }
  }

  function drawGrid(ctx, width, height) {
    ctx.save();
    ctx.strokeStyle = GRAPH_COLORS.grid;
    ctx.lineWidth = 1;
    const gap = 28;
    for (let x = 0; x <= width; x += gap) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y <= height; y += gap) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function buildNodePositions(nodes, width, height) {
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.max(80, Math.min(width, height) * 0.34);
    const positions = new Map();
    nodes.forEach((node, index) => {
      const angle = (Math.PI * 2 * index) / Math.max(1, nodes.length) - Math.PI / 2;
      positions.set(node, {
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius
      });
    });
    return positions;
  }

  function edgeKey(from, to, directed) {
    if (directed) return from + ">" + to;
    return from < to ? from + "<>" + to : to + "<>" + from;
  }

  function drawEdgeArrow(ctx, fromX, fromY, toX, toY) {
    const angle = Math.atan2(toY - fromY, toX - fromX);
    const size = 7;
    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(toX - Math.cos(angle - Math.PI / 6) * size, toY - Math.sin(angle - Math.PI / 6) * size);
    ctx.lineTo(toX - Math.cos(angle + Math.PI / 6) * size, toY - Math.sin(angle + Math.PI / 6) * size);
    ctx.closePath();
    ctx.fill();
  }

  function drawGraphFrame(ctx, width, height, input, step) {
    const graph = input || createTraversalInput();
    const visited = new Set(Array.isArray(step && step.visited) ? step.visited : []);
    const activeNode = step && step.activeNode ? step.activeNode : null;
    const directed = Boolean(graph.directed);
    const activeEdge = step && Array.isArray(step.activeEdge) ? edgeKey(step.activeEdge[0], step.activeEdge[1], directed) : "";
    const selectedEdges = new Set(
      Array.isArray(step && step.selectedEdges)
        ? step.selectedEdges.map((pair) => edgeKey(pair[0], pair[1], directed))
        : []
    );

    ctx.save();
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#0b1220");
    gradient.addColorStop(1, "#111f34");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    drawGrid(ctx, width, height);

    const positions = buildNodePositions(graph.nodes, width, height);
    graph.edges.forEach((edge) => {
      const from = positions.get(edge.from);
      const to = positions.get(edge.to);
      if (!from || !to) return;
      const key = edgeKey(edge.from, edge.to, directed);
      const color = selectedEdges.has(key)
        ? GRAPH_COLORS.edgeSelected
        : key === activeEdge
          ? GRAPH_COLORS.edgeActive
          : GRAPH_COLORS.edge;

      ctx.strokeStyle = color;
      ctx.lineWidth = key === activeEdge || selectedEdges.has(key) ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();

      ctx.fillStyle = "#8cb8dc";
      ctx.font = "12px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const mx = (from.x + to.x) / 2;
      const my = (from.y + to.y) / 2;
      if (typeof edge.w === "number") ctx.fillText(String(edge.w), mx, my - 10);

      if (directed) {
        ctx.fillStyle = color;
        const tx = from.x + (to.x - from.x) * 0.82;
        const ty = from.y + (to.y - from.y) * 0.82;
        drawEdgeArrow(ctx, from.x, from.y, tx, ty);
      }
    });

    graph.nodes.forEach((node) => {
      const point = positions.get(node);
      if (!point) return;
      const isActive = node === activeNode;
      const isVisited = visited.has(node);
      ctx.fillStyle = isActive ? GRAPH_COLORS.nodeActive : (isVisited ? GRAPH_COLORS.nodeVisited : GRAPH_COLORS.node);
      ctx.strokeStyle = GRAPH_COLORS.nodeStroke;
      ctx.lineWidth = isActive ? 3 : 2;
      ctx.beginPath();
      ctx.arc(point.x, point.y, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = GRAPH_COLORS.nodeText;
      ctx.font = "700 13px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(node, point.x, point.y);
    });

    if (step && step.distances && typeof step.distances === "object") {
      ctx.font = "11px monospace";
      ctx.fillStyle = GRAPH_COLORS.label;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      let y = 12;
      graph.nodes.forEach((node) => {
        const value = step.distances[node];
        if (value === undefined) return;
        const label = value === Infinity ? "inf" : String(value);
        ctx.fillText("dist(" + node + ") = " + label, 12, y);
        y += 16;
      });
    }

    if (step && Array.isArray(step.queue)) {
      ctx.fillStyle = GRAPH_COLORS.label;
      ctx.font = "12px monospace";
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillText("Queue/Frontier: " + step.queue.join(" -> "), width - 12, 12);
    }

    if (step && step.label) {
      ctx.fillStyle = "#d8ebff";
      ctx.font = "12px monospace";
      ctx.textAlign = "left";
      ctx.textBaseline = "bottom";
      ctx.fillText(step.label, 12, height - 12);
    }
    ctx.restore();
  }

  function drawStringFrame(ctx, width, height, input, step) {
    const data = input || createSinglePatternInput();
    const text = data.text || "";
    const matches = Array.isArray(step && step.matches) ? step.matches : [];
    const index = typeof (step && step.index) === "number" ? step.index : -1;
    const windowStart = typeof (step && step.windowStart) === "number" ? step.windowStart : -1;
    const windowEnd = typeof (step && step.windowEnd) === "number" ? step.windowEnd : -1;

    ctx.save();
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#0b1220");
    gradient.addColorStop(1, "#1a1f30");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    const boxWidth = 22;
    const boxHeight = 28;
    const startX = 16;
    const startY = 16;
    const columns = Math.max(12, Math.floor((width - startX * 2) / boxWidth));
    const colorByPattern = new Map();
    const palette = ["#22d3ee", "#34d399", "#f59e0b", "#a78bfa", "#fb7185", "#60a5fa"];
    let paletteIndex = 0;
    matches.forEach((match) => {
      const pattern = typeof match.pattern === "string" ? match.pattern : "match";
      if (!colorByPattern.has(pattern)) {
        colorByPattern.set(pattern, palette[paletteIndex % palette.length]);
        paletteIndex += 1;
      }
    });

    for (let i = 0; i < text.length; i += 1) {
      const row = Math.floor(i / columns);
      const col = i % columns;
      const x = startX + col * boxWidth;
      const y = startY + row * (boxHeight + 8);

      let fill = "rgba(148, 163, 184, 0.16)";
      let stroke = "rgba(148, 163, 184, 0.34)";
      matches.forEach((match) => {
        if (i >= match.start && i <= match.end) {
          fill = colorByPattern.get(match.pattern) + "44";
          stroke = colorByPattern.get(match.pattern);
        }
      });
      if (i >= windowStart && i <= windowEnd) {
        fill = "rgba(34, 211, 238, 0.22)";
        stroke = "#22d3ee";
      }
      if (i === index) {
        fill = "rgba(245, 158, 11, 0.34)";
        stroke = "#f59e0b";
      }

      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.6;
      drawRoundedRect(ctx, x, y, boxWidth - 2, boxHeight, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#dbeafe";
      ctx.font = "12px monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text[i], x + (boxWidth - 2) / 2, y + boxHeight / 2);
    }

    ctx.font = "12px monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    ctx.fillStyle = "#9cc8e4";
    const labelText = step && step.label ? step.label : "Edit code and click RUN to generate steps.";
    ctx.fillText(labelText, 12, height - 12);
    ctx.restore();
  }

  function drawRoundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(x, y, width, height, radius);
      return;
    }
    const r = Math.max(0, Math.min(radius, width / 2, height / 2));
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

  function normalizeResult(rawResult, fallbackFamily) {
    const base = Array.isArray(rawResult) ? { type: fallbackFamily, steps: rawResult } : (rawResult || {});
    const type = base.type === "string" || base.type === "graph" ? base.type : fallbackFamily;
    const steps = Array.isArray(base.steps) ? base.steps.map((step) => safeClone(step)) : [];
    const matches = Array.isArray(base.matches) ? base.matches.map((match) => safeClone(match)) : [];
    const summary = base.summary && typeof base.summary === "object" ? safeClone(base.summary) : {};
    return { type, steps, matches, summary };
  }

  function hasUnsafeCode(code) {
    const blockedPatterns = [
      /\b(?:window|document|localStorage|sessionStorage|XMLHttpRequest|WebSocket|importScripts)\b/,
      /\bfetch\s*\(/,
      /\bwhile\s*\(\s*true\s*\)/,
      /\bfor\s*\(\s*;\s*;\s*\)/,
      /\bsetInterval\s*\(/,
      /\bnew\s+Worker\s*\(/
    ];
    return blockedPatterns.some((pattern) => pattern.test(code));
  }

  function executeInSandbox(code, input, timeoutMs) {
    return new Promise((resolve, reject) => {
      const workerSource = [
        "self.onmessage = async (event) => {",
        "  const code = event.data.code;",
        "  const input = event.data.input;",
        "  try {",
        "    const runFactory = new Function(code + '\\nreturn typeof runAlgorithm === \"function\" ? runAlgorithm : null;');",
        "    const runAlgorithm = runFactory();",
        "    if (typeof runAlgorithm !== 'function') throw new Error('Define runAlgorithm(input, helpers).');",
        "    const helpers = {",
        "      clone: (value) => JSON.parse(JSON.stringify(value)),",
        "      pushStep: (steps, step) => { if (Array.isArray(steps)) steps.push(step); }",
        "    };",
        "    const result = await runAlgorithm(input, helpers);",
        "    self.postMessage({ ok: true, result: result });",
        "  } catch (error) {",
        "    self.postMessage({ ok: false, error: error && error.message ? error.message : String(error) });",
        "  }",
        "};"
      ].join("\n");

      const blob = new Blob([workerSource], { type: "application/javascript" });
      const objectUrl = URL.createObjectURL(blob);
      const worker = new Worker(objectUrl);
      const timeoutHandle = window.setTimeout(() => {
        worker.terminate();
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Execution timed out after " + timeoutMs + "ms."));
      }, timeoutMs);

      worker.onmessage = (event) => {
        window.clearTimeout(timeoutHandle);
        worker.terminate();
        URL.revokeObjectURL(objectUrl);
        if (event.data && event.data.ok) {
          resolve(event.data.result);
          return;
        }
        reject(new Error(event.data && event.data.error ? event.data.error : "Unknown execution error."));
      };

      worker.onerror = () => {
        window.clearTimeout(timeoutHandle);
        worker.terminate();
        URL.revokeObjectURL(objectUrl);
        reject(new Error("Sandbox worker crashed."));
      };

      worker.postMessage({
        code: code,
        input: safeClone(input)
      });
    });
  }

  function playSteps(steps) {
    stopStepPlayback();
    state.currentSteps = Array.isArray(steps) ? steps : [];
    state.currentStepIndex = 0;

    if (!state.currentSteps.length) {
      setVizMeta("No steps returned.");
      drawCurrentFrame();
      return;
    }

    const total = state.currentSteps.length;
    setVizMeta("Step 1 of " + total);
    drawCurrentFrame();

    if (total === 1) return;

    state.stepIntervalHandle = window.setInterval(() => {
      state.currentStepIndex += 1;
      if (state.currentStepIndex >= total) {
        state.currentStepIndex = total - 1;
        stopStepPlayback();
        setVizMeta("Completed " + total + " steps.");
        drawCurrentFrame();
        return;
      }
      const currentStep = state.currentSteps[state.currentStepIndex];
      const suffix = currentStep && currentStep.label ? " - " + currentStep.label : "";
      setVizMeta("Step " + (state.currentStepIndex + 1) + " of " + total + suffix);
      drawCurrentFrame();
    }, 380);
  }

  function summarizeResult(result) {
    const pieces = [];
    if (Array.isArray(result.matches) && result.matches.length) {
      pieces.push("matches=" + result.matches.length);
    }
    if (result.summary && typeof result.summary === "object") {
      Object.keys(result.summary).slice(0, 3).forEach((key) => {
        const value = result.summary[key];
        if (typeof value === "number" || typeof value === "string" || typeof value === "boolean") {
          pieces.push(key + "=" + value);
        }
      });
    }
    return pieces.length ? pieces.join(", ") : "No summary fields";
  }

  async function runCurrentCode() {
    const algorithm = getCurrentAlgorithm();
    if (!algorithm) return;

    const code = getEditorCode();
    if (!code.trim()) {
      logLine("Editor is empty. Load an algorithm first.", "warn");
      return;
    }

    if (hasUnsafeCode(code)) {
      logLine("Blocked by sandbox policy. Remove browser/network APIs or unbounded loops.", "error");
      return;
    }

    stopStepPlayback();
    state.currentInput = safeClone(algorithm.inputFactory());
    state.editedCodeById.set(algorithm.id, code);
    setRunButtonBusy(true);
    setVizMeta("Running...");
    const started = performance.now();
    logLine("Running " + algorithm.name + "...");

    try {
      const rawResult = await executeInSandbox(code, state.currentInput, 3000);
      const normalized = normalizeResult(rawResult, algorithm.family);
      const elapsed = (performance.now() - started).toFixed(1);
      playSteps(normalized.steps);
      logLine("Run completed in " + elapsed + "ms. Steps=" + normalized.steps.length + ". " + summarizeResult(normalized));
    } catch (error) {
      setVizMeta("Execution failed.");
      logLine(error.message || String(error), "error");
    } finally {
      setRunButtonBusy(false);
      drawCurrentFrame();
    }
  }

  function resetCurrentCode() {
    const current = getCurrentAlgorithm();
    if (!current) return;
    const defaultCode = state.defaultCodeById.get(current.id) || "";
    state.editedCodeById.set(current.id, defaultCode);
    setEditorCode(defaultCode);
    logLine("Reset code for " + current.name + ".");
  }

  function bytesToBase64(bytes) {
    let binary = "";
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    return btoa(binary);
  }

  function base64ToBytes(base64) {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  function encodeStatePayload(payload) {
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    return bytesToBase64(bytes);
  }

  function decodeStatePayload(encoded) {
    const bytes = base64ToBytes(encoded);
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  }

  async function shareCurrentState() {
    try {
      const encoded = encodeStatePayload({
        algorithmId: state.currentAlgorithmId,
        code: getEditorCode()
      });
      const url = new URL(window.location.href);
      url.searchParams.set("state", encoded);
      window.history.replaceState({}, "", url.toString());
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(url.toString());
        logLine("Share URL copied to clipboard.");
      } else {
        logLine("Share URL generated. Copy from address bar.");
      }
    } catch (error) {
      logLine("Unable to create share URL: " + (error.message || String(error)), "error");
    }
  }

  function hydrateFromUrlState() {
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get("state");
    if (!encoded) return null;
    try {
      const payload = decodeStatePayload(encoded);
      if (!payload || typeof payload !== "object") return null;
      return payload;
    } catch (_error) {
      logLine("Invalid URL state payload. Using defaults.", "warn");
      return null;
    }
  }

  function bindEvents() {
    if (dom.select) {
      dom.select.addEventListener("change", (event) => {
        const nextId = event.target.value;
        onAlgorithmSelected(nextId);
      });
    }
    if (dom.runBtn) dom.runBtn.addEventListener("click", runCurrentCode);
    if (dom.resetBtn) dom.resetBtn.addEventListener("click", resetCurrentCode);
    if (dom.shareBtn) dom.shareBtn.addEventListener("click", shareCurrentState);
    if (dom.clearConsoleBtn && dom.consoleOutput) {
      dom.clearConsoleBtn.addEventListener("click", () => {
        dom.consoleOutput.textContent = "";
      });
    }
  }

  function initialize() {
    renderAlgorithmOptions();
    initializeEditor();
    setupCanvas();
    bindEvents();

    const urlPayload = hydrateFromUrlState();
    const startingId = urlPayload && typeof urlPayload.algorithmId === "string" ? urlPayload.algorithmId : algorithms[0].id;
    const startingCode = urlPayload && typeof urlPayload.code === "string" ? urlPayload.code : undefined;
    onAlgorithmSelected(startingId, startingCode);

    if (startingCode) {
      logLine("Restored shared playground state from URL.");
    }
  }

  initialize();
})();
