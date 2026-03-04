(() => {
  const algorithmData = [
    {
      id: "bfs",
      shortName: "BFS",
      badge: "GRAPH | TRAVERSAL",
      title: "BREADTH-FIRST SEARCH",
      subtitle: "Breadth-First Search - Discovered by: Edward F. Moore (1959)",
      complexity: {
        time: "O(V + E)",
        space: "O(V)",
        optimal: "Yes (unweighted shortest paths)"
      },
      concept: [
        "Breadth-First Search explores a graph level by level from a source node. It always expands the shallowest frontier first, which gives a natural layering of vertices by distance in number of edges.",
        "Because it uses a queue, BFS guarantees that the first time a node is discovered in an unweighted graph, the path used is the minimum-hop path from the source."
      ],
      application:
        "In Parameter Protector, BFS is used to inspect dependency and communication graphs for immediate risk propagation. It helps detect near-source anomalies quickly before they spread through deeper layers.",
      properties: [
        "Level-order exploration with deterministic queue behavior",
        "Finds shortest path in unweighted graphs",
        "Supports connected-component discovery",
        "Simple to trace and visualize for audits"
      ],
      useWhen:
        "Use BFS when edge weights are uniform or ignored, and you need shortest hop distance or rapid neighborhood expansion.",
      avoidWhen:
        "Avoid BFS when weighted costs drive decisions, or when memory is constrained on very wide graphs.",
      comparison:
        "Compared with DFS, BFS gives better shortest-path guarantees on unweighted graphs but can consume more memory due to large frontiers.",
      pseudocode: [
        "PROCEDURE BFS(G, source):",
        "  FOR each vertex v in G:",
        "    visited[v] <- false",
        "  queue <- empty",
        "  visited[source] <- true",
        "  ENQUEUE(queue, source)",
        "  WHILE queue is not empty:",
        "    u <- DEQUEUE(queue)",
        "    FOR each neighbor n of u:",
        "      IF visited[n] = false:",
        "        visited[n] <- true",
        "        ENQUEUE(queue, n)",
        "  RETURN visited"
      ].join("\n"),
      implementation: [
        "function bfs(graph, source) {",
        "  const queue = [source];",
        "  const visited = new Set([source]);",
        "  const order = [];",
        "",
        "  while (queue.length > 0) {",
        "    const node = queue.shift();",
        "    order.push(node);",
        "",
        "    for (const next of graph[node] || []) {",
        "      if (visited.has(next)) continue;",
        "      visited.add(next);",
        "      queue.push(next);",
        "    }",
        "  }",
        "",
        "  return order;",
        "}"
      ].join("\n"),
      trace: [
        { step: "0", state: "[A]", visited: "{A}", action: "Initialize queue with source A" },
        { step: "1", state: "[B, C]", visited: "{A, B, C}", action: "Dequeue A, enqueue B and C" },
        { step: "2", state: "[C, D, E]", visited: "{A, B, C, D, E}", action: "Dequeue B, enqueue D and E" },
        { step: "3", state: "[D, E, F]", visited: "{A, B, C, D, E, F}", action: "Dequeue C, enqueue F" },
        { step: "4", state: "[E, F, G]", visited: "{A, B, C, D, E, F, G}", action: "Dequeue D, enqueue G" }
      ],
      animSteps: [
        { note: "Start at A. Queue = [A].", nodes: ["A"], edges: [] },
        { note: "Expand A and discover B, C.", nodes: ["A", "B", "C"], edges: ["A-B", "A-C"] },
        { note: "Expand B and discover D, E.", nodes: ["A", "B", "C", "D", "E"], edges: ["B-D", "B-E"] },
        { note: "Expand C and discover F.", nodes: ["A", "B", "C", "D", "E", "F"], edges: ["C-F"] },
        { note: "Expand D and discover G.", nodes: ["A", "B", "C", "D", "E", "F", "G"], edges: ["D-G"] }
      ],
      comparisonRow: {
        type: "Traversal",
        time: "O(V + E)",
        space: "O(V)",
        negative: "No",
        path: "Yes",
        mst: "No"
      }
    },
    {
      id: "dfs",
      shortName: "DFS",
      badge: "GRAPH | TRAVERSAL",
      title: "DEPTH-FIRST SEARCH",
      subtitle: "Depth-First Search - Discovered by: Charles Pierre Tremeaux (1883)",
      complexity: {
        time: "O(V + E)",
        space: "O(V)",
        optimal: "No"
      },
      concept: [
        "Depth-First Search dives deep into one branch before backtracking. The stack discipline (explicit stack or recursion) reveals hierarchical structure and edge classifications naturally.",
        "DFS is a building block for cycle detection, articulation points, strongly connected components, and topological ordering in DAGs."
      ],
      application:
        "In Parameter Protector, DFS is used for deep dependency introspection and to identify hidden transitive chains that may carry delayed risk.",
      properties: [
        "Backtracking-based exploration order",
        "Works well for structural graph diagnostics",
        "Natural foundation for topological workflows",
        "Can be implemented recursively or iteratively"
      ],
      useWhen:
        "Use DFS for exhaustive structural analysis, cycle checks, and path existence where shortest path is not required.",
      avoidWhen:
        "Avoid DFS for shortest-path queries in unweighted graphs or when recursion depth can overflow on huge graphs.",
      comparison:
        "Compared with BFS, DFS can use less memory on wide graphs but does not guarantee minimum-hop paths.",
      pseudocode: [
        "PROCEDURE DFS(G, source):",
        "  FOR each vertex v in G:",
        "    visited[v] <- false",
        "  stack <- [source]",
        "  WHILE stack is not empty:",
        "    u <- POP(stack)",
        "    IF visited[u] = true:",
        "      CONTINUE",
        "    visited[u] <- true",
        "    FOR each neighbor n of u in reverse-order:",
        "      IF visited[n] = false:",
        "        PUSH(stack, n)",
        "  RETURN visited"
      ].join("\n"),
      implementation: [
        "function dfs(graph, source) {",
        "  const stack = [source];",
        "  const visited = new Set();",
        "  const order = [];",
        "",
        "  while (stack.length > 0) {",
        "    const node = stack.pop();",
        "    if (visited.has(node)) continue;",
        "",
        "    visited.add(node);",
        "    order.push(node);",
        "",
        "    const neighbors = [...(graph[node] || [])].reverse();",
        "    for (const next of neighbors) {",
        "      if (!visited.has(next)) stack.push(next);",
        "    }",
        "  }",
        "",
        "  return order;",
        "}"
      ].join("\n"),
      trace: [
        { step: "0", state: "[A]", visited: "{}", action: "Initialize stack with A" },
        { step: "1", state: "[C, B]", visited: "{A}", action: "Pop A, push C then B" },
        { step: "2", state: "[C, E, D]", visited: "{A, B}", action: "Pop B, push E then D" },
        { step: "3", state: "[C, E, G]", visited: "{A, B, D}", action: "Pop D, push G" },
        { step: "4", state: "[C, E]", visited: "{A, B, D, G}", action: "Pop G, backtrack" }
      ],
      animSteps: [
        { note: "Start at A and push neighbors.", nodes: ["A"], edges: [] },
        { note: "Dive into B from A.", nodes: ["A", "B"], edges: ["A-B"] },
        { note: "Dive into D from B.", nodes: ["A", "B", "D"], edges: ["B-D"] },
        { note: "Continue to G from D.", nodes: ["A", "B", "D", "G"], edges: ["D-G"] },
        { note: "Backtrack and explore C then F.", nodes: ["A", "B", "D", "G", "C", "F"], edges: ["A-C", "C-F"] }
      ],
      comparisonRow: {
        type: "Traversal",
        time: "O(V + E)",
        space: "O(V)",
        negative: "No",
        path: "Yes",
        mst: "No"
      }
    },
    {
      id: "dijkstra",
      shortName: "Dijkstra",
      badge: "GRAPH | PATHFINDING",
      title: "DIJKSTRA'S ALGORITHM",
      subtitle: "Dijkstra's Shortest Path - Discovered by: Edsger W. Dijkstra (1956)",
      complexity: {
        time: "O((V + E) log V)",
        space: "O(V)",
        optimal: "Yes (non-negative weights)"
      },
      concept: [
        "Dijkstra's algorithm repeatedly settles the vertex with smallest known tentative distance. Once settled, that distance is final when all edge weights are non-negative.",
        "A priority queue allows efficient extraction of the next best frontier node and supports repeated edge relaxation."
      ],
      application:
        "In Parameter Protector, Dijkstra ranks safest propagation routes and helps choose minimal-risk traversal through weighted dependency graphs.",
      properties: [
        "Greedy shortest-path strategy with proven correctness on non-negative edges",
        "Supports predecessor reconstruction for full route output",
        "Efficient with binary heap or Fibonacci heap",
        "Widely used in routing and map engines"
      ],
      useWhen:
        "Use when weights represent cost/latency/risk and all weights are non-negative.",
      avoidWhen:
        "Avoid when negative edges exist; choose Bellman-Ford or Johnson-style preprocessing instead.",
      comparison:
        "Compared with Bellman-Ford, Dijkstra is much faster on sparse graphs but cannot safely process negative-weight edges.",
      pseudocode: [
        "PROCEDURE DIJKSTRA(G, source):",
        "  dist[*] <- infinity",
        "  dist[source] <- 0",
        "  pq <- min-priority-queue with (0, source)",
        "  WHILE pq is not empty:",
        "    (d, u) <- EXTRACT-MIN(pq)",
        "    IF d > dist[u]:",
        "      CONTINUE",
        "    FOR each edge (u, v, w):",
        "      IF dist[u] + w < dist[v]:",
        "        dist[v] <- dist[u] + w",
        "        parent[v] <- u",
        "        INSERT(pq, (dist[v], v))",
        "  RETURN dist, parent"
      ].join("\n"),
      implementation: [
        "function dijkstra(graph, source) {",
        "  const dist = Object.fromEntries(Object.keys(graph).map((k) => [k, Infinity]));",
        "  const parent = {};",
        "  const pq = [[0, source]];",
        "  dist[source] = 0;",
        "",
        "  while (pq.length > 0) {",
        "    pq.sort((a, b) => a[0] - b[0]);",
        "    const [cost, node] = pq.shift();",
        "    if (cost > dist[node]) continue;",
        "",
        "    for (const [next, weight] of graph[node] || []) {",
        "      const nextCost = cost + weight;",
        "      if (nextCost >= dist[next]) continue;",
        "      dist[next] = nextCost;",
        "      parent[next] = node;",
        "      pq.push([nextCost, next]);",
        "    }",
        "  }",
        "",
        "  return { dist, parent };",
        "}"
      ].join("\n"),
      trace: [
        { step: "0", state: "PQ=[(0,A)]", visited: "Settled={}", action: "Initialize source distance" },
        { step: "1", state: "PQ=[(2,B),(4,C)]", visited: "Settled={A}", action: "Relax outgoing edges from A" },
        { step: "2", state: "PQ=[(3,D),(4,C),(6,E)]", visited: "Settled={A,B}", action: "Extract B, relax D and E" },
        { step: "3", state: "PQ=[(4,C),(5,F),(6,E)]", visited: "Settled={A,B,D}", action: "Extract D, relax F" },
        { step: "4", state: "PQ=[(5,F),(6,E),(7,G)]", visited: "Settled={A,B,D,C}", action: "Extract C, relax G via C/E" }
      ],
      animSteps: [
        { note: "Set A as source with distance 0.", nodes: ["A"], edges: [] },
        { note: "Relax edges from A to B and C.", nodes: ["A", "B", "C"], edges: ["A-B", "A-C"] },
        { note: "Settle B and relax toward D/E.", nodes: ["A", "B", "C", "D", "E"], edges: ["B-D", "B-E"] },
        { note: "Settle D and relax toward F.", nodes: ["A", "B", "C", "D", "E", "F"], edges: ["D-F"] },
        { note: "Settle E and finalize G candidate.", nodes: ["A", "B", "C", "D", "E", "F", "G"], edges: ["E-G"] }
      ],
      comparisonRow: {
        type: "Pathfinding",
        time: "O((V + E) log V)",
        space: "O(V)",
        negative: "No",
        path: "Yes",
        mst: "No"
      }
    },
    {
      id: "bellman-ford",
      shortName: "Bellman-Ford",
      badge: "GRAPH | PATHFINDING",
      title: "BELLMAN-FORD",
      subtitle: "Bellman-Ford - Discovered by: Richard Bellman (1958) and Lester Ford Jr. (1956)",
      complexity: {
        time: "O(VE)",
        space: "O(V)",
        optimal: "Yes (if no negative cycle)"
      },
      concept: [
        "Bellman-Ford relaxes every edge repeatedly for |V|-1 rounds. This guarantees shortest-path convergence even with negative edge weights as long as no negative cycles are reachable.",
        "A final extra relaxation pass detects negative cycles by checking if any distance can still decrease."
      ],
      application:
        "Parameter Protector uses Bellman-Ford for hostile or uncertain weighted graphs where negative adjustments can represent mitigation credits or adversarial offsets.",
      properties: [
        "Handles negative weights safely",
        "Detects negative cycles explicitly",
        "Simple edge-list based implementation",
        "Deterministic convergence bound of |V|-1 passes"
      ],
      useWhen:
        "Use when negative edge values are valid and correctness is more important than speed.",
      avoidWhen:
        "Avoid on very large dense graphs when all weights are non-negative and faster alternatives exist.",
      comparison:
        "Compared with Dijkstra, Bellman-Ford is slower but strictly more general due to negative-edge support and cycle detection.",
      pseudocode: [
        "PROCEDURE BELLMAN_FORD(V, edges, source):",
        "  dist[*] <- infinity",
        "  dist[source] <- 0",
        "  REPEAT |V| - 1 times:",
        "    updated <- false",
        "    FOR each edge (u, v, w):",
        "      IF dist[u] + w < dist[v]:",
        "        dist[v] <- dist[u] + w",
        "        parent[v] <- u",
        "        updated <- true",
        "    IF updated = false:",
        "      BREAK",
        "  FOR each edge (u, v, w):",
        "    IF dist[u] + w < dist[v]:",
        "      REPORT negative cycle",
        "  RETURN dist, parent"
      ].join("\n"),
      implementation: [
        "function bellmanFord(vertices, edges, source) {",
        "  const dist = Object.fromEntries(vertices.map((v) => [v, Infinity]));",
        "  const parent = {};",
        "  dist[source] = 0;",
        "",
        "  for (let i = 0; i < vertices.length - 1; i += 1) {",
        "    let updated = false;",
        "    for (const [u, v, w] of edges) {",
        "      if (dist[u] === Infinity) continue;",
        "      if (dist[u] + w >= dist[v]) continue;",
        "      dist[v] = dist[u] + w;",
        "      parent[v] = u;",
        "      updated = true;",
        "    }",
        "    if (!updated) break;",
        "  }",
        "",
        "  return { dist, parent };",
        "}"
      ].join("\n"),
      trace: [
        { step: "0", state: "Pass=0", visited: "dist[A]=0, others=inf", action: "Initialize all distances" },
        { step: "1", state: "Pass=1", visited: "dist[B]=2, dist[C]=4", action: "Relax A->B and A->C" },
        { step: "2", state: "Pass=2", visited: "dist[D]=3, dist[E]=5", action: "Relax through B and C" },
        { step: "3", state: "Pass=3", visited: "dist[F]=4, dist[G]=6", action: "Relax toward sink nodes" },
        { step: "4", state: "Cycle check", visited: "No updates", action: "No negative cycle detected" }
      ],
      animSteps: [
        { note: "Initialize source and distances.", nodes: ["A"], edges: [] },
        { note: "First pass relaxes outgoing edges from A.", nodes: ["A", "B", "C"], edges: ["A-B", "A-C"] },
        { note: "Second pass updates D and E.", nodes: ["A", "B", "C", "D", "E"], edges: ["B-D", "C-E"] },
        { note: "Third pass updates F/G candidates.", nodes: ["A", "B", "C", "D", "E", "F", "G"], edges: ["D-F", "E-G"] },
        { note: "Final pass checks for negative-cycle change.", nodes: ["A", "B", "C", "D", "E", "F", "G"], edges: ["F-G"] }
      ],
      comparisonRow: {
        type: "Pathfinding",
        time: "O(VE)",
        space: "O(V)",
        negative: "Yes",
        path: "Yes",
        mst: "No"
      }
    },
    {
      id: "floyd-warshall",
      shortName: "Floyd-Warshall",
      badge: "GRAPH | PATHFINDING",
      title: "FLOYD-WARSHALL",
      subtitle: "Floyd-Warshall - Discovered by: Robert Floyd and Stephen Warshall (1962)",
      complexity: {
        time: "O(V^3)",
        space: "O(V^2)",
        optimal: "Yes (all-pairs shortest paths)"
      },
      concept: [
        "Floyd-Warshall computes shortest distances between every pair of vertices using dynamic programming. Each iteration allows one additional intermediate vertex in candidate paths.",
        "The recurrence dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]) is applied for every i, j, k triple."
      ],
      application:
        "In Parameter Protector, Floyd-Warshall is useful for full graph risk baselines where any node can initiate a query and fast all-pairs lookups are needed after preprocessing.",
      properties: [
        "All-pairs shortest path in one preprocessing sweep",
        "Handles negative edges if no negative cycle exists",
        "Matrix-based and implementation-friendly",
        "Enables transitive closure style analysis"
      ],
      useWhen:
        "Use when all-pairs reachability/cost is needed and graph size is moderate enough for O(V^2) memory.",
      avoidWhen:
        "Avoid on huge sparse graphs where repeated single-source algorithms are more memory-efficient.",
      comparison:
        "Compared with Dijkstra/Bellman-Ford, Floyd-Warshall has higher upfront cost but answers any source-target query immediately afterward.",
      pseudocode: [
        "PROCEDURE FLOYD_WARSHALL(dist):",
        "  n <- number of vertices",
        "  FOR k from 1 to n:",
        "    FOR i from 1 to n:",
        "      FOR j from 1 to n:",
        "        IF dist[i][k] + dist[k][j] < dist[i][j]:",
        "          dist[i][j] <- dist[i][k] + dist[k][j]",
        "          next[i][j] <- next[i][k]",
        "  RETURN dist, next"
      ].join("\n"),
      implementation: [
        "function floydWarshall(matrix) {",
        "  const n = matrix.length;",
        "  const dist = matrix.map((row) => row.slice());",
        "",
        "  for (let k = 0; k < n; k += 1) {",
        "    for (let i = 0; i < n; i += 1) {",
        "      for (let j = 0; j < n; j += 1) {",
        "        const throughK = dist[i][k] + dist[k][j];",
        "        if (throughK >= dist[i][j]) continue;",
        "        dist[i][j] = throughK;",
        "      }",
        "    }",
        "  }",
        "",
        "  return dist;",
        "}"
      ].join("\n"),
      trace: [
        { step: "0", state: "k = -", visited: "Matrix initialized", action: "Set direct edges and zero diagonal" },
        { step: "1", state: "k = A", visited: "dist[*][*] updated", action: "Allow A as intermediate node" },
        { step: "2", state: "k = B", visited: "dist[C][D] improved", action: "Relax C->B->D style paths" },
        { step: "3", state: "k = C", visited: "dist[A][E] improved", action: "Relax via C intermediates" },
        { step: "4", state: "k = ...", visited: "Converged matrix", action: "All-pairs shortest distances ready" }
      ],
      animSteps: [
        { note: "Initialize adjacency matrix and diagonal zeros.", nodes: ["A", "B"], edges: ["A-B"] },
        { note: "Use B as intermediate, relax nearby paths.", nodes: ["A", "B", "D"], edges: ["B-D"] },
        { note: "Use C as intermediate to improve A->E.", nodes: ["A", "C", "E"], edges: ["A-C", "C-E"] },
        { note: "Use E as intermediate to refine routes to G.", nodes: ["C", "E", "G"], edges: ["E-G"] },
        { note: "Final matrix has shortest paths for all pairs.", nodes: ["A", "B", "C", "D", "E", "F", "G"], edges: ["F-G"] }
      ],
      comparisonRow: {
        type: "Pathfinding",
        time: "O(V^3)",
        space: "O(V^2)",
        negative: "Yes",
        path: "Yes",
        mst: "No"
      }
    },
    {
      id: "prim",
      shortName: "Prim",
      badge: "GRAPH | MST",
      title: "PRIM'S ALGORITHM",
      subtitle: "Prim's Minimum Spanning Tree - Popularized by: Robert C. Prim (1957)",
      complexity: {
        time: "O((V + E) log V)",
        space: "O(V)",
        optimal: "Yes"
      },
      concept: [
        "Prim's algorithm grows an MST from a start vertex by repeatedly adding the lightest edge that connects the current tree to a new vertex.",
        "It is a greedy algorithm that remains optimal because each chosen edge is safe with respect to the cut property."
      ],
      application:
        "Parameter Protector uses Prim for low-cost monitoring backbone extraction when building minimum-overhead graph overlays for inspection.",
      properties: [
        "Greedy cut-based expansion",
        "Maintains connected growing tree",
        "Priority queue friendly implementation",
        "Optimal for connected weighted undirected graphs"
      ],
      useWhen:
        "Use for connected undirected weighted graphs when you need one minimal spanning tree from a chosen start.",
      avoidWhen:
        "Avoid for disconnected graphs (unless running per component) or directed problems where MST is undefined.",
      comparison:
        "Compared with Kruskal, Prim is often preferred on dense graphs, while Kruskal performs strongly on sparse edge-sorted workloads.",
      pseudocode: [
        "PROCEDURE PRIM(G, start):",
        "  visited <- {start}",
        "  pq <- all edges from start",
        "  mst <- empty",
        "  WHILE pq is not empty AND |visited| < |V|:",
        "    (w, u, v) <- EXTRACT-MIN(pq)",
        "    IF v in visited:",
        "      CONTINUE",
        "    ADD (u, v, w) to mst",
        "    ADD v to visited",
        "    FOR each edge (v, x, wx):",
        "      IF x not in visited:",
        "        INSERT(pq, (wx, v, x))",
        "  RETURN mst"
      ].join("\n"),
      implementation: [
        "function primMST(graph, start) {",
        "  const visited = new Set([start]);",
        "  const edges = [...(graph[start] || [])].map(([to, w]) => [w, start, to]);",
        "  const mst = [];",
        "",
        "  while (edges.length > 0 && visited.size < Object.keys(graph).length) {",
        "    edges.sort((a, b) => a[0] - b[0]);",
        "    const [weight, from, to] = edges.shift();",
        "    if (visited.has(to)) continue;",
        "",
        "    visited.add(to);",
        "    mst.push([from, to, weight]);",
        "",
        "    for (const [next, nextWeight] of graph[to] || []) {",
        "      if (!visited.has(next)) edges.push([nextWeight, to, next]);",
        "    }",
        "  }",
        "",
        "  return mst;",
        "}"
      ].join("\n"),
      trace: [
        { step: "0", state: "PQ={(A,B,2),(A,C,4)}", visited: "{A}", action: "Initialize from start A" },
        { step: "1", state: "PQ add edges of B", visited: "{A,B}", action: "Pick (A,B,2)" },
        { step: "2", state: "PQ add edges of C", visited: "{A,B,C}", action: "Pick next light edge to C" },
        { step: "3", state: "PQ add edges of E", visited: "{A,B,C,E}", action: "Pick light edge to E" },
        { step: "4", state: "MST size=V-1", visited: "{A,B,C,D,E,F,G}", action: "Continue until all vertices joined" }
      ],
      animSteps: [
        { note: "Start tree at A.", nodes: ["A"], edges: [] },
        { note: "Pick minimum edge A-B.", nodes: ["A", "B"], edges: ["A-B"] },
        { note: "Add C via next light frontier edge.", nodes: ["A", "B", "C"], edges: ["A-C"] },
        { note: "Add E to extend minimal frontier.", nodes: ["A", "B", "C", "E"], edges: ["C-E"] },
        { note: "Complete tree by adding F and G branches.", nodes: ["A", "B", "C", "E", "F", "G"], edges: ["E-F", "E-G"] }
      ],
      comparisonRow: {
        type: "MST",
        time: "O((V + E) log V)",
        space: "O(V)",
        negative: "No",
        path: "No",
        mst: "Yes"
      }
    },
    {
      id: "kruskal",
      shortName: "Kruskal",
      badge: "GRAPH | MST",
      title: "KRUSKAL'S ALGORITHM",
      subtitle: "Kruskal's Minimum Spanning Tree - Discovered by: Joseph Kruskal (1956)",
      complexity: {
        time: "O(E log E)",
        space: "O(V)",
        optimal: "Yes"
      },
      concept: [
        "Kruskal's algorithm sorts all edges by weight and greedily picks the next lightest edge that does not create a cycle.",
        "A disjoint-set union (Union-Find) structure efficiently checks cycle formation and merges components."
      ],
      application:
        "In Parameter Protector, Kruskal is used for component-first minimization where sparse risk graphs need low-cost spanning connections across disconnected subregions.",
      properties: [
        "Global edge-order greedy strategy",
        "Cycle prevention via Union-Find",
        "Naturally handles forests in disconnected inputs",
        "Strong on sparse graphs"
      ],
      useWhen:
        "Use when edges are easy to sort and graph is sparse or naturally edge-centric.",
      avoidWhen:
        "Avoid when a vertex-centric growth process is required or when edge sorting dominates runtime heavily.",
      comparison:
        "Compared with Prim, Kruskal builds MST by global edge selection instead of local frontier growth from one starting vertex.",
      pseudocode: [
        "PROCEDURE KRUSKAL(V, edges):",
        "  SORT edges by weight ascending",
        "  MAKE-SET(v) for each vertex v",
        "  mst <- empty",
        "  FOR each edge (u, v, w) in sorted order:",
        "    IF FIND(u) != FIND(v):",
        "      UNION(u, v)",
        "      ADD (u, v, w) to mst",
        "    IF |mst| = |V| - 1:",
        "      BREAK",
        "  RETURN mst"
      ].join("\n"),
      implementation: [
        "function kruskalMST(vertices, edges) {",
        "  const parent = Object.fromEntries(vertices.map((v) => [v, v]));",
        "  const rank = Object.fromEntries(vertices.map((v) => [v, 0]));",
        "",
        "  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x])));",
        "  const union = (a, b) => {",
        "    const ra = find(a);",
        "    const rb = find(b);",
        "    if (ra === rb) return false;",
        "    if (rank[ra] < rank[rb]) parent[ra] = rb;",
        "    else if (rank[ra] > rank[rb]) parent[rb] = ra;",
        "    else { parent[rb] = ra; rank[ra] += 1; }",
        "    return true;",
        "  };",
        "",
        "  return edges.sort((x, y) => x[2] - y[2]).filter(([u, v]) => union(u, v));",
        "}"
      ].join("\n"),
      trace: [
        { step: "0", state: "Sorted edges ready", visited: "Sets={A}{B}{C}...", action: "Initialize disjoint sets" },
        { step: "1", state: "Pick (A,B,2)", visited: "Union(A,B)", action: "Add edge, no cycle" },
        { step: "2", state: "Pick (B,D,3)", visited: "Union(B,D)", action: "Add edge, no cycle" },
        { step: "3", state: "Skip (A,D,4)", visited: "Find(A)=Find(D)", action: "Reject edge, forms cycle" },
        { step: "4", state: "MST size=V-1", visited: "Single component", action: "Stop when MST complete" }
      ],
      animSteps: [
        { note: "Sort all edges by weight.", nodes: ["A", "B"], edges: ["A-B"] },
        { note: "Pick A-B as first safe edge.", nodes: ["A", "B"], edges: ["A-B"] },
        { note: "Pick B-D and keep components acyclic.", nodes: ["A", "B", "D"], edges: ["B-D"] },
        { note: "Pick C-E to connect another component.", nodes: ["A", "B", "C", "D", "E"], edges: ["C-E"] },
        { note: "Add E-G and E-F to complete MST.", nodes: ["A", "B", "C", "D", "E", "F", "G"], edges: ["E-G", "E-F"] }
      ],
      comparisonRow: {
        type: "MST",
        time: "O(E log E)",
        space: "O(V)",
        negative: "No",
        path: "No",
        mst: "Yes"
      }
    },
    {
      id: "topo-sort",
      shortName: "Topo Sort",
      badge: "GRAPH | TRAVERSAL",
      title: "TOPOLOGICAL SORT",
      subtitle: "Topological Sort (Kahn's Method) - Discovered by: Arthur B. Kahn (1962)",
      complexity: {
        time: "O(V + E)",
        space: "O(V)",
        optimal: "Yes (for DAG ordering)"
      },
      concept: [
        "Topological sort linearizes a directed acyclic graph so that every edge u -> v places u before v in the ordering.",
        "Kahn's algorithm repeatedly removes nodes with in-degree zero, updating in-degrees of outgoing neighbors."
      ],
      application:
        "Parameter Protector applies topological ordering to dependency execution plans, ensuring validation passes run in safe prerequisite order.",
      properties: [
        "Valid only for DAGs",
        "Detects cycles if ordering cannot include all nodes",
        "Useful for build systems and dependency pipelines",
        "Can be implemented via queue or DFS postorder"
      ],
      useWhen:
        "Use when precedence constraints exist and graph is expected to be acyclic.",
      avoidWhen:
        "Avoid when cycles are semantically valid or when the graph is undirected.",
      comparison:
        "Compared with DFS ordering, Kahn's method gives explicit in-degree state, which is useful for traceability and cycle diagnostics.",
      pseudocode: [
        "PROCEDURE TOPO_SORT_KAHN(V, edges):",
        "  indegree[*] <- 0",
        "  FOR each edge (u, v):",
        "    indegree[v] <- indegree[v] + 1",
        "  queue <- all vertices with indegree 0",
        "  order <- empty",
        "  WHILE queue is not empty:",
        "    u <- DEQUEUE(queue)",
        "    APPEND u to order",
        "    FOR each edge (u, v):",
        "      indegree[v] <- indegree[v] - 1",
        "      IF indegree[v] = 0:",
        "        ENQUEUE(queue, v)",
        "  IF |order| != |V|: REPORT cycle",
        "  RETURN order"
      ].join("\n"),
      implementation: [
        "function topoSortKahn(vertices, edges) {",
        "  const graph = Object.fromEntries(vertices.map((v) => [v, []]));",
        "  const indegree = Object.fromEntries(vertices.map((v) => [v, 0]));",
        "",
        "  for (const [u, v] of edges) {",
        "    graph[u].push(v);",
        "    indegree[v] += 1;",
        "  }",
        "",
        "  const queue = vertices.filter((v) => indegree[v] === 0);",
        "  const order = [];",
        "",
        "  while (queue.length > 0) {",
        "    const node = queue.shift();",
        "    order.push(node);",
        "    for (const next of graph[node]) {",
        "      indegree[next] -= 1;",
        "      if (indegree[next] === 0) queue.push(next);",
        "    }",
        "  }",
        "",
        "  return order.length === vertices.length ? order : null;",
        "}"
      ].join("\n"),
      trace: [
        { step: "0", state: "Queue=[A,B]", visited: "Order=[]", action: "Initialize nodes with indegree 0" },
        { step: "1", state: "Queue=[B,C]", visited: "Order=[A]", action: "Pop A, decrement children indegree" },
        { step: "2", state: "Queue=[C,D]", visited: "Order=[A,B]", action: "Pop B, enqueue newly zero-indegree node D" },
        { step: "3", state: "Queue=[D,E]", visited: "Order=[A,B,C]", action: "Pop C, unlock E" },
        { step: "4", state: "Queue=[F]", visited: "Order=[A,B,C,D,E]", action: "Continue until all nodes ordered" }
      ],
      animSteps: [
        { note: "Compute indegrees and enqueue roots.", nodes: ["A", "B"], edges: [] },
        { note: "Output A and reduce indegree of C/D.", nodes: ["A", "C", "D"], edges: ["A-C", "A-D"] },
        { note: "Output B and unlock D fully.", nodes: ["B", "D"], edges: ["B-D"] },
        { note: "Output C then E as indegree reaches zero.", nodes: ["C", "E"], edges: ["C-E"] },
        { note: "Output D/E then F to finish order.", nodes: ["D", "E", "F"], edges: ["D-F", "E-F"] }
      ],
      comparisonRow: {
        type: "Traversal / Ordering",
        time: "O(V + E)",
        space: "O(V)",
        negative: "N/A",
        path: "No",
        mst: "No"
      }
    }
  ];

  const root = document.getElementById("algoDeepDiveRoot");
  const compareBody = document.getElementById("compareTableBody");
  const codeStore = new Map();

  if (!root || !compareBody) return;

  function escapeHtml(value) {
    return value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function highlightLine(rawLine, language) {
    let line = escapeHtml(rawLine);

    if (language === "js") {
      line = line.replace(/(\/\/.*)$/g, '<span class="token-comment">$1</span>');
      line = line.replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g, '<span class="token-string">$1</span>');
      line = line.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="token-number">$1</span>');
      line = line.replace(
        /\b(const|let|var|function|return|if|else|for|while|continue|break|new|true|false|null|Infinity)\b/g,
        '<span class="token-keyword">$1</span>'
      );
      line = line.replace(/\b([A-Za-z_][A-Za-z0-9_]*)\s*(?=\()/g, '<span class="token-fn">$1</span>');
    } else {
      line = line.replace(
        /\b(PROCEDURE|FOR|WHILE|IF|THEN|RETURN|BREAK|CONTINUE|REPEAT|SORT|ADD|REPORT|APPEND|ENQUEUE|DEQUEUE|PUSH|POP|EXTRACT|INSERT)\b/g,
        '<span class="token-keyword">$1</span>'
      );
      line = line.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="token-number">$1</span>');
    }

    return line;
  }

  function buildCodePanel({ title, codeKey, language, source }) {
    codeStore.set(codeKey, source.trimEnd());
    return `
      <article class="code-panel">
        <div class="code-head">
          <h3>${title}</h3>
          <button class="copy-code" type="button" data-copy-code="${codeKey}">Copy</button>
        </div>
        <ol class="code-lines" data-code-lines="${codeKey}" data-code-language="${language}"></ol>
      </article>
    `;
  }

  function buildAlgorithmSection(algorithm) {
    const pseudoKey = `pseudo-${algorithm.id}`;
    const implKey = `impl-${algorithm.id}`;

    const propertyItems = algorithm.properties
      .map((item) => `<li><span aria-hidden="true">&gt;</span>${item}</li>`)
      .join("");

    const traceRows = algorithm.trace
      .map(
        (row) => `
          <tr>
            <td>${row.step}</td>
            <td>${escapeHtml(row.state)}</td>
            <td>${escapeHtml(row.visited)}</td>
            <td>${escapeHtml(row.action)}</td>
          </tr>
        `
      )
      .join("");

    return `
      <article class="algo-section glass-card" id="${algorithm.id}">
        <p class="algo-badge">${algorithm.badge}</p>
        <h2 class="algo-title">${algorithm.title}</h2>
        <p class="algo-meta">${algorithm.subtitle}</p>

        <div class="complexity-row">
          <span class="metric-chip time">TIME: ${algorithm.complexity.time}</span>
          <span class="metric-chip space">SPACE: ${algorithm.complexity.space}</span>
          <span class="metric-chip optimal">OPTIMAL: ${algorithm.complexity.optimal}</span>
        </div>

        <div class="algo-layout">
          <div class="algo-copy">
            <section>
              <h3>Core Concept</h3>
              <p>${algorithm.concept[0]}</p>
              <p>${algorithm.concept[1]}</p>
            </section>

            <section>
              <h3>How it applies to Parameter Protector</h3>
              <p>${algorithm.application}</p>
            </section>

            <section>
              <h3>Key Properties</h3>
              <ul class="key-points">${propertyItems}</ul>
            </section>

            <section>
              <h3>When to use vs when NOT to use</h3>
              <div class="usage-grid">
                <article class="usage-card good">
                  <h4>Use when</h4>
                  <p>${algorithm.useWhen}</p>
                </article>
                <article class="usage-card bad">
                  <h4>Avoid when</h4>
                  <p>${algorithm.avoidWhen}</p>
                </article>
              </div>
            </section>

            <section>
              <h3>Comparison to similar algorithms</h3>
              <p>${algorithm.comparison}</p>
            </section>
          </div>

          <aside class="algo-visualizer" data-visualizer="${algorithm.id}">
            <h3>Live Mini Visualizer</h3>
            <canvas class="mini-graph-canvas" data-canvas aria-label="${algorithm.shortName} mini visualizer"></canvas>
            <div class="visual-controls">
              <div class="speed-wrap">
                <label for="speed-${algorithm.id}">Speed</label>
                <input id="speed-${algorithm.id}" type="range" min="0.5" max="2.5" step="0.1" value="1" data-speed />
                <output data-speed-output>1.0x</output>
              </div>
              <button class="play-toggle" type="button" data-toggle>Pause</button>
            </div>
            <p class="step-note" data-step-note>${algorithm.animSteps[0].note}</p>
          </aside>
        </div>

        <div class="code-panels">
          ${buildCodePanel({
            title: "Pseudocode",
            codeKey: pseudoKey,
            language: "pseudo",
            source: algorithm.pseudocode
          })}
          ${buildCodePanel({
            title: "JavaScript Implementation",
            codeKey: implKey,
            language: "js",
            source: algorithm.implementation
          })}
        </div>

        <div class="trace-wrap">
          <table class="trace-table">
            <thead>
              <tr>
                <th>Step</th>
                <th>Queue/Stack</th>
                <th>Visited</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${traceRows}
            </tbody>
          </table>
        </div>

        <div class="algo-actions">
          <a class="btn btn-primary" href="visualizer.html">Visualize Full -&gt;</a>
        </div>
      </article>
    `;
  }

  root.innerHTML = algorithmData.map(buildAlgorithmSection).join("");

  compareBody.innerHTML = algorithmData
    .map(
      (algorithm) => `
        <tr>
          <td>${algorithm.shortName}</td>
          <td>${algorithm.comparisonRow.type}</td>
          <td>${algorithm.comparisonRow.time}</td>
          <td>${algorithm.comparisonRow.space}</td>
          <td>${algorithm.comparisonRow.negative}</td>
          <td>${algorithm.comparisonRow.path}</td>
          <td>${algorithm.comparisonRow.mst}</td>
        </tr>
      `
    )
    .join("");

  document.querySelectorAll("[data-code-lines]").forEach((listNode) => {
    const codeKey = listNode.getAttribute("data-code-lines");
    const language = listNode.getAttribute("data-code-language");
    const source = codeStore.get(codeKey) || "";
    const lines = source.split("\n");

    listNode.innerHTML = lines
      .map((line) => `<li>${highlightLine(line, language === "js" ? "js" : "pseudo")}</li>`)
      .join("");
  });

  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_error) {
      const tempArea = document.createElement("textarea");
      tempArea.value = text;
      tempArea.setAttribute("readonly", "true");
      tempArea.style.position = "absolute";
      tempArea.style.left = "-9999px";
      document.body.appendChild(tempArea);
      tempArea.select();
      const copied = document.execCommand("copy");
      tempArea.remove();
      return copied;
    }
  }

  document.addEventListener("click", async (event) => {
    const copyButton = event.target.closest("[data-copy-code]");
    if (!copyButton) return;

    const codeKey = copyButton.getAttribute("data-copy-code");
    const source = codeStore.get(codeKey);
    if (!source) return;

    const copied = await copyToClipboard(source);
    const original = copyButton.textContent;
    copyButton.textContent = copied ? "Copied" : "Failed";
    setTimeout(() => {
      copyButton.textContent = original;
    }, 1200);
  });

  const nodePositions = {
    A: [0.12, 0.2],
    B: [0.31, 0.14],
    C: [0.3, 0.45],
    D: [0.53, 0.23],
    E: [0.56, 0.58],
    F: [0.78, 0.33],
    G: [0.8, 0.74]
  };

  const baseEdges = [
    ["A", "B"],
    ["A", "C"],
    ["B", "D"],
    ["B", "E"],
    ["C", "D"],
    ["C", "E"],
    ["C", "F"],
    ["D", "F"],
    ["D", "G"],
    ["E", "F"],
    ["E", "G"],
    ["F", "G"]
  ];

  function normalizeEdgeKey(edge) {
    const [a, b] = edge.split("-");
    return a < b ? `${a}-${b}` : `${b}-${a}`;
  }

  function drawMiniGraph(ctx, width, height, step) {
    ctx.clearRect(0, 0, width, height);

    const activeNodes = new Set(step.nodes || []);
    const activeEdges = new Set((step.edges || []).map(normalizeEdgeKey));

    ctx.fillStyle = "rgba(3, 7, 18, 0.85)";
    ctx.fillRect(0, 0, width, height);

    for (const [from, to] of baseEdges) {
      const key = normalizeEdgeKey(`${from}-${to}`);
      const fromPoint = nodePositions[from];
      const toPoint = nodePositions[to];
      const x1 = fromPoint[0] * width;
      const y1 = fromPoint[1] * height;
      const x2 = toPoint[0] * width;
      const y2 = toPoint[1] * height;

      const isActive = activeEdges.has(key);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = isActive ? "rgba(34, 211, 238, 0.95)" : "rgba(148, 163, 184, 0.38)";
      ctx.lineWidth = isActive ? 2.4 : 1.15;
      ctx.stroke();
    }

    Object.entries(nodePositions).forEach(([name, point]) => {
      const x = point[0] * width;
      const y = point[1] * height;
      const isActive = activeNodes.has(name);

      ctx.beginPath();
      ctx.arc(x, y, isActive ? 8.4 : 6.2, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? "rgba(139, 92, 246, 0.95)" : "rgba(34, 211, 238, 0.72)";
      ctx.fill();

      ctx.fillStyle = "#e8f4ff";
      ctx.font = "11px JetBrains Mono, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(name, x, y);
    });
  }

  function initMiniVisualizers() {
    const visualizerNodes = [...document.querySelectorAll("[data-visualizer]")];
    if (!visualizerNodes.length) return;

    visualizerNodes.forEach((visualizerNode) => {
      const id = visualizerNode.getAttribute("data-visualizer");
      const algorithm = algorithmData.find((entry) => entry.id === id);
      const canvas = visualizerNode.querySelector("[data-canvas]");
      const speedInput = visualizerNode.querySelector("[data-speed]");
      const speedOutput = visualizerNode.querySelector("[data-speed-output]");
      const toggleButton = visualizerNode.querySelector("[data-toggle]");
      const stepNote = visualizerNode.querySelector("[data-step-note]");

      if (!algorithm || !canvas || !speedInput || !speedOutput || !toggleButton || !stepNote) return;

      const context = canvas.getContext("2d");
      if (!context) return;

      const state = {
        width: 0,
        height: 0,
        speed: Number(speedInput.value),
        playing: true,
        stepIndex: 0,
        lastStepTime: 0
      };

      const resize = () => {
        const ratio = Math.max(1, window.devicePixelRatio || 1);
        const width = canvas.clientWidth || 420;
        const height = canvas.clientHeight || 220;
        canvas.width = Math.floor(width * ratio);
        canvas.height = Math.floor(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        state.width = width;
        state.height = height;
      };

      resize();

      const frame = (timestamp) => {
        if (state.playing) {
          const interval = 1100 / state.speed;
          if (timestamp - state.lastStepTime >= interval) {
            state.stepIndex = (state.stepIndex + 1) % algorithm.animSteps.length;
            state.lastStepTime = timestamp;
            stepNote.textContent = algorithm.animSteps[state.stepIndex].note;
          }
        }

        drawMiniGraph(context, state.width, state.height, algorithm.animSteps[state.stepIndex]);
        window.requestAnimationFrame(frame);
      };

      window.requestAnimationFrame(frame);

      speedInput.addEventListener("input", () => {
        state.speed = Number(speedInput.value);
        speedOutput.textContent = `${state.speed.toFixed(1)}x`;
      });

      toggleButton.addEventListener("click", () => {
        state.playing = !state.playing;
        toggleButton.textContent = state.playing ? "Pause" : "Play";
      });

      window.addEventListener("resize", resize);
    });
  }

  function initHeroParticles() {
    const canvas = document.getElementById("graphHeroParticles");
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const nodes = [];
    const nodeCount = 120;
    let width = 0;
    let height = 0;

    const resetCanvas = () => {
      const ratio = Math.max(1, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const seedNodes = () => {
      nodes.length = 0;
      for (let i = 0; i < nodeCount; i += 1) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45
        });
      }
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);

      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;

        if (node.x <= 0 || node.x >= width) node.vx *= -1;
        if (node.y <= 0 || node.y >= height) node.vy *= -1;

        context.beginPath();
        context.arc(node.x, node.y, 1.5, 0, Math.PI * 2);
        context.fillStyle = "rgba(34, 211, 238, 0.8)";
        context.fill();
      });

      for (let i = 0; i < nodes.length; i += 1) {
        for (let j = i + 1; j < nodes.length; j += 1) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.hypot(dx, dy);

          if (distance > 125) continue;
          const alpha = (125 - distance) / 125;

          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.strokeStyle = `rgba(34, 211, 238, ${alpha * 0.28})`;
          context.lineWidth = 1;
          context.stroke();
        }
      }

      window.requestAnimationFrame(draw);
    };

    resetCanvas();
    seedNodes();
    draw();

    window.addEventListener("resize", () => {
      resetCanvas();
      seedNodes();
    });
  }

  initMiniVisualizers();
  initHeroParticles();
})();
