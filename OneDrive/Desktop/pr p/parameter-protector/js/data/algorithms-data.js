// Data - Algorithms comprehensive information
const ALGORITHMS_DATA = {
  graph: [
    {
      id: 'bfs',
      name: 'Breadth-First Search',
      category: 'Traversal',
      description: 'Traverses graph level by level using a queue data structure.',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V)',
      useCases: ['Shortest path in unweighted graph', 'Social network analysis', 'Web crawling'],
      pros: ['Simple to implement', 'Finds shortest path', 'Optimal for sparse graphs'],
      cons: ['High memory usage', 'Not suitable for very large graphs'],
      pseudocode: `
BFS(graph, start):
  queue ← Queue()
  queue.enqueue(start)
  visited ← Set()
  visited.add(start)
  
  while queue is not empty:
    node ← queue.dequeue()
    process(node)
    for neighbor in graph[node]:
      if neighbor not in visited:
        visited.add(neighbor)
        queue.enqueue(neighbor)
      `
    },
    {
      id: 'dfs',
      name: 'Depth-First Search',
      category: 'Traversal',
      description: 'Traverses graph by exploring as far as possible along branches using a stack.',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V)',
      useCases: ['Topological sorting', 'Cycle detection', 'Connected components'],
      pros: ['Low memory usage', 'Finds connected components', 'Efficient for dense graphs'],
      cons: ['May not find shortest path', 'Stack overflow risk on deep graphs'],
      pseudocode: `
DFS(graph, node, visited):
  visited.add(node)
  process(node)
  for neighbor in graph[node]:
    if neighbor not in visited:
      DFS(graph, neighbor, visited)
      `
    },
    {
      id: 'dijkstra',
      name: "Dijkstra's Algorithm",
      category: 'Shortest Path',
      description: 'Finds shortest path from source to all other vertices in weighted graph.',
      timeComplexity: 'O((V + E) log V)',
      spaceComplexity: 'O(V)',
      useCases: ['GPS navigation', 'Network routing', 'Game AI pathfinding'],
      pros: ['Optimal solution', 'Works with weighted graphs', 'Widely used'],
      cons: ['No negative weights', 'Slower than BFS for unweighted'],
      pseudocode: `
Dijkstra(graph, source):
  dist[source] ← 0
  for each vertex v:
    if v ≠ source: dist[v] ← ∞
  
  priority_queue ← {(0, source)}
  while priority_queue is not empty:
    u ← extract_min(priority_queue)
    for each neighbor v of u:
      if dist[u] + weight(u,v) < dist[v]:
        dist[v] ← dist[u] + weight(u,v)
        insert(priority_queue, (dist[v], v))
      `
    },
    {
      id: 'bellman-ford',
      name: 'Bellman-Ford Algorithm',
      category: 'Shortest Path',
      description: 'Finds shortest path with ability to handle negative edge weights.',
      timeComplexity: 'O(VE)',
      spaceComplexity: 'O(V)',
      useCases: ['Currency arbitrage', 'Network routing protocols', 'Distributed systems'],
      pros: ['Handles negative weights', 'Detects negative cycles', 'Simple implementation'],
      cons: ['Slower than Dijkstra', 'High complexity'],
      pseudocode: `
BellmanFord(graph, source):
  dist[source] ← 0
  for each vertex v ≠ source: dist[v] ← ∞
  
  for i = 1 to |V| - 1:
    for each edge (u,v) with weight w:
      if dist[u] + w < dist[v]:
        dist[v] ← dist[u] + w
      `
    },
    {
      id: 'floyd-warshall',
      name: 'Floyd-Warshall Algorithm',
      category: 'All-Pairs Shortest Path',
      description: 'Computes shortest paths between all pairs of vertices.',
      timeComplexity: 'O(V³)',
      spaceComplexity: 'O(V²)',
      useCases: ['Network analysis', 'Transitive closure', 'Game AI'],
      pros: ['All-pairs solution', 'Simple to understand', 'Finds negative cycles'],
      cons: ['O(V³) complexity', 'High space requirement'],
      pseudocode: `
FloydWarshall(graph):
  dist ← copy(graph)
  for k = 0 to |V| - 1:
    for i = 0 to |V| - 1:
      for j = 0 to |V| - 1:
        dist[i][j] ← min(dist[i][j], dist[i][k] + dist[k][j])
      `
    },
    {
      id: 'kruskal',
      name: "Kruskal's Algorithm",
      category: 'Minimum Spanning Tree',
      description: 'Finds minimum spanning tree by selecting edges greedily.',
      timeComplexity: 'O(E log E)',
      spaceComplexity: 'O(V)',
      useCases: ['Network design', 'Leaderboards', 'Image segmentation'],
      pros: ['Greedy approach', 'Simple implementation', 'Efficient for sparse graphs'],
      cons: ['Requires sorting', 'Union-find complexity'],
      pseudocode: `
Kruskal(graph):
  sort edges by weight
  mst ← []
  for each edge (u,v) in sorted order:
    if find(u) ≠ find(v):
      union(u, v)
      mst.add((u,v))
  return mst
      `
    },
    {
      id: 'prim',
      name: "Prim's Algorithm",
      category: 'Minimum Spanning Tree',
      description: 'Finds minimum spanning tree by growing tree from source vertex.',
      timeComplexity: 'O(E log V)',
      spaceComplexity: 'O(V)',
      useCases: ['Network design', 'Clustering', 'Circuit design'],
      pros: ['Easy to understand', 'Better for dense graphs', 'Deterministic'],
      cons: ['Priority queue overhead', 'Space requirements'],
      pseudocode: `
Prim(graph, start):
  mst ← []
  visited ← {start}
  edges ← get_edges(start)
  
  while edges not empty:
    smallest ← min_edge(edges)
    if smallest.dest not in visited:
      visited.add(smallest.dest)
      mst.add(smallest)
      edges ← update_edges(edges, smallest.dest)
  return mst
      `
    },
    {
      id: 'topological-sort',
      name: 'Topological Sort',
      category: 'Sorting',
      description: 'Orders vertices in a directed acyclic graph for dependency resolution.',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V)',
      useCases: ['Task scheduling', 'Compilation', 'Package management'],
      pros: ['Efficient', 'Detects cycles', 'Simple implementation'],
      cons: ['Only for DAGs', 'Multiple valid orderings'],
      pseudocode: `
TopologicalSort(graph):
  stack ← []
  visited ← Set()
  
  for each vertex v:
    if v not in visited:
      dfs(v, visited, stack)
  
  return reverse(stack)
  
dfs(v, visited, stack):
  visited.add(v)
  for each neighbor u:
    if u not in visited:
      dfs(u, visited, stack)
  stack.push(v)
      `
    }
  ],
  string: [
    {
      id: 'naive',
      name: 'Naive String Matching',
      category: 'Pattern Matching',
      description: 'Simple character-by-character comparison of pattern in text.',
      timeComplexity: 'O((n-m+1)m)',
      spaceComplexity: 'O(1)',
      useCases: ['Text search', 'Learning purpose', 'Small patterns'],
      pros: ['Easy to understand', 'No preprocessing', 'Works everywhere'],
      cons: ['Slow for large patterns', 'No optimization'],
      pseudocode: `
NaiveSearch(text, pattern):
  for i = 0 to len(text) - len(pattern):
    j = 0
    while j < len(pattern) and text[i+j] == pattern[j]:
      j += 1
    if j == len(pattern):
      matches.add(i)
  return matches
      `
    },
    {
      id: 'boyer-moore',
      name: 'Boyer-Moore Algorithm',
      category: 'Pattern Matching',
      description: 'Efficient pattern matching using bad character and good suffix heuristics.',
      timeComplexity: 'O(n/m) to O(n+m)',
      spaceComplexity: 'O(k)',
      useCases: ['Text editors', 'Search and replace', 'Large pattern matching'],
      pros: ['Very fast in practice', 'Efficient for long patterns', 'Industry standard'],
      cons: ['Complex implementation', 'Preprocessing overhead'],
      pseudocode: `
BoyerMooreSearch(text, pattern):
  build_bad_char_table(pattern)
  i = len(pattern) - 1
  j = len(pattern) - 1
  
  while i < len(text):
    if text[i] == pattern[j]:
      if j == 0:
        return i
      i -= 1
      j -= 1
    else:
      i += bad_char_shift(text[i], pattern)
      j = len(pattern) - 1
  return -1
      `
    },
    {
      id: 'rabin-karp',
      name: 'Rabin-Karp Algorithm',
      category: 'Pattern Matching',
      description: 'Uses rolling hash for efficient pattern matching.',
      timeComplexity: 'O(n + m)',
      spaceComplexity: 'O(1)',
      useCases: ['Multiple pattern matching', 'Plagiarism detection', 'DNA sequencing'],
      pros: ['Good for multiple patterns', 'Optimal average case', 'Parallelizable'],
      cons: ['Hash collisions', 'Preprocessing needed'],
      pseudocode: `
RabinKarpSearch(text, pattern):
  pattern_hash = hash(pattern)
  text_hash = hash(text[0...m-1])
  
  for i = 0 to len(text) - len(pattern):
    if pattern_hash == text_hash:
      if pattern == text[i...i+m-1]:
        matches.add(i)
    if i < len(text) - len(pattern):
      text_hash = roll_hash(text_hash, text[i], text[i+m])
  return matches
      `
    },
    {
      id: 'kmp',
      name: 'Knuth-Morris-Pratt Algorithm',
      category: 'Pattern Matching',
      description: 'Uses failure function to avoid redundant comparisons.',
      timeComplexity: 'O(n + m)',
      spaceComplexity: 'O(m)',
      useCases: ['DNA matching', 'String parsing', 'Protocol analysis'],
      pros: ['Linear time', 'Optimal worst case', 'Deterministic'],
      cons: ['Complex preprocessing', 'Not fastest in practice'],
      pseudocode: `
KMPSearch(text, pattern):
  failure = build_failure_function(pattern)
  j = 0
  
  for i = 0 to len(text) - 1:
    while j > 0 and text[i] != pattern[j]:
      j = failure[j-1]
    if text[i] == pattern[j]:
      j += 1
    if j == len(pattern):
      matches.add(i - j + 1)
      j = failure[j-1]
  return matches
      `
    },
    {
      id: 'aho-corasick',
      name: 'Aho-Corasick Algorithm',
      category: 'Multi-Pattern Matching',
      description: 'Efficient simultaneous search for multiple patterns.',
      timeComplexity: 'O(n + z)',
      spaceComplexity: 'O(mk)',
      useCases: ['Virus scanning', 'Keyword filtering', 'Search engines'],
      pros: ['Multiple patterns', 'Single pass', 'Optimal'],
      cons: ['Complex implementation', 'Memory intensive'],
      pseudocode: `
AhoCorasickSearch(text, patterns):
  build_trie(patterns)
  build_failure_links()
  
  node = root
  for each char in text:
    while node and !node.has(char):
      node = node.fail
    if node.has(char):
      node = node.children[char]
    else:
      node = root
    
    check_matches(node)
  return matches
      `
    },
    {
      id: 'z-algorithm',
      name: 'Z-Algorithm',
      category: 'Pattern Matching',
      description: 'Creates Z-array showing substring matches in linear time.',
      timeComplexity: 'O(n + m)',
      spaceComplexity: 'O(n + m)',
      useCases: ['Pattern matching', 'String comparison', 'Cyclic shifts'],
      pros: ['Linear time', 'Simple concept', 'Elegant implementation'],
      cons: ['Additional space', 'Requires full preprocessing'],
      pseudocode: `
ZAlgorithm(s):
  z = [0] * len(s)
  left, right = 0, 0
  
  for i = 1 to len(s) - 1:
    if i > right:
      left, right = i, i
      while right < len(s) and s[right] == s[right - left]:
        right += 1
      z[i] = right - left
      right -= 1
    else:
      k = i - left
      if z[k] < right - i + 1:
        z[i] = z[k]
      else:
        left = i
        while right < len(s) and s[right] == s[right - left]:
          right += 1
        z[i] = right - left
        right -= 1
  return z
      `
    }
  ]
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ALGORITHMS_DATA;
}
