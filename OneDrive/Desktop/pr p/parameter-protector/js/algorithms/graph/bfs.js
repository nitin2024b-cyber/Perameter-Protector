// Graph Algorithm - Breadth-First Search (BFS)
class BFS {
  constructor(graph) {
    this.graph = graph;
    this.visited = new Set();
    this.queue = [];
    this.order = [];
    this.steps = [];
  }

  search(startNode, onStep = null) {
    this.visited.clear();
    this.queue = [startNode];
    this.order = [];
    this.steps = [];
    this.visited.add(startNode);

    this.recordStep(`Started BFS from node ${startNode}`, startNode);

    while (this.queue.length > 0) {
      const node = this.queue.shift();
      this.order.push(node);
      this.recordStep(`Visiting node ${node}`, node);

      if (onStep) onStep({ node, visited: new Set(this.visited), queue: [...this.queue] });

      const neighbors = this.graph[node] || [];
      for (const neighbor of neighbors) {
        if (!this.visited.has(neighbor)) {
          this.visited.add(neighbor);
          this.queue.push(neighbor);
          this.recordStep(`Added ${neighbor} to queue`, neighbor);
        }
      }
    }

    return this.order;
  }

  recordStep(description, node) {
    this.steps.push({
      description,
      node,
      visited: new Set(this.visited),
      timestamp: Date.now()
    });
  }

  getComplexity() {
    return {
      time: 'O(V + E)',
      space: 'O(V)',
      description: 'V = vertices, E = edges'
    };
  }
}

window.BFS = BFS;
(() => {
  "use strict";

  function normalizeGraph(rawGraph) {
    const normalized = {};
    const allNodes = new Set(Object.keys(rawGraph || {}));

    for (const fromNode of Object.keys(rawGraph || {})) {
      const edges = Array.isArray(rawGraph[fromNode]) ? rawGraph[fromNode] : [];
      normalized[fromNode] = [];

      for (const edge of edges) {
        let toNode = null;
        if (typeof edge === "string") toNode = edge;
        else if (edge && typeof edge.to === "string") toNode = edge.to;

        if (!toNode) continue;
        normalized[fromNode].push({ to: toNode });
        allNodes.add(toNode);
      }
    }

    for (const nodeId of allNodes) {
      if (!normalized[nodeId]) normalized[nodeId] = [];
    }

    return normalized;
  }

  class BFSEngine {
    constructor(graph) {
      this.graph = normalizeGraph(graph || {});
      this.startId = null;
      this.order = [];
      this.visited = new Set();
      this.previous = new Map();
      this.depth = new Map();
      this.steps = [];
      this.queue = [];
    }

    initialize(startId) {
      if (!Object.prototype.hasOwnProperty.call(this.graph, startId)) {
        throw new Error("BFSEngine.initialize: start node does not exist in graph.");
      }

      this.startId = startId;
      this.order = [];
      this.visited = new Set([startId]);
      this.previous = new Map();
      this.depth = new Map();
      this.steps = [];
      this.queue = [startId];

      for (const nodeId of Object.keys(this.graph)) {
        this.previous.set(nodeId, null);
        this.depth.set(nodeId, Infinity);
      }
      this.depth.set(startId, 0);

      this.pushStep({
        type: "ENQUEUE",
        nodeId: startId,
        fromNodeId: null,
        description: "Initialize BFS with start node " + startId + "."
      });
    }

    run(endId = null) {
      if (!this.startId) {
        throw new Error("BFSEngine.run: call initialize(startId) first.");
      }

      while (this.queue.length > 0) {
        const current = this.queue.shift();
        this.order.push(current);

        this.pushStep({
          type: "VISIT",
          nodeId: current,
          fromNodeId: this.previous.get(current),
          description:
            "Visit node " + current + " at depth " + this.depth.get(current) + "."
        });

        if (endId && current === endId) {
          this.pushStep({
            type: "FOUND",
            nodeId: current,
            fromNodeId: this.previous.get(current),
            description: "Target node " + endId + " reached."
          });
          break;
        }

        const neighbors = this.graph[current] || [];
        for (const edge of neighbors) {
          const nextNode = edge.to;
          if (this.visited.has(nextNode)) {
            this.pushStep({
              type: "SKIP",
              nodeId: nextNode,
              fromNodeId: current,
              description:
                "Skip " + nextNode + " from " + current + " because it is already visited."
            });
            continue;
          }

          this.visited.add(nextNode);
          this.previous.set(nextNode, current);
          this.depth.set(nextNode, this.depth.get(current) + 1);
          this.queue.push(nextNode);

          this.pushStep({
            type: "ENQUEUE",
            nodeId: nextNode,
            fromNodeId: current,
            description:
              "Discovered " + nextNode + " from " + current + "; enqueue for later visit."
          });
        }
      }

      return this.order.slice();
    }

    getTraversalOrder() {
      return this.order.slice();
    }

    getDepthTable() {
      const table = {};
      for (const [nodeId, depthValue] of this.depth.entries()) {
        table[nodeId] = depthValue;
      }
      return table;
    }

    getParentTable() {
      const table = {};
      for (const [nodeId, parentId] of this.previous.entries()) {
        table[nodeId] = parentId;
      }
      return table;
    }

    reconstructPath(endId) {
      if (!this.previous.has(endId)) {
        throw new Error("BFSEngine.reconstructPath: end node does not exist in graph.");
      }
      if (!this.visited.has(endId)) return [];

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
          nodeId: path[i],
          fromNodeId: i > 0 ? path[i - 1] : null,
          description:
            i === 0
              ? "Path starts at " + path[i] + "."
              : "Path edge " + path[i - 1] + " -> " + path[i] + "."
        });
      }

      return path;
    }

    pushStep(step) {
      this.steps.push({
        type: step.type,
        nodeId: step.nodeId,
        fromNodeId: step.fromNodeId,
        queueState: this.queue.slice(),
        visitedState: Array.from(this.visited),
        traversalState: this.order.slice(),
        depthTable: this.getDepthTable(),
        description: step.description
      });
    }

    getSteps() {
      return this.steps.slice();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { BFSEngine };
  }

  if (typeof window !== "undefined") {
    window.BFSEngine = BFSEngine;
  }
})();
