window.PP_QUIZ_QUESTIONS = [
  {
    id: "G1",
    category: "Graph Algorithms",
    difficulty: "easy",
    prompt: "Which algorithm guarantees the shortest path in an unweighted graph?",
    options: ["BFS", "DFS", "Prim", "Kruskal"],
    answer: 0,
    explanation: "BFS explores level by level, so first discovery uses the minimum number of edges."
  },
  {
    id: "G2",
    category: "Graph Algorithms",
    difficulty: "easy",
    prompt: "What data structure is fundamental to BFS traversal?",
    options: ["Queue", "Stack", "Priority Queue", "Hash Map"],
    answer: 0,
    explanation: "BFS uses FIFO behavior to process vertices by distance layer."
  },
  {
    id: "G3",
    category: "Graph Algorithms",
    difficulty: "easy",
    prompt: "In recursive DFS, which structure is used implicitly?",
    options: ["Queue", "Recursion stack", "Disjoint set", "Binary heap"],
    answer: 1,
    explanation: "Each recursive call pushes a new frame, effectively using a stack.",
    code: "function dfs(u) {\n  visited[u] = true;\n  for (const v of adj[u]) {\n    if (!visited[v]) dfs(v);\n  }\n}"
  },
  {
    id: "G4",
    category: "Graph Algorithms",
    difficulty: "medium",
    prompt: "Dijkstra's algorithm is correct only when edge weights are:",
    options: ["All distinct", "Non-negative", "Integers", "Unit weight"],
    answer: 1,
    explanation: "Negative edges can reduce an already finalized distance and break the greedy invariant."
  },
  {
    id: "G5",
    category: "Graph Algorithms",
    difficulty: "medium",
    prompt: "How many full edge-relaxation passes are needed in Bellman-Ford (without early stop)?",
    options: ["V", "E", "V - 1", "log V"],
    answer: 2,
    explanation: "A shortest simple path can contain at most V - 1 edges."
  },
  {
    id: "G6",
    category: "Graph Algorithms",
    difficulty: "easy",
    prompt: "Prim's algorithm computes:",
    options: ["Single-source shortest path", "Minimum spanning tree", "Topological order", "Transitive closure"],
    answer: 1,
    explanation: "Prim grows a tree by repeatedly choosing the lightest edge crossing the current cut."
  },
  {
    id: "G7",
    category: "Graph Algorithms",
    difficulty: "medium",
    prompt: "Kruskal's algorithm typically uses which structure to avoid cycles?",
    options: ["Trie", "Fenwick tree", "Disjoint Set Union", "Segment tree"],
    answer: 2,
    explanation: "DSU (union-find) tracks connected components while edges are added."
  },
  {
    id: "G8",
    category: "Graph Algorithms",
    difficulty: "easy",
    prompt: "Topological sorting is defined for:",
    options: ["Any weighted graph", "Only undirected graphs", "DAGs", "Complete graphs"],
    answer: 2,
    explanation: "A topological order exists only when there are no directed cycles."
  },
  {
    id: "G9",
    category: "Graph Algorithms",
    difficulty: "medium",
    prompt: "With adjacency lists, BFS time complexity is:",
    options: ["O(V + E)", "O(V^2)", "O(E log V)", "O(log V)"],
    answer: 0,
    explanation: "Each vertex and each adjacency list edge entry is processed a constant number of times."
  },
  {
    id: "G10",
    category: "Graph Algorithms",
    difficulty: "medium",
    prompt: "Floyd-Warshall solves:",
    options: ["MST", "Single-source shortest path", "All-pairs shortest path", "Maximum flow"],
    answer: 2,
    explanation: "It computes shortest paths between every pair of vertices."
  },
  {
    id: "G11",
    category: "Graph Algorithms",
    difficulty: "easy",
    prompt: "Running BFS from one source in a disconnected graph visits:",
    options: ["All vertices", "Only the source", "Only the source's connected component", "Exactly half the graph"],
    answer: 2,
    explanation: "BFS cannot cross missing edges between disconnected components."
  },
  {
    id: "G12",
    category: "Graph Algorithms",
    difficulty: "hard",
    prompt: "In DFS cycle detection for an undirected graph, which condition implies a cycle?",
    options: [
      "Encountering a visited neighbor that is not the parent",
      "Encountering a node with degree 1",
      "Encountering any unvisited neighbor",
      "Encountering a self-loop only"
    ],
    answer: 0,
    explanation: "A back edge to a visited node other than parent indicates a cycle."
  },
  {
    id: "G13",
    category: "Graph Algorithms",
    difficulty: "hard",
    prompt: "For shortest paths in a DAG, the optimal strategy is:",
    options: [
      "Run Bellman-Ford for V passes",
      "Process vertices in topological order with relaxation",
      "Use only DFS preorder",
      "Use Union-Find"
    ],
    answer: 1,
    explanation: "Topological order guarantees each edge is relaxed after its predecessor distance is finalized."
  },
  {
    id: "G14",
    category: "Graph Algorithms",
    difficulty: "medium",
    prompt: "What additional idea allows A* to explore fewer nodes than Dijkstra in many cases?",
    options: ["Failure links", "Prefix function", "Heuristic estimate to goal", "Random restarts"],
    answer: 2,
    explanation: "A* prioritizes nodes by g(n) + h(n), guiding search toward target."
  },
  {
    id: "G15",
    category: "Graph Algorithms",
    difficulty: "easy",
    prompt: "A tree with V vertices has how many edges?",
    options: ["V", "V - 1", "2V", "V + 1"],
    answer: 1,
    explanation: "A connected acyclic graph with V nodes always has V - 1 edges."
  },
  {
    id: "G16",
    category: "Graph Algorithms",
    difficulty: "medium",
    prompt: "Which algorithm is safest when negative edge weights may exist?",
    options: ["Dijkstra", "Prim", "Bellman-Ford", "BFS"],
    answer: 2,
    explanation: "Bellman-Ford handles negative edges and can detect negative cycles."
  },
  {
    id: "S1",
    category: "String Matching",
    difficulty: "easy",
    prompt: "KMP preprocesses the pattern to compute:",
    options: ["Suffix automaton", "LPS/failure array", "Hash buckets", "Edit distance table"],
    answer: 1,
    explanation: "The LPS array stores border lengths used to skip redundant comparisons.",
    code: "pattern = 'ABABC'\nlps = [0, 0, 1, 2, 0]"
  },
  {
    id: "S2",
    category: "String Matching",
    difficulty: "medium",
    prompt: "Why does KMP avoid re-checking characters in the text?",
    options: [
      "It scans right-to-left only",
      "It uses randomization",
      "It reuses border information via failure links",
      "It sorts the text first"
    ],
    answer: 2,
    explanation: "On mismatch, KMP shifts pattern index using LPS instead of moving text index backward."
  },
  {
    id: "S3",
    category: "String Matching",
    difficulty: "easy",
    prompt: "Rabin-Karp is primarily based on:",
    options: ["Trie depth", "Rolling hash", "Breadth-first search", "Recursion tree pruning"],
    answer: 1,
    explanation: "It compares hash fingerprints of text windows and pattern."
  },
  {
    id: "S4",
    category: "String Matching",
    difficulty: "medium",
    prompt: "When Rabin-Karp hashes match, what should happen next?",
    options: ["Immediately report a match", "Verify characters directly", "Restart hash from scratch", "Ignore the window"],
    answer: 1,
    explanation: "Hash collisions are possible, so character-by-character verification is required."
  },
  {
    id: "S5",
    category: "String Matching",
    difficulty: "easy",
    prompt: "Which algorithm is designed for efficient multi-pattern matching?",
    options: ["KMP", "Aho-Corasick", "Naive matching", "Floyd-Warshall"],
    answer: 1,
    explanation: "Aho-Corasick builds a trie automaton with failure links for many patterns."
  },
  {
    id: "S6",
    category: "String Matching",
    difficulty: "medium",
    prompt: "In Aho-Corasick, failure links are used to:",
    options: [
      "Store answer rankings",
      "Jump to the next valid state after mismatch",
      "Compress the input text",
      "Sort patterns by length"
    ],
    answer: 1,
    explanation: "Failure links preserve matching progress similarly to KMP border fallback."
  },
  {
    id: "S7",
    category: "String Matching",
    difficulty: "easy",
    prompt: "Boyer-Moore compares pattern and text characters:",
    options: ["Left to right", "Right to left", "Middle outward", "Random order"],
    answer: 1,
    explanation: "Its skip heuristics are based on right-to-left comparison."
  },
  {
    id: "S8",
    category: "String Matching",
    difficulty: "medium",
    prompt: "The Z-value Z[i] represents:",
    options: [
      "Length of longest suffix of text",
      "Length of longest substring with unique chars",
      "Length of longest substring starting at i that matches the prefix",
      "Hash value of prefix ending at i"
    ],
    answer: 2,
    explanation: "Z algorithm computes prefix matches for every starting position."
  },
  {
    id: "S9",
    category: "String Matching",
    difficulty: "easy",
    prompt: "Worst-case time of naive exact matching for pattern length m in text length n is:",
    options: ["O(n)", "O(m)", "O((n - m + 1) * m)", "O(log n)"],
    answer: 2,
    explanation: "Naive matching may compare up to m characters at each shift."
  },
  {
    id: "S10",
    category: "String Matching",
    difficulty: "medium",
    prompt: "Total time complexity of KMP (preprocess + search) is:",
    options: ["O(n + m)", "O(nm)", "O(n log m)", "O(m^2)"],
    answer: 0,
    explanation: "LPS preprocessing is O(m), scanning is O(n), so total O(n + m)."
  },
  {
    id: "S11",
    category: "String Matching",
    difficulty: "hard",
    prompt: "For many patterns searched simultaneously in one pass, which is the best fit?",
    options: ["Naive repeated scans", "KMP per pattern", "Aho-Corasick automaton", "Boyer-Moore only"],
    answer: 2,
    explanation: "Aho-Corasick avoids separate passes by combining patterns in a single automaton."
  },
  {
    id: "S12",
    category: "String Matching",
    difficulty: "easy",
    prompt: "In KMP, 'proper prefix' means:",
    options: [
      "Prefix equal to entire string",
      "Prefix that starts at index 1",
      "Prefix shorter than the whole string",
      "Any substring in the middle"
    ],
    answer: 2,
    explanation: "A proper prefix cannot be the full string itself."
  },
  {
    id: "S13",
    category: "String Matching",
    difficulty: "medium",
    prompt: "If KMP does not find the pattern, what remains true about runtime?",
    options: ["Becomes O(nm)", "Still O(n + m)", "Depends on alphabet only", "Always O(m^2)"],
    answer: 1,
    explanation: "KMP's pointer movement bounds do not depend on finding a match."
  },
  {
    id: "S14",
    category: "String Matching",
    difficulty: "medium",
    prompt: "Aho-Corasick starts by building:",
    options: ["Suffix tree", "Trie of patterns", "Binary search tree", "Adjacency matrix"],
    answer: 1,
    explanation: "Patterns are inserted into a trie, then failure/output links are added."
  },
  {
    id: "S15",
    category: "String Matching",
    difficulty: "hard",
    prompt: "Boyer-Moore bad-character rule primarily helps by:",
    options: [
      "Resetting all matches",
      "Shifting pattern to align mismatched text char with last occurrence in pattern",
      "Computing rolling hash",
      "Building an MST"
    ],
    answer: 1,
    explanation: "It can skip many alignments when mismatch character appears late or not at all."
  },
  {
    id: "S16",
    category: "String Matching",
    difficulty: "hard",
    prompt: "A finite automata string matcher is efficient because each input symbol:",
    options: [
      "Triggers random backtracking",
      "Performs one deterministic state transition",
      "Requires sorting the entire text",
      "Needs recursion on all suffixes"
    ],
    answer: 1,
    explanation: "Deterministic transition tables allow one-pass processing."
  },
  {
    id: "C1",
    category: "Complexity",
    difficulty: "easy",
    prompt: "BFS complexity on adjacency list representation is:",
    options: ["O(V + E)", "O(V^2 log V)", "O(E^2)", "O(log V)"],
    answer: 0,
    explanation: "Each vertex and edge is processed a bounded number of times."
  },
  {
    id: "C2",
    category: "Complexity",
    difficulty: "medium",
    prompt: "Dijkstra with a binary heap has time complexity:",
    options: ["O(VE)", "O((V + E) log V)", "O(V^2E)", "O(E)"],
    answer: 1,
    explanation: "Heap operations for relax/extract-min dominate with log V factor.",
    code: "while (!pq.empty()) {\n  [d, u] = pq.pop();\n  for (edge of adj[u]) relax(edge);\n}"
  },
  {
    id: "C3",
    category: "Complexity",
    difficulty: "easy",
    prompt: "Bellman-Ford worst-case time complexity is:",
    options: ["O(V + E)", "O(VE)", "O(E log V)", "O(V^3 log V)"],
    answer: 1,
    explanation: "It performs up to V - 1 passes over all E edges."
  },
  {
    id: "C4",
    category: "Complexity",
    difficulty: "medium",
    prompt: "Kruskal's complexity is dominated by:",
    options: ["Cycle DFS on each edge", "Sorting edges", "Building adjacency matrix", "Recursion depth"],
    answer: 1,
    explanation: "Sorting E edges is O(E log E), typically the dominant term."
  },
  {
    id: "C5",
    category: "Complexity",
    difficulty: "hard",
    prompt: "Aho-Corasick search complexity is often expressed as:",
    options: ["O(n + z)", "O(nm)", "O(m^2)", "O(E log V)"],
    answer: 0,
    explanation: "n is text length and z is number of matches reported."
  },
  {
    id: "C6",
    category: "Complexity",
    difficulty: "easy",
    prompt: "Adjacency matrix space complexity for V vertices is:",
    options: ["O(V)", "O(V + E)", "O(V^2)", "O(E log V)"],
    answer: 2,
    explanation: "It stores a V by V table regardless of edge count."
  },
  {
    id: "C7",
    category: "Complexity",
    difficulty: "medium",
    prompt: "For sparse graphs, which representation is generally more space efficient?",
    options: ["Adjacency matrix", "Adjacency list", "Incidence matrix only", "Prefix table"],
    answer: 1,
    explanation: "Adjacency lists scale with O(V + E), better when E << V^2."
  },
  {
    id: "C8",
    category: "Complexity",
    difficulty: "medium",
    prompt: "Worst-case complexity of Rabin-Karp with many hash collisions is:",
    options: ["O(n + m)", "O(log n)", "O(nm)", "O(V + E)"],
    answer: 2,
    explanation: "Frequent collisions can force repeated direct comparisons."
  },
  {
    id: "C9",
    category: "Complexity",
    difficulty: "medium",
    prompt: "Floyd-Warshall space complexity is:",
    options: ["O(V)", "O(V + E)", "O(V^2)", "O(E^2)"],
    answer: 2,
    explanation: "It stores a distance matrix for all vertex pairs."
  },
  {
    id: "C10",
    category: "Complexity",
    difficulty: "easy",
    prompt: "Topological sort using Kahn's algorithm runs in:",
    options: ["O(V + E)", "O(V^2)", "O(E log E)", "O(log V)"],
    answer: 0,
    explanation: "Each vertex is queued once and each edge is processed once."
  },
  {
    id: "C11",
    category: "Complexity",
    difficulty: "easy",
    prompt: "KMP preprocessing complexity for pattern length m is:",
    options: ["O(1)", "O(m)", "O(m log m)", "O(m^2)"],
    answer: 1,
    explanation: "LPS construction is linear in pattern length."
  },
  {
    id: "C12",
    category: "Complexity",
    difficulty: "hard",
    prompt: "BFS with adjacency matrix representation takes:",
    options: ["O(V + E)", "O(V^2)", "O(E log V)", "O(log V)"],
    answer: 1,
    explanation: "Scanning all possible neighbors for each vertex yields O(V^2)."
  },
  {
    id: "A1",
    category: "Applications",
    difficulty: "easy",
    prompt: "An IDS scanning thousands of signatures per packet should prefer:",
    options: ["Repeated KMP per signature only", "Aho-Corasick", "Bubble sort", "Prim's algorithm"],
    answer: 1,
    explanation: "Aho-Corasick matches many signatures in one pass through payload."
  },
  {
    id: "A2",
    category: "Applications",
    difficulty: "easy",
    prompt: "Friend-of-friend recommendation pipelines commonly use:",
    options: ["BFS with depth limit", "Bellman-Ford only", "Suffix arrays", "Convex hull"],
    answer: 0,
    explanation: "BFS naturally explores users by hop distance for depth-2 suggestions."
  },
  {
    id: "A3",
    category: "Applications",
    difficulty: "medium",
    prompt: "City navigation with non-negative travel times is typically solved by:",
    options: ["Dijkstra/A*", "KMP", "Topological sort", "Aho-Corasick"],
    answer: 0,
    explanation: "Shortest path on weighted road graphs fits Dijkstra and A*."
  },
  {
    id: "A4",
    category: "Applications",
    difficulty: "medium",
    prompt: "In antivirus scanning, rolling hash candidates are best confirmed using:",
    options: ["KMP or direct byte compare", "Prim", "DFS recursion only", "Heap sort"],
    answer: 0,
    explanation: "Hash is a filter; exact matching confirms true signatures."
  },
  {
    id: "A5",
    category: "Applications",
    difficulty: "medium",
    prompt: "Genome motif search over long reads often combines:",
    options: ["BFS + DFS", "Z-Algorithm + KMP", "Kruskal + Prim", "Bellman-Ford + A*"],
    answer: 1,
    explanation: "Z and KMP are strong exact-pattern tools for sequence analysis."
  },
  {
    id: "A6",
    category: "Applications",
    difficulty: "easy",
    prompt: "Compiler lexical analysis is built around which theory model?",
    options: ["Finite automata", "MST cut property", "Shortest path relaxation", "Planarity testing"],
    answer: 0,
    explanation: "Lexers are state machines that map character streams to tokens.",
    code: "STATE_START --[letter]--> STATE_IDENT\nSTATE_START --[digit]--> STATE_NUMBER\nSTATE_IDENT --[letter|digit]--> STATE_IDENT"
  },
  {
    id: "A7",
    category: "Applications",
    difficulty: "hard",
    prompt: "A firewall that inspects payload and route context should combine:",
    options: [
      "Aho-Corasick + graph traversal",
      "Kruskal + topological sort",
      "Only Rabin-Karp",
      "Only binary search"
    ],
    answer: 0,
    explanation: "String matching flags signatures; graph logic checks zone/path policy context."
  },
  {
    id: "A8",
    category: "Applications",
    difficulty: "easy",
    prompt: "Autocomplete engines typically use which core structure for prefixes?",
    options: ["Trie", "Stack", "Disjoint set", "Adjacency matrix"],
    answer: 0,
    explanation: "Trie nodes map prefix progression efficiently."
  },
  {
    id: "A9",
    category: "Applications",
    difficulty: "hard",
    prompt: "If a road model includes possible negative adjustment edges, safest shortest-path choice is:",
    options: ["Dijkstra", "BFS", "Bellman-Ford", "Prim"],
    answer: 2,
    explanation: "Bellman-Ford supports negative edges while Dijkstra does not."
  },
  {
    id: "A10",
    category: "Applications",
    difficulty: "medium",
    prompt: "Document similarity systems often use Rabin-Karp style fingerprints because they:",
    options: [
      "Compute MSTs quickly",
      "Enable fast rolling-window hashing",
      "Require no collision handling",
      "Only work for sorted text"
    ],
    answer: 1,
    explanation: "Rolling hashes provide scalable substring fingerprint comparisons."
  },
  {
    id: "A11",
    category: "Applications",
    difficulty: "medium",
    prompt: "To estimate how far malware spread from one machine in a network, start with:",
    options: ["BFS from infected host", "KMP over logs only", "Trie insertion", "Kruskal on all links"],
    answer: 0,
    explanation: "BFS layer depth gives immediate hop-based spread boundaries."
  },
  {
    id: "A12",
    category: "Applications",
    difficulty: "easy",
    prompt: "Real-time chat moderation with thousands of banned terms should use:",
    options: ["Aho-Corasick", "Single-pattern KMP repeatedly", "Only Boyer-Moore", "Only DFS"],
    answer: 0,
    explanation: "Aho-Corasick is purpose-built for high-volume multi-pattern scanning."
  },
  {
    id: "G17",
    category: "Graph Algorithms",
    difficulty: "hard",
    prompt: "Given this graph, what is the BFS order from A if neighbors are visited alphabetically?",
    options: ["A, B, D, C, E", "A, B, C, D, E", "A, C, B, E, D", "A, D, B, C, E"],
    answer: 1,
    explanation: "B and C are discovered first from A, then D from B, then E from C.",
    diagram: "A: B,C\nB: A,D\nC: A,E\nD: B\nE: C"
  },
  {
    id: "S17",
    category: "String Matching",
    difficulty: "hard",
    prompt: "For pattern 'AAAA', what is the correct LPS array?",
    options: ["[0,1,1,2]", "[0,1,2,3]", "[0,0,1,2]", "[0,0,0,0]"],
    answer: 1,
    explanation: "Each prefix continues the same repeated border, increasing by one."
  },
  {
    id: "C13",
    category: "Complexity",
    difficulty: "hard",
    prompt: "If E is Theta(V^2), then O((V + E) log V) simplifies to:",
    options: ["O(V log V)", "O(V^2 log V)", "O(V^3)", "O(log V)"],
    answer: 1,
    explanation: "E dominates V, so expression becomes O(V^2 log V)."
  },
  {
    id: "A13",
    category: "Applications",
    difficulty: "hard",
    prompt: "In SOC pipelines, why combine payload matching with graph traversal?",
    options: [
      "To reduce memory to O(1)",
      "To connect signature hits to lateral movement paths",
      "To avoid all false positives",
      "To replace all rule updates"
    ],
    answer: 1,
    explanation: "Graph context helps interpret whether alerts form a coordinated attack path."
  }
];
