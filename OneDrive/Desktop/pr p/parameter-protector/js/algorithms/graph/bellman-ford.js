// Graph Algorithm - Bellman-Ford Shortest Path
class BellmanFord {
  constructor(graph, vertices) {
    this.graph = graph;
    this.vertices = vertices;
    this.distances = {};
    this.parent = {};
    this.steps = [];
  }

  findShortest(source) {
    for (const vertex of this.vertices) {
      this.distances[vertex] = vertex === source ? 0 : Infinity;
      this.parent[vertex] = null;
    }

    this.recordStep(`Initialized distances from ${source}`);

    for (let i = 0; i < this.vertices.length - 1; i++) {
      for (const edge of this.graph) {
        const { u, v, weight } = edge;
        if (this.distances[u] + weight < this.distances[v]) {
          this.distances[v] = this.distances[u] + weight;
          this.parent[v] = u;
          this.recordStep(`Updated distance to ${v}: ${this.distances[v]}`);
        }
      }
    }

    for (const edge of this.graph) {
      const { u, v, weight } = edge;
      if (this.distances[u] + weight < this.distances[v]) {
        this.recordStep(`Negative cycle detected at edge ${u}-${v}`);
        return null;
      }
    }

    return this.distances;
  }

  recordStep(description) {
    this.steps.push({
      description,
      distances: { ...this.distances },
      timestamp: Date.now()
    });
  }

  getPath(target) {
    const path = [];
    let current = target;
    while (current !== null) {
      path.unshift(current);
      current = this.parent[current];
    }
    return path;
  }

  getComplexity() {
    return {
      time: 'O(VE)',
      space: 'O(V)',
      description: 'Handles negative edges, no negative cycles'
    };
  }
}

window.BellmanFord = BellmanFord;
(() => {
  "use strict";

  function toNumber(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function normalizeGraph(rawGraph) {
    const nodeSet = new Set(Object.keys(rawGraph || {}));
    const edges = [];

    for (const fromNode of Object.keys(rawGraph || {})) {
      const adjacency = Array.isArray(rawGraph[fromNode]) ? rawGraph[fromNode] : [];
      for (const edge of adjacency) {
        let toNode = null;
        let weight = 1;

        if (typeof edge === "string") {
          toNode = edge;
        } else if (edge && typeof edge.to === "string") {
          toNode = edge.to;
          weight = toNumber(edge.weight, 1);
        }

        if (!toNode) continue;
        if (!Number.isFinite(weight)) {
          throw new Error("BellmanFordEngine: edge weight must be finite.");
        }

        edges.push({ from: fromNode, to: toNode, weight });
        nodeSet.add(toNode);
      }
    }

    return {
      nodes: Array.from(nodeSet),
      edges
    };
  }

  class BellmanFordEngine {
    constructor(graph) {
      const normalized = normalizeGraph(graph || {});
      this.nodes = normalized.nodes;
      this.edges = normalized.edges;
      this.distances = new Map();
      this.previous = new Map();
      this.steps = [];
      this.startId = null;
      this.negativeCycleNodes = new Set();
    }

    initialize(startId) {
      if (!this.nodes.includes(startId)) {
        throw new Error("BellmanFordEngine.initialize: start node does not exist in graph.");
      }

      this.startId = startId;
      this.steps = [];
      this.negativeCycleNodes = new Set();
      this.distances = new Map();
      this.previous = new Map();

      for (const nodeId of this.nodes) {
        this.distances.set(nodeId, Infinity);
        this.previous.set(nodeId, null);
      }
      this.distances.set(startId, 0);

      this.pushStep({
        type: "INIT",
        pass: 0,
        edge: null,
        description: "Initialize Bellman-Ford with source node " + startId + "."
      });
    }

    run() {
      if (!this.startId) {
        throw new Error("BellmanFordEngine.run: call initialize(startId) first.");
      }

      const totalPasses = Math.max(0, this.nodes.length - 1);

      for (let pass = 1; pass <= totalPasses; pass += 1) {
        let updated = false;

        for (const edge of this.edges) {
          const sourceDistance = this.distances.get(edge.from);
          const targetDistance = this.distances.get(edge.to);
          const candidate =
            sourceDistance === Infinity ? Infinity : sourceDistance + edge.weight;

          if (candidate < targetDistance) {
            this.distances.set(edge.to, candidate);
            this.previous.set(edge.to, edge.from);
            updated = true;

            this.pushStep({
              type: "RELAX",
              pass,
              edge,
              description:
                "Pass " +
                pass +
                ": relax " +
                edge.from +
                " -> " +
                edge.to +
                " (distance " +
                this.formatDistance(targetDistance) +
                " -> " +
                this.formatDistance(candidate) +
                ")."
            });
          } else {
            this.pushStep({
              type: "NO_RELAX",
              pass,
              edge,
              description:
                "Pass " +
                pass +
                ": no improvement on " +
                edge.from +
                " -> " +
                edge.to +
                "."
            });
          }
        }

        if (!updated) {
          this.pushStep({
            type: "EARLY_STOP",
            pass,
            edge: null,
            description: "No updates in pass " + pass + ". Algorithm converged early."
          });
          break;
        }
      }

      for (const edge of this.edges) {
        const sourceDistance = this.distances.get(edge.from);
        if (sourceDistance === Infinity) continue;
        if (sourceDistance + edge.weight < this.distances.get(edge.to)) {
          this.negativeCycleNodes.add(edge.from);
          this.negativeCycleNodes.add(edge.to);
        }
      }

      if (this.negativeCycleNodes.size > 0) {
        this.pushStep({
          type: "NEGATIVE_CYCLE",
          pass: this.nodes.length,
          edge: null,
          description:
            "Negative cycle detected. Affected nodes: " +
            Array.from(this.negativeCycleNodes).join(", ") +
            "."
        });
      }

      return {
        distances: this.getDistanceTable(),
        hasNegativeCycle: this.negativeCycleNodes.size > 0,
        negativeCycleNodes: Array.from(this.negativeCycleNodes)
      };
    }

    getDistanceTable() {
      const table = {};
      for (const [nodeId, value] of this.distances.entries()) {
        table[nodeId] = value;
      }
      return table;
    }

    getShortestPath(endId) {
      if (!this.previous.has(endId)) {
        throw new Error("BellmanFordEngine.getShortestPath: end node does not exist in graph.");
      }

      if (this.negativeCycleNodes.has(endId)) {
        throw new Error("BellmanFordEngine.getShortestPath: end node is affected by a negative cycle.");
      }

      if (this.distances.get(endId) === Infinity) return [];

      const path = [];
      let cursor = endId;
      while (cursor !== null) {
        path.push(cursor);
        cursor = this.previous.get(cursor);
      }
      path.reverse();

      for (let i = 0; i < path.length; i += 1) {
        this.pushStep({
          type: "PATH",
          pass: this.nodes.length,
          edge: i > 0 ? { from: path[i - 1], to: path[i], weight: 0 } : null,
          description:
            i === 0
              ? "Path starts at " + path[i] + "."
              : "Path edge " + path[i - 1] + " -> " + path[i] + "."
        });
      }

      return path;
    }

    formatDistance(value) {
      return value === Infinity ? "Infinity" : String(value);
    }

    pushStep({ type, pass, edge, description }) {
      this.steps.push({
        type,
        pass,
        edge: edge
          ? {
              from: edge.from,
              to: edge.to,
              weight: edge.weight
            }
          : null,
        distTable: this.getDistanceTable(),
        previousTable: this.getParentTable(),
        description
      });
    }

    getParentTable() {
      const table = {};
      for (const [nodeId, parentId] of this.previous.entries()) {
        table[nodeId] = parentId;
      }
      return table;
    }

    getSteps() {
      return this.steps.slice();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { BellmanFordEngine };
  }

  if (typeof window !== "undefined") {
    window.BellmanFordEngine = BellmanFordEngine;
  }
})();
