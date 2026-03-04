// Graph Algorithm - Topological Sort
class TopologicalSort {
  constructor(vertices, edges) {
    this.vertices = new Set(vertices);
    this.adjacencyList = {};
    this.visited = new Set();
    this.stack = [];
    this.steps = [];

    for (const vertex of this.vertices) {
      this.adjacencyList[vertex] = [];
    }

    for (const { u, v } of edges) {
      this.adjacencyList[u].push(v);
    }
  }

  sort() {
    this.visited.clear();
    this.stack = [];

    for (const vertex of this.vertices) {
      if (!this.visited.has(vertex)) {
        this.dfs(vertex);
      }
    }

    this.recordStep(`Topological sort complete: ${this.stack.join(' -> ')}`);
    return this.stack;
  }

  dfs(vertex) {
    this.visited.add(vertex);
    this.recordStep(`Visiting ${vertex}`);

    for (const neighbor of this.adjacencyList[vertex]) {
      if (!this.visited.has(neighbor)) {
        this.dfs(neighbor);
      }
    }

    this.stack.unshift(vertex);
    this.recordStep(`Added ${vertex} to result`);
  }

  recordStep(description) {
    this.steps.push({
      description,
      result: [...this.stack],
      timestamp: Date.now()
    });
  }

  getComplexity() {
    return {
      time: 'O(V + E)',
      space: 'O(V)',
      description: 'Works on directed acyclic graphs (DAG)'
    };
  }

  isCyclic() {
    const visited = new Set();
    const recursionStack = new Set();

    const hasCycle = (vertex) => {
      visited.add(vertex);
      recursionStack.add(vertex);

      for (const neighbor of this.adjacencyList[vertex]) {
        if (!visited.has(neighbor)) {
          if (hasCycle(neighbor)) return true;
        } else if (recursionStack.has(neighbor)) {
          return true;
        }
      }

      recursionStack.delete(vertex);
      return false;
    };

    for (const vertex of this.vertices) {
      if (!visited.has(vertex)) {
        if (hasCycle(vertex)) return true;
      }
    }

    return false;
  }
}

window.TopologicalSort = TopologicalSort;
(() => {
  "use strict";

  function normalizeGraph(rawGraph) {
    const normalized = {};
    const nodeSet = new Set(Object.keys(rawGraph || {}));

    for (const fromNode of Object.keys(rawGraph || {})) {
      const edges = Array.isArray(rawGraph[fromNode]) ? rawGraph[fromNode] : [];
      normalized[fromNode] = [];

      for (const edge of edges) {
        let toNode = null;
        if (typeof edge === "string") toNode = edge;
        else if (edge && typeof edge.to === "string") toNode = edge.to;

        if (!toNode) continue;
        normalized[fromNode].push({ to: toNode });
        nodeSet.add(toNode);
      }
    }

    for (const nodeId of nodeSet) {
      if (!normalized[nodeId]) normalized[nodeId] = [];
    }

    return normalized;
  }

  class TopologicalSortEngine {
    constructor(graph) {
      this.graph = normalizeGraph(graph || {});
      this.order = [];
      this.steps = [];
      this.hasCycle = false;
      this.inDegree = new Map();
      this.queue = [];
    }

    initialize() {
      this.order = [];
      this.steps = [];
      this.hasCycle = false;
      this.inDegree = new Map();

      for (const nodeId of Object.keys(this.graph)) {
        this.inDegree.set(nodeId, 0);
      }

      for (const fromNode of Object.keys(this.graph)) {
        for (const edge of this.graph[fromNode]) {
          this.inDegree.set(edge.to, (this.inDegree.get(edge.to) || 0) + 1);
        }
      }

      this.queue = Array.from(this.inDegree.entries())
        .filter((entry) => entry[1] === 0)
        .map((entry) => entry[0])
        .sort();

      this.pushStep({
        type: "INIT",
        nodeId: null,
        fromNodeId: null,
        description: "Computed initial in-degree values and seeded zero in-degree queue."
      });
    }

    run() {
      this.initialize();

      while (this.queue.length > 0) {
        const nodeId = this.queue.shift();
        this.order.push(nodeId);

        this.pushStep({
          type: "EMIT",
          nodeId,
          fromNodeId: null,
          description: "Emit node " + nodeId + " into topological order."
        });

        const neighbors = this.graph[nodeId] || [];
        for (const edge of neighbors) {
          const nextNode = edge.to;
          const currentInDegree = this.inDegree.get(nextNode) || 0;
          this.inDegree.set(nextNode, currentInDegree - 1);

          this.pushStep({
            type: "RELAX",
            nodeId: nextNode,
            fromNodeId: nodeId,
            description:
              "Decrease in-degree of " + nextNode + " to " + (currentInDegree - 1) + "."
          });

          if ((this.inDegree.get(nextNode) || 0) === 0) {
            this.queue.push(nextNode);
            this.queue.sort();

            this.pushStep({
              type: "ENQUEUE",
              nodeId: nextNode,
              fromNodeId: nodeId,
              description:
                "Node " + nextNode + " reached in-degree 0; enqueue for processing."
            });
          }
        }
      }

      if (this.order.length !== Object.keys(this.graph).length) {
        this.hasCycle = true;
        this.pushStep({
          type: "CYCLE",
          nodeId: null,
          fromNodeId: null,
          description:
            "Cycle detected: not all nodes were emitted in topological ordering."
        });
      }

      return this.order.slice();
    }

    getInDegreeTable() {
      const table = {};
      for (const [nodeId, degree] of this.inDegree.entries()) {
        table[nodeId] = degree;
      }
      return table;
    }

    pushStep(step) {
      this.steps.push({
        type: step.type,
        nodeId: step.nodeId,
        fromNodeId: step.fromNodeId,
        queueState: this.queue.slice(),
        orderState: this.order.slice(),
        inDegreeTable: this.getInDegreeTable(),
        description: step.description
      });
    }

    getSteps() {
      return this.steps.slice();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { TopologicalSortEngine };
  }

  if (typeof window !== "undefined") {
    window.TopologicalSortEngine = TopologicalSortEngine;
  }
})();
