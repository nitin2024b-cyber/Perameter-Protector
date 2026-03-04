// Graph Algorithm - Kruskal's Minimum Spanning Tree
class Kruskal {
  constructor(vertices, edges) {
    this.vertices = vertices;
    this.edges = edges.map(e => ({ ...e })).sort((a, b) => a.weight - b.weight);
    this.parent = {};
    this.rank = {};
    this.mst = [];
    this.steps = [];
    this.initializeSets();
  }

  initializeSets() {
    for (const vertex of this.vertices) {
      this.parent[vertex] = vertex;
      this.rank[vertex] = 0;
    }
  }

  find(vertex) {
    if (this.parent[vertex] !== vertex) {
      this.parent[vertex] = this.find(this.parent[vertex]);
    }
    return this.parent[vertex];
  }

  union(u, v) {
    const rootU = this.find(u);
    const rootV = this.find(v);

    if (rootU === rootV) return false;

    if (this.rank[rootU] < this.rank[rootV]) {
      this.parent[rootU] = rootV;
    } else if (this.rank[rootU] > this.rank[rootV]) {
      this.parent[rootV] = rootU;
    } else {
      this.parent[rootV] = rootU;
      this.rank[rootU]++;
    }
    return true;
  }

  findMST() {
    this.mst = [];
    let totalWeight = 0;

    for (const edge of this.edges) {
      if (this.union(edge.u, edge.v)) {
        this.mst.push(edge);
        totalWeight += edge.weight;
        this.recordStep(`Added edge ${edge.u}-${edge.v} (weight: ${edge.weight})`);

        if (this.mst.length === this.vertices.length - 1) break;
      } else {
        this.recordStep(`Skipped edge ${edge.u}-${edge.v} (forms cycle)`);
      }
    }

    return { mst: this.mst, totalWeight };
  }

  recordStep(description) {
    this.steps.push({
      description,
      mst: [...this.mst],
      timestamp: Date.now()
    });
  }

  getComplexity() {
    return {
      time: 'O(E log E)',
      space: 'O(V)',
      description: 'Minimum Spanning Tree greedy algorithm'
    };
  }
}

window.Kruskal = Kruskal;
(() => {
  "use strict";

  class DisjointSet {
    constructor(items) {
      this.parent = new Map();
      this.rank = new Map();
      (items || []).forEach((item) => {
        this.parent.set(item, item);
        this.rank.set(item, 0);
      });
    }

    find(item) {
      const root = this.parent.get(item);
      if (root === undefined) {
        throw new Error("DisjointSet.find: item not found: " + item);
      }
      if (root !== item) {
        this.parent.set(item, this.find(root));
      }
      return this.parent.get(item);
    }

    union(a, b) {
      const rootA = this.find(a);
      const rootB = this.find(b);
      if (rootA === rootB) return false;

      const rankA = this.rank.get(rootA) || 0;
      const rankB = this.rank.get(rootB) || 0;

      if (rankA < rankB) {
        this.parent.set(rootA, rootB);
      } else if (rankA > rankB) {
        this.parent.set(rootB, rootA);
      } else {
        this.parent.set(rootB, rootA);
        this.rank.set(rootA, rankA + 1);
      }

      return true;
    }

    snapshotComponents() {
      const groups = new Map();
      for (const item of this.parent.keys()) {
        const root = this.find(item);
        if (!groups.has(root)) groups.set(root, []);
        groups.get(root).push(item);
      }

      const result = [];
      for (const [root, members] of groups.entries()) {
        result.push({ root, members: members.slice().sort() });
      }
      result.sort((a, b) => String(a.root).localeCompare(String(b.root)));
      return result;
    }
  }

  function normalizeUndirectedEdges(rawGraph) {
    const nodeSet = new Set(Object.keys(rawGraph || {}));
    const unique = new Map();

    for (const fromNode of Object.keys(rawGraph || {})) {
      const edges = Array.isArray(rawGraph[fromNode]) ? rawGraph[fromNode] : [];

      for (const edge of edges) {
        let toNode = null;
        let weight = 1;

        if (typeof edge === "string") {
          toNode = edge;
        } else if (edge && typeof edge.to === "string") {
          toNode = edge.to;
          weight = Number(edge.weight);
          if (!Number.isFinite(weight)) {
            throw new Error("KruskalEngine: edge weight must be finite.");
          }
        }

        if (!toNode) continue;

        nodeSet.add(toNode);

        const u = String(fromNode);
        const v = String(toNode);
        const a = u < v ? u : v;
        const b = u < v ? v : u;
        const key = a + "|" + b + "|" + weight;

        if (!unique.has(key)) {
          unique.set(key, { from: a, to: b, weight });
        }
      }
    }

    return {
      nodes: Array.from(nodeSet),
      edges: Array.from(unique.values())
    };
  }

  class KruskalEngine {
    constructor(graph) {
      const normalized = normalizeUndirectedEdges(graph || {});
      this.nodes = normalized.nodes;
      this.edges = normalized.edges;
      this.steps = [];
      this.mstEdges = [];
      this.totalWeight = 0;
      this.dsu = new DisjointSet(this.nodes);
    }

    run() {
      this.steps = [];
      this.mstEdges = [];
      this.totalWeight = 0;
      this.dsu = new DisjointSet(this.nodes);

      const sortedEdges = this.edges
        .slice()
        .sort((a, b) => a.weight - b.weight || a.from.localeCompare(b.from) || a.to.localeCompare(b.to));

      this.pushStep({
        type: "INIT",
        edge: null,
        accepted: null,
        description: "Sort edges by non-decreasing weight and initialize disjoint sets."
      });

      for (const edge of sortedEdges) {
        const accepted = this.dsu.union(edge.from, edge.to);
        if (accepted) {
          this.mstEdges.push(edge);
          this.totalWeight += edge.weight;
        }

        this.pushStep({
          type: accepted ? "ACCEPT" : "REJECT",
          edge,
          accepted,
          description:
            (accepted ? "Accept" : "Reject") +
            " edge " +
            edge.from +
            " - " +
            edge.to +
            " (weight " +
            edge.weight +
            ")."
        });
      }

      return {
        edges: this.getMSTEdges(),
        totalWeight: this.totalWeight,
        components: this.dsu.snapshotComponents()
      };
    }

    getMSTEdges() {
      return this.mstEdges.map((edge) => ({
        from: edge.from,
        to: edge.to,
        weight: edge.weight
      }));
    }

    pushStep({ type, edge, accepted, description }) {
      this.steps.push({
        type,
        edge: edge
          ? {
              from: edge.from,
              to: edge.to,
              weight: edge.weight
            }
          : null,
        accepted,
        mstEdges: this.getMSTEdges(),
        totalWeight: this.totalWeight,
        components: this.dsu.snapshotComponents(),
        description
      });
    }

    getSteps() {
      return this.steps.slice();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { KruskalEngine, DisjointSet };
  }

  if (typeof window !== "undefined") {
    window.KruskalEngine = KruskalEngine;
  }
})();
