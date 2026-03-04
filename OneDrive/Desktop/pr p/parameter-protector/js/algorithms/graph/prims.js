// Graph Algorithm - Prim's Minimum Spanning Tree
class Prim {
  constructor(vertices, edges) {
    this.vertices = vertices;
    this.adjacencyList = {};
    this.mst = [];
    this.steps = [];
    this.buildAdjacencyList(edges);
  }

  buildAdjacencyList(edges) {
    for (const vertex of this.vertices) {
      this.adjacencyList[vertex] = [];
    }
    for (const { u, v, weight } of edges) {
      this.adjacencyList[u].push({ vertex: v, weight });
      this.adjacencyList[v].push({ vertex: u, weight });
    }
  }

  findMST(startVertex = this.vertices[0]) {
    const visited = new Set([startVertex]);
    const edges = [];

    for (const neighbor of this.adjacencyList[startVertex]) {
      edges.push({
        from: startVertex,
        to: neighbor.vertex,
        weight: neighbor.weight
      });
    }

    this.recordStep(`Started Prim's from ${startVertex}`);

    while (edges.length > 0) {
      edges.sort((a, b) => a.weight - b.weight);
      const edge = edges.shift();

      if (visited.has(edge.to)) {
        this.recordStep(`Skipped edge ${edge.from}-${edge.to} (already visited)`);
        continue;
      }

      visited.add(edge.to);
      this.mst.push(edge);
      this.recordStep(`Added edge ${edge.from}-${edge.to} (weight: ${edge.weight})`);

      for (const neighbor of this.adjacencyList[edge.to]) {
        if (!visited.has(neighbor.vertex)) {
          edges.push({
            from: edge.to,
            to: neighbor.vertex,
            weight: neighbor.weight
          });
        }
      }
    }

    const totalWeight = this.mst.reduce((sum, e) => sum + e.weight, 0);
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
      time: 'O(E log V)',
      space: 'O(V + E)',
      description: 'Minimum Spanning Tree greedy algorithm'
    };
  }
}

window.Prim = Prim;
(() => {
  "use strict";

  class EdgeMinHeap {
    constructor() {
      this.heap = [];
    }

    insert(edge) {
      this.heap.push(edge);
      this.bubbleUp(this.heap.length - 1);
    }

    extractMin() {
      if (this.heap.length === 0) return null;

      const min = this.heap[0];
      const last = this.heap.pop();
      if (this.heap.length > 0) {
        this.heap[0] = last;
        this.bubbleDown(0);
      }
      return min;
    }

    size() {
      return this.heap.length;
    }

    snapshot() {
      return this.heap
        .map((edge) => ({ from: edge.from, to: edge.to, weight: edge.weight }))
        .sort((a, b) => a.weight - b.weight);
    }

    bubbleUp(index) {
      let i = index;
      while (i > 0) {
        const parent = Math.floor((i - 1) / 2);
        if (this.heap[parent].weight <= this.heap[i].weight) break;
        const temp = this.heap[parent];
        this.heap[parent] = this.heap[i];
        this.heap[i] = temp;
        i = parent;
      }
    }

    bubbleDown(index) {
      let i = index;
      const len = this.heap.length;

      while (true) {
        const left = i * 2 + 1;
        const right = i * 2 + 2;
        let smallest = i;

        if (left < len && this.heap[left].weight < this.heap[smallest].weight) {
          smallest = left;
        }
        if (right < len && this.heap[right].weight < this.heap[smallest].weight) {
          smallest = right;
        }
        if (smallest === i) break;

        const temp = this.heap[i];
        this.heap[i] = this.heap[smallest];
        this.heap[smallest] = temp;
        i = smallest;
      }
    }
  }

  function normalizeUndirectedGraph(rawGraph) {
    const normalized = {};
    const allNodes = new Set(Object.keys(rawGraph || {}));

    const ensureNode = (nodeId) => {
      if (!normalized[nodeId]) normalized[nodeId] = [];
      allNodes.add(nodeId);
    };

    for (const fromNode of Object.keys(rawGraph || {})) {
      ensureNode(fromNode);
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
            throw new Error("PrimEngine: edge weight must be finite.");
          }
        }

        if (!toNode) continue;

        ensureNode(toNode);
        normalized[fromNode].push({ to: toNode, weight });
        normalized[toNode].push({ to: fromNode, weight });
      }
    }

    for (const nodeId of allNodes) {
      ensureNode(nodeId);
    }

    return normalized;
  }

  class PrimEngine {
    constructor(graph) {
      this.graph = normalizeUndirectedGraph(graph || {});
      this.visited = new Set();
      this.heap = new EdgeMinHeap();
      this.mstEdges = [];
      this.totalWeight = 0;
      this.steps = [];
      this.startId = null;
    }

    initialize(startId) {
      const nodeIds = Object.keys(this.graph);
      if (nodeIds.length === 0) {
        throw new Error("PrimEngine.initialize: graph is empty.");
      }

      const initialNode = startId || nodeIds[0];
      if (!Object.prototype.hasOwnProperty.call(this.graph, initialNode)) {
        throw new Error("PrimEngine.initialize: start node does not exist in graph.");
      }

      this.visited = new Set([initialNode]);
      this.heap = new EdgeMinHeap();
      this.mstEdges = [];
      this.totalWeight = 0;
      this.steps = [];
      this.startId = initialNode;

      this.pushStep({
        type: "START_COMPONENT",
        edge: null,
        nodeId: initialNode,
        description: "Start Prim's algorithm from node " + initialNode + "."
      });

      this.addFrontierEdges(initialNode);
    }

    run() {
      if (!this.startId) {
        throw new Error("PrimEngine.run: call initialize(startId) first.");
      }

      const allNodes = Object.keys(this.graph);

      while (this.visited.size < allNodes.length) {
        if (this.heap.size() === 0) {
          const nextComponentStart = allNodes.find((nodeId) => !this.visited.has(nodeId));
          if (!nextComponentStart) break;

          this.visited.add(nextComponentStart);
          this.pushStep({
            type: "START_COMPONENT",
            edge: null,
            nodeId: nextComponentStart,
            description:
              "Graph disconnected; start a new MST component at " + nextComponentStart + "."
          });
          this.addFrontierEdges(nextComponentStart);
          continue;
        }

        const edge = this.heap.extractMin();
        if (!edge) break;

        if (this.visited.has(edge.to)) {
          this.pushStep({
            type: "SKIP_EDGE",
            edge,
            nodeId: edge.to,
            description:
              "Skip edge " +
              edge.from +
              " - " +
              edge.to +
              " (weight " +
              edge.weight +
              ") because target is already in MST."
          });
          continue;
        }

        this.visited.add(edge.to);
        this.mstEdges.push(edge);
        this.totalWeight += edge.weight;

        this.pushStep({
          type: "ADD_EDGE",
          edge,
          nodeId: edge.to,
          description:
            "Add edge " +
            edge.from +
            " - " +
            edge.to +
            " with weight " +
            edge.weight +
            " to MST."
        });

        this.addFrontierEdges(edge.to);
      }

      return {
        edges: this.getMSTEdges(),
        totalWeight: this.totalWeight,
        visitedNodes: Array.from(this.visited)
      };
    }

    addFrontierEdges(fromNode) {
      const neighbors = this.graph[fromNode] || [];
      for (const neighbor of neighbors) {
        if (this.visited.has(neighbor.to)) continue;

        const edge = {
          from: fromNode,
          to: neighbor.to,
          weight: neighbor.weight
        };
        this.heap.insert(edge);

        this.pushStep({
          type: "PUSH_EDGE",
          edge,
          nodeId: fromNode,
          description:
            "Push frontier edge " + fromNode + " - " + neighbor.to + " (weight " + neighbor.weight + ")."
        });
      }
    }

    getMSTEdges() {
      return this.mstEdges.map((edge) => ({
        from: edge.from,
        to: edge.to,
        weight: edge.weight
      }));
    }

    pushStep({ type, edge, nodeId, description }) {
      this.steps.push({
        type,
        nodeId,
        edge: edge
          ? {
              from: edge.from,
              to: edge.to,
              weight: edge.weight
            }
          : null,
        mstEdges: this.getMSTEdges(),
        totalWeight: this.totalWeight,
        visitedNodes: Array.from(this.visited),
        heapState: this.heap.snapshot(),
        description
      });
    }

    getSteps() {
      return this.steps.slice();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { PrimEngine, EdgeMinHeap };
  }

  if (typeof window !== "undefined") {
    window.PrimEngine = PrimEngine;
  }
})();
