// Graph Algorithm - Depth-First Search (DFS)
class DFS {
  constructor(graph) {
    this.graph = graph;
    this.visited = new Set();
    this.stack = [];
    this.order = [];
    this.steps = [];
  }

  search(startNode, onStep = null) {
    this.visited.clear();
    this.stack = [startNode];
    this.order = [];
    this.steps = [];

    this.recordStep(`Started DFS from node ${startNode}`, startNode);

    while (this.stack.length > 0) {
      const node = this.stack.pop();

      if (this.visited.has(node)) continue;

      this.visited.add(node);
      this.order.push(node);
      this.recordStep(`Visiting node ${node}`, node);

      if (onStep) onStep({ node, visited: new Set(this.visited), stack: [...this.stack] });

      const neighbors = (this.graph[node] || []).reverse();
      for (const neighbor of neighbors) {
        if (!this.visited.has(neighbor)) {
          this.stack.push(neighbor);
          this.recordStep(`Added ${neighbor} to stack`, neighbor);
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

window.DFS = DFS;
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

  class DFSEngine {
    constructor(graph) {
      this.graph = normalizeGraph(graph || {});
      this.startId = null;
      this.steps = [];
      this.order = [];
      this.visited = new Set();
      this.previous = new Map();
      this.stack = [];
    }

    initialize(startId) {
      if (!Object.prototype.hasOwnProperty.call(this.graph, startId)) {
        throw new Error("DFSEngine.initialize: start node does not exist in graph.");
      }

      this.startId = startId;
      this.steps = [];
      this.order = [];
      this.visited = new Set();
      this.previous = new Map();
      this.stack = [{ nodeId: startId, nextNeighborIndex: 0 }];

      for (const nodeId of Object.keys(this.graph)) {
        this.previous.set(nodeId, null);
      }

      this.pushStep({
        type: "PUSH",
        nodeId: startId,
        fromNodeId: null,
        description: "Push start node " + startId + " on DFS stack."
      });
    }

    run(endId = null) {
      if (!this.startId) {
        throw new Error("DFSEngine.run: call initialize(startId) first.");
      }

      while (this.stack.length > 0) {
        const frame = this.stack[this.stack.length - 1];
        const nodeId = frame.nodeId;

        if (!this.visited.has(nodeId)) {
          this.visited.add(nodeId);
          this.order.push(nodeId);

          this.pushStep({
            type: "VISIT",
            nodeId,
            fromNodeId: this.previous.get(nodeId),
            description: "Visit node " + nodeId + "."
          });

          if (endId && nodeId === endId) {
            this.pushStep({
              type: "FOUND",
              nodeId,
              fromNodeId: this.previous.get(nodeId),
              description: "Target node " + endId + " reached."
            });
            break;
          }
        }

        const neighbors = this.graph[nodeId] || [];
        if (frame.nextNeighborIndex >= neighbors.length) {
          this.stack.pop();
          this.pushStep({
            type: "POP",
            nodeId,
            fromNodeId: this.previous.get(nodeId),
            description: "Backtrack from " + nodeId + "."
          });
          continue;
        }

        const next = neighbors[frame.nextNeighborIndex];
        frame.nextNeighborIndex += 1;

        if (this.visited.has(next.to)) {
          this.pushStep({
            type: "SKIP",
            nodeId: next.to,
            fromNodeId: nodeId,
            description:
              "Skip " + next.to + " from " + nodeId + " because it is already visited."
          });
          continue;
        }

        this.previous.set(next.to, nodeId);
        this.stack.push({ nodeId: next.to, nextNeighborIndex: 0 });
        this.pushStep({
          type: "PUSH",
          nodeId: next.to,
          fromNodeId: nodeId,
          description: "Traverse edge " + nodeId + " -> " + next.to + " and push " + next.to + "."
        });
      }

      return this.order.slice();
    }

    reconstructPath(endId) {
      if (!this.previous.has(endId)) {
        throw new Error("DFSEngine.reconstructPath: end node does not exist in graph.");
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

    getParentTable() {
      const table = {};
      for (const [nodeId, parentId] of this.previous.entries()) {
        table[nodeId] = parentId;
      }
      return table;
    }

    pushStep(step) {
      this.steps.push({
        type: step.type,
        nodeId: step.nodeId,
        fromNodeId: step.fromNodeId,
        stackState: this.stack.map((item) => item.nodeId),
        visitedState: Array.from(this.visited),
        traversalState: this.order.slice(),
        description: step.description
      });
    }

    getSteps() {
      return this.steps.slice();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { DFSEngine };
  }

  if (typeof window !== "undefined") {
    window.DFSEngine = DFSEngine;
  }
})();
