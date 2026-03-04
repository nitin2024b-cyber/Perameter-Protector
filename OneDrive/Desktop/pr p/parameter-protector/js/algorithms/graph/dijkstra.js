(() => {
  "use strict";

  class MinHeap {
    constructor() {
      this.heap = [];
      this.indexByNode = new Map();
    }

    insert(node, priority) {
      if (this.indexByNode.has(node)) {
        this.decreaseKey(node, priority);
        return;
      }
      const entry = { node, priority };
      this.heap.push(entry);
      this.indexByNode.set(node, this.heap.length - 1);
      this.bubbleUp(this.heap.length - 1);
    }

    extractMin() {
      if (this.heap.length === 0) return null;

      const min = this.heap[0];
      const last = this.heap.pop();
      this.indexByNode.delete(min.node);

      if (this.heap.length > 0) {
        this.heap[0] = last;
        this.indexByNode.set(last.node, 0);
        this.bubbleDown(0);
      }

      return min;
    }

    decreaseKey(node, newPriority) {
      const index = this.indexByNode.get(node);
      if (index === undefined) {
        this.insert(node, newPriority);
        return;
      }

      if (newPriority >= this.heap[index].priority) return;

      this.heap[index].priority = newPriority;
      this.bubbleUp(index);
    }

    size() {
      return this.heap.length;
    }

    snapshot() {
      return this.heap
        .map((entry) => ({ node: entry.node, dist: entry.priority }))
        .sort((a, b) => a.dist - b.dist);
    }

    bubbleUp(index) {
      let i = index;
      while (i > 0) {
        const parent = Math.floor((i - 1) / 2);
        if (this.heap[parent].priority <= this.heap[i].priority) break;
        this.swap(i, parent);
        i = parent;
      }
    }

    bubbleDown(index) {
      let i = index;
      const length = this.heap.length;
      while (true) {
        const left = i * 2 + 1;
        const right = i * 2 + 2;
        let smallest = i;

        if (left < length && this.heap[left].priority < this.heap[smallest].priority) {
          smallest = left;
        }
        if (right < length && this.heap[right].priority < this.heap[smallest].priority) {
          smallest = right;
        }
        if (smallest === i) break;

        this.swap(i, smallest);
        i = smallest;
      }
    }

    swap(i, j) {
      const temp = this.heap[i];
      this.heap[i] = this.heap[j];
      this.heap[j] = temp;
      this.indexByNode.set(this.heap[i].node, i);
      this.indexByNode.set(this.heap[j].node, j);
    }
  }

  class DijkstraEngine {
    constructor(graph) {
      this.graph = DijkstraEngine.normalizeGraph(graph || {});
      this.distances = new Map();
      this.previous = new Map();
      this.visited = new Set();
      this.priorityQueue = new MinHeap();
      this.steps = [];
      this.startId = null;
    }

    static normalizeGraph(rawGraph) {
      const normalized = {};
      const allNodes = new Set(Object.keys(rawGraph || {}));

      for (const fromNode of Object.keys(rawGraph || {})) {
        const edges = Array.isArray(rawGraph[fromNode]) ? rawGraph[fromNode] : [];
        normalized[fromNode] = [];
        for (const edge of edges) {
          if (!edge || typeof edge.to !== "string") continue;
          const weight = Number(edge.weight);
          if (!Number.isFinite(weight)) {
            throw new Error("DijkstraEngine: edge weight must be a finite number.");
          }
          if (weight < 0) {
            throw new Error("DijkstraEngine: negative edge weights are not supported.");
          }
          normalized[fromNode].push({ to: edge.to, weight });
          allNodes.add(edge.to);
        }
      }

      for (const nodeId of allNodes) {
        if (!normalized[nodeId]) normalized[nodeId] = [];
      }

      return normalized;
    }

    initialize(startId) {
      if (!this.graph[startId]) {
        throw new Error("DijkstraEngine.initialize: start node does not exist in graph.");
      }

      this.startId = startId;
      this.distances = new Map();
      this.previous = new Map();
      this.visited = new Set();
      this.priorityQueue = new MinHeap();
      this.steps = [];

      for (const nodeId of Object.keys(this.graph)) {
        this.distances.set(nodeId, Infinity);
        this.previous.set(nodeId, null);
      }

      this.distances.set(startId, 0);
      this.priorityQueue.insert(startId, 0);

      this.pushStep({
        type: "VISIT",
        nodeId: startId,
        fromNodeId: null,
        newDistance: 0,
        previousDistance: Infinity,
        description: "Initialize source node " + startId + " with distance 0."
      });
    }

    extractSteps() {
      if (!this.startId) {
        throw new Error("DijkstraEngine.extractSteps: call initialize(startId) first.");
      }

      while (this.priorityQueue.size() > 0) {
        const minItem = this.priorityQueue.extractMin();
        if (!minItem) break;

        const currentNode = minItem.node;
        const currentDistance = minItem.priority;
        if (this.visited.has(currentNode)) continue;

        this.pushStep({
          type: "VISIT",
          nodeId: currentNode,
          fromNodeId: this.previous.get(currentNode),
          newDistance: currentDistance,
          previousDistance: currentDistance,
          description: "Visit node " + currentNode + " (current shortest distance " + currentDistance + ")."
        });

        this.visited.add(currentNode);

        this.pushStep({
          type: "SETTLED",
          nodeId: currentNode,
          fromNodeId: this.previous.get(currentNode),
          newDistance: currentDistance,
          previousDistance: currentDistance,
          description: "Settle node " + currentNode + ". Its shortest distance is finalized."
        });

        const neighbors = this.graph[currentNode] || [];
        for (const edge of neighbors) {
          const nextNode = edge.to;
          if (this.visited.has(nextNode)) continue;

          const previousDistance = this.distances.get(nextNode);
          const candidateDistance = currentDistance + edge.weight;

          if (candidateDistance < previousDistance) {
            this.distances.set(nextNode, candidateDistance);
            this.previous.set(nextNode, currentNode);
            if (this.priorityQueue.indexByNode.has(nextNode)) {
              this.priorityQueue.decreaseKey(nextNode, candidateDistance);
            } else {
              this.priorityQueue.insert(nextNode, candidateDistance);
            }

            this.pushStep({
              type: "RELAX",
              nodeId: nextNode,
              fromNodeId: currentNode,
              newDistance: candidateDistance,
              previousDistance,
              description:
                "Relax edge " +
                currentNode +
                " -> " +
                nextNode +
                ": distance improved from " +
                this.formatDistance(previousDistance) +
                " to " +
                candidateDistance +
                "."
            });
          }
        }
      }

      return this.steps.slice();
    }

    getShortestPath(endId) {
      if (!this.distances.has(endId)) {
        throw new Error("DijkstraEngine.getShortestPath: end node does not exist in graph.");
      }

      const endDistance = this.distances.get(endId);
      if (endDistance === Infinity) return [];

      const path = [];
      let cursor = endId;
      while (cursor !== null) {
        path.push(cursor);
        cursor = this.previous.get(cursor);
      }
      path.reverse();

      for (let i = 0; i < path.length; i += 1) {
        const nodeId = path[i];
        const fromNodeId = i > 0 ? path[i - 1] : null;
        this.pushStep({
          type: "PATH",
          nodeId,
          fromNodeId,
          newDistance: this.distances.get(nodeId),
          previousDistance: i > 0 ? this.distances.get(fromNodeId) : Infinity,
          description:
            i === 0
              ? "Path starts at " + nodeId + "."
              : "Path edge " + fromNodeId + " -> " + nodeId + "."
        });
      }

      return path;
    }

    getDistanceTable() {
      const table = {};
      for (const [nodeId, distance] of this.distances.entries()) {
        table[nodeId] = distance;
      }
      return table;
    }

    pushStep(step) {
      this.steps.push({
        type: step.type,
        nodeId: step.nodeId,
        fromNodeId: step.fromNodeId,
        newDistance: step.newDistance,
        previousDistance: step.previousDistance,
        pqState: this.priorityQueue.snapshot(),
        distTable: this.getDistanceTable(),
        description: step.description
      });
    }

    formatDistance(value) {
      return value === Infinity ? "Infinity" : String(value);
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { DijkstraEngine, MinHeap };
  }

  if (typeof window !== "undefined") {
    window.DijkstraEngine = DijkstraEngine;
  }
})();
