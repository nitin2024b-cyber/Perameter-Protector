// Graph Algorithm - Floyd-Warshall All-Pairs Shortest Path
class FloydWarshall {
  constructor(vertices, edges) {
    this.vertices = vertices;
    this.n = vertices.length;
    this.dist = [];
    this.next = [];
    this.steps = [];
    this.initializeMatrix(edges);
  }

  initializeMatrix(edges) {
    for (let i = 0; i < this.n; i++) {
      this.dist[i] = [];
      this.next[i] = [];
      for (let j = 0; j < this.n; j++) {
        if (i === j) {
          this.dist[i][j] = 0;
        } else {
          this.dist[i][j] = Infinity;
        }
        this.next[i][j] = null;
      }
    }

    for (const { u, v, weight } of edges) {
      const i = this.vertices.indexOf(u);
      const j = this.vertices.indexOf(v);
      this.dist[i][j] = weight;
      this.next[i][j] = j;
    }
  }

  compute() {
    for (let k = 0; k < this.n; k++) {
      for (let i = 0; i < this.n; i++) {
        for (let j = 0; j < this.n; j++) {
          if (this.dist[i][k] + this.dist[k][j] < this.dist[i][j]) {
            this.dist[i][j] = this.dist[i][k] + this.dist[k][j];
            this.next[i][j] = this.next[i][k];
            this.recordStep(
              `Updated distance from ${this.vertices[i]} to ${this.vertices[j]} via ${this.vertices[k]}`
            );
          }
        }
      }
    }

    return this.dist;
  }

  getPath(u, v) {
    const i = this.vertices.indexOf(u);
    const j = this.vertices.indexOf(v);
    if (this.dist[i][j] === Infinity) return null;

    const path = [this.vertices[i]];
    let current = i;
    while (current !== j) {
      current = this.next[current][j];
      path.push(this.vertices[current]);
    }
    return path;
  }

  recordStep(description) {
    this.steps.push({
      description,
      matrix: this.dist.map(row => [...row]),
      timestamp: Date.now()
    });
  }

  getComplexity() {
    return {
      time: 'O(V³)',
      space: 'O(V²)',
      description: 'All-pairs shortest path'
    };
  }
}

window.FloydWarshall = FloydWarshall;
(() => {
  "use strict";

  function toNumber(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function normalizeGraph(rawGraph) {
    const nodeSet = new Set(Object.keys(rawGraph || {}));

    const adjacency = {};
    for (const fromNode of Object.keys(rawGraph || {})) {
      const edges = Array.isArray(rawGraph[fromNode]) ? rawGraph[fromNode] : [];
      adjacency[fromNode] = [];

      for (const edge of edges) {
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
          throw new Error("FloydWarshallEngine: edge weight must be finite.");
        }

        adjacency[fromNode].push({ to: toNode, weight });
        nodeSet.add(toNode);
      }
    }

    for (const nodeId of nodeSet) {
      if (!adjacency[nodeId]) adjacency[nodeId] = [];
    }

    return {
      nodes: Array.from(nodeSet),
      adjacency
    };
  }

  class FloydWarshallEngine {
    constructor(graph) {
      const normalized = normalizeGraph(graph || {});
      this.nodes = normalized.nodes;
      this.nodeIndex = new Map();
      this.adjacency = normalized.adjacency;
      this.distance = [];
      this.next = [];
      this.steps = [];
      this.hasRun = false;

      this.nodes.forEach((nodeId, index) => {
        this.nodeIndex.set(nodeId, index);
      });

      this.initializeMatrices();
    }

    initializeMatrices() {
      const size = this.nodes.length;
      this.distance = Array.from({ length: size }, () => Array(size).fill(Infinity));
      this.next = Array.from({ length: size }, () => Array(size).fill(null));
      this.steps = [];
      this.hasRun = false;

      for (let i = 0; i < size; i += 1) {
        this.distance[i][i] = 0;
        this.next[i][i] = this.nodes[i];
      }

      for (const fromNode of this.nodes) {
        const fromIndex = this.nodeIndex.get(fromNode);
        const edges = this.adjacency[fromNode] || [];
        for (const edge of edges) {
          const toIndex = this.nodeIndex.get(edge.to);
          if (edge.weight < this.distance[fromIndex][toIndex]) {
            this.distance[fromIndex][toIndex] = edge.weight;
            this.next[fromIndex][toIndex] = edge.to;
          }
        }
      }

      this.pushStep({
        type: "INIT",
        pivotNode: null,
        updates: 0,
        description: "Initialized distance and next matrices."
      });
    }

    run() {
      const size = this.nodes.length;
      for (let k = 0; k < size; k += 1) {
        let updates = 0;

        for (let i = 0; i < size; i += 1) {
          if (this.distance[i][k] === Infinity) continue;
          for (let j = 0; j < size; j += 1) {
            if (this.distance[k][j] === Infinity) continue;

            const candidate = this.distance[i][k] + this.distance[k][j];
            if (candidate < this.distance[i][j]) {
              const oldDistance = this.distance[i][j];
              this.distance[i][j] = candidate;
              this.next[i][j] = this.next[i][k];
              updates += 1;

              this.pushStep({
                type: "UPDATE",
                pivotNode: this.nodes[k],
                updates,
                description:
                  "Using pivot " +
                  this.nodes[k] +
                  ", update " +
                  this.nodes[i] +
                  " -> " +
                  this.nodes[j] +
                  " from " +
                  this.formatDistance(oldDistance) +
                  " to " +
                  this.formatDistance(candidate) +
                  "."
              });
            }
          }
        }

        this.pushStep({
          type: "ITERATION_DONE",
          pivotNode: this.nodes[k],
          updates,
          description:
            "Finished pivot " + this.nodes[k] + " with " + updates + " matrix update(s)."
        });
      }

      this.hasRun = true;
      return this.getDistanceMatrix();
    }

    getDistance(fromNode, toNode) {
      this.assertNode(fromNode);
      this.assertNode(toNode);
      return this.distance[this.nodeIndex.get(fromNode)][this.nodeIndex.get(toNode)];
    }

    getDistanceMatrix() {
      const matrix = {};
      for (let i = 0; i < this.nodes.length; i += 1) {
        const rowNode = this.nodes[i];
        matrix[rowNode] = {};
        for (let j = 0; j < this.nodes.length; j += 1) {
          matrix[rowNode][this.nodes[j]] = this.distance[i][j];
        }
      }
      return matrix;
    }

    getPath(fromNode, toNode) {
      this.assertNode(fromNode);
      this.assertNode(toNode);

      const i = this.nodeIndex.get(fromNode);
      const j = this.nodeIndex.get(toNode);

      if (this.next[i][j] === null) return [];

      const path = [fromNode];
      let cursor = fromNode;
      while (cursor !== toNode) {
        cursor = this.next[this.nodeIndex.get(cursor)][j];
        if (cursor === null) return [];
        path.push(cursor);
      }

      return path;
    }

    assertNode(nodeId) {
      if (!this.nodeIndex.has(nodeId)) {
        throw new Error("FloydWarshallEngine: node does not exist in graph: " + nodeId);
      }
    }

    formatDistance(value) {
      return value === Infinity ? "Infinity" : String(value);
    }

    pushStep({ type, pivotNode, updates, description }) {
      this.steps.push({
        type,
        pivotNode,
        updates,
        distanceMatrix: this.getDistanceMatrix(),
        description
      });
    }

    getSteps() {
      return this.steps.slice();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { FloydWarshallEngine };
  }

  if (typeof window !== "undefined") {
    window.FloydWarshallEngine = FloydWarshallEngine;
  }
})();
