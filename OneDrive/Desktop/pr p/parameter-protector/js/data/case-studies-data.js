window.PP_CASE_STUDIES = [
  {
    id: "ids",
    industryIcon: "IDS",
    industryTag: "Cybersecurity",
    title: "Intrusion Detection System (IDS)",
    problem:
      "Enterprise traffic includes millions of packets and log events where attack signatures can be fragmented across sessions. Brute-force scanning each payload against every signature introduces high latency and misses relationship context between suspicious hosts.",
    algorithmsWhy:
      "Aho-Corasick handles high-volume multi-signature payload matching in linear scan time, while BFS over a communication graph expands from flagged hosts to reveal lateral movement paths quickly.",
    implementation:
      "Build a signature automaton once per rule update, stream payload tokens through it, then push alerted source and destination nodes into a graph queue for neighborhood exploration up to a policy depth.",
    impact: "Up to 60% faster than brute-force signature scanning under large rule sets.",
    companies: "Cisco Secure, Palo Alto Networks, Suricata-based SOC deployments",
    preset: {
      mode: "hybrid",
      stringInput:
        "POST /login HTTP/1.1\\nUser-Agent: scanner-bot\\nBody: UNION SELECT password FROM users; cmd.exe /c whoami\\nGET /admin?file=../../etc/passwd",
      patterns: ["UNION SELECT", "cmd.exe", "../../etc/passwd"],
      graphNodes: ["Gateway", "WebServer", "DB", "App01", "App02", "AdminPC", "UnknownHost"],
      graphEdges: [
        ["Gateway", "WebServer"],
        ["WebServer", "DB"],
        ["WebServer", "App01"],
        ["App01", "App02"],
        ["App02", "AdminPC"],
        ["UnknownHost", "Gateway"]
      ],
      startNode: "UnknownHost",
      endNode: "DB"
    }
  },
  {
    id: "autocomplete",
    industryIcon: "AC",
    industryTag: "Search",
    title: "Google Search Autocomplete",
    problem:
      "Autocomplete systems must answer partial queries in milliseconds while filtering abusive, stale, or low-quality suggestions from massive query logs.",
    algorithmsWhy:
      "Trie structures index prefix paths for ultra-fast suggestion lookup; Aho-Corasick filters blocked patterns and policy terms in one pass before final ranking.",
    implementation:
      "Maintain a weighted trie of normalized query prefixes, run candidate strings through an automaton of blocked tokens, then rank surviving candidates by freshness, popularity, and locale signals.",
    impact: "Around 45% lower filtering latency versus repeated per-pattern scans.",
    companies: "Google, Microsoft Bing, DuckDuckGo",
    preset: {
      mode: "string",
      stringInput:
        "how to secure api keys\\nhow to secure cloud storage\\nhow to secure home network\\nhow to scale graphql service\\nhow to scan malware safely",
      patterns: ["malware", "ddos", "phishing"],
      queryPrefix: "how to sec"
    }
  },
  {
    id: "gps",
    industryIcon: "GPS",
    industryTag: "Mobility",
    title: "GPS / Google Maps Navigation",
    problem:
      "Road networks are weighted graphs with changing traffic, incidents, and road closures. Route planning must find fast paths and re-route quickly when edge weights change.",
    algorithmsWhy:
      "Dijkstra guarantees shortest paths with non-negative travel times, while A* accelerates search by using heuristic distance estimates toward the destination.",
    implementation:
      "Model intersections as vertices and road segments as weighted edges, use A* for interactive route requests, and fall back to Dijkstra for full-network recomputation or heuristic uncertainty.",
    impact: "Up to 35% faster route recomputation than uniform-cost baselines.",
    companies: "Google Maps, Waze, HERE Technologies",
    preset: {
      mode: "graph",
      graphNodes: ["Airport", "RingRoad", "Downtown", "TechPark", "RiverBridge", "University", "Stadium"],
      graphEdges: [
        ["Airport", "RingRoad", 8],
        ["RingRoad", "Downtown", 6],
        ["RingRoad", "TechPark", 5],
        ["Downtown", "RiverBridge", 4],
        ["TechPark", "RiverBridge", 3],
        ["RiverBridge", "University", 4],
        ["University", "Stadium", 5],
        ["Downtown", "Stadium", 11]
      ],
      startNode: "Airport",
      endNode: "Stadium"
    }
  },
  {
    id: "antivirus",
    industryIcon: "AV",
    industryTag: "Endpoint Security",
    title: "Antivirus Signature Matching",
    problem:
      "File streams and memory pages must be inspected rapidly without stalling user workloads, while still identifying known byte-pattern signatures and suspicious fragments.",
    algorithmsWhy:
      "KMP performs deterministic exact matching on known signatures efficiently, and Rabin-Karp rolling hashes quickly filter candidate windows before expensive byte-by-byte verification.",
    implementation:
      "Chunk binary streams into windows, compute rolling fingerprints for candidate detection, then confirm matches with KMP and annotate threat context in the scan report.",
    impact: "Up to 70% reduction in scan overhead compared to naive substring checks.",
    companies: "Microsoft Defender, Kaspersky, ClamAV ecosystem",
    preset: {
      mode: "string",
      stringInput:
        "MZ...ThisProgramCannotBeRunInDOSMode...powershell -enc AAAA...CreateRemoteThread...VirtualAllocEx...cmd.exe /c",
      patterns: ["CreateRemoteThread", "VirtualAllocEx", "cmd.exe /c"],
      hashWindow: 16
    }
  },
  {
    id: "social-bfs",
    industryIcon: "SN",
    industryTag: "Social Platforms",
    title: "Social Network Friend Suggestions",
    problem:
      "Recommendation pipelines need to identify relevant second-degree connections in very large social graphs while avoiding expensive all-pairs computations.",
    algorithmsWhy:
      "BFS naturally explores users by hop distance and is ideal for 'friends-of-friends' candidate generation where two-hop neighborhoods often drive suggestion quality.",
    implementation:
      "Run bounded BFS from a user node, collect depth-2 candidates, exclude already connected users, and rank the remaining set by mutual-neighbor counts and activity signals.",
    impact: "About 50% faster candidate generation for two-hop suggestions.",
    companies: "Meta, LinkedIn, X (Twitter)",
    preset: {
      mode: "graph",
      graphNodes: ["You", "Aarav", "Sana", "Neha", "Rehan", "Mira", "Dev", "Kian"],
      graphEdges: [
        ["You", "Aarav"],
        ["You", "Sana"],
        ["Aarav", "Neha"],
        ["Sana", "Neha"],
        ["Sana", "Rehan"],
        ["Neha", "Mira"],
        ["Rehan", "Dev"],
        ["Mira", "Kian"]
      ],
      startNode: "You",
      maxDepth: 2
    }
  },
  {
    id: "genome",
    industryIcon: "GEN",
    industryTag: "Bioinformatics",
    title: "Genome Sequencing",
    problem:
      "Large genomic sequences contain repeated motifs and noisy segments, and pattern detection pipelines must remain both accurate and computationally tractable at scale.",
    algorithmsWhy:
      "Z-Algorithm quickly computes prefix-match spans across sequence windows, while KMP provides stable exact motif search when validating target subsequences.",
    implementation:
      "Preprocess reads into normalized sequence blocks, run Z-array based overlap checks for candidate regions, then execute KMP on selected regions to confirm exact motif boundaries.",
    impact: "Roughly 58% faster motif search on long reads versus brute-force alignment scans.",
    companies: "Illumina, 23andMe, BGI Genomics",
    preset: {
      mode: "string",
      stringInput:
        "AGTCAGTCGATCGGATCAGTCAGTTTAGTCAGTCGATCGATCGTTAAGTCAGTC",
      patterns: ["AGTCAGTC", "GATCGA", "TTAAGT"],
      algorithmHint: "z-algorithm"
    }
  },
  {
    id: "compiler-lexer",
    industryIcon: "LEX",
    industryTag: "Developer Tools",
    title: "Compiler Lexical Analysis",
    problem:
      "Compilers and language servers tokenize source code continuously. Tokenization must be fast, deterministic, and resilient to partial edits in interactive IDE sessions.",
    algorithmsWhy:
      "Finite automata are the canonical model for lexical state transitions, while string-matching primitives quickly identify keywords, operators, and delimiter boundaries in streams.",
    implementation:
      "Compile token regex classes into DFA-like transition tables, scan character streams incrementally, and apply prioritized keyword matching for language-specific tokens.",
    impact: "Around 40% faster tokenization in incremental parsing workflows.",
    companies: "LLVM/Clang, GCC toolchain, JetBrains language tooling",
    preset: {
      mode: "string",
      stringInput:
        "int main() {\\n  string token = \\\"unsafe_input\\\";\\n  if(token == \\\"admin\\\") return 1;\\n  return 0;\\n}",
      patterns: ["int", "string", "if", "return", "=="],
      lexerStates: ["default", "identifier", "number", "string", "operator"]
    }
  },
  {
    id: "firewall",
    industryIcon: "FW",
    industryTag: "Network Infrastructure",
    title: "Network Packet Filtering (Firewall)",
    problem:
      "Modern firewalls process high-throughput packet streams where rule sets are large, dynamic, and context-dependent across source zones and route topology.",
    algorithmsWhy:
      "Aho-Corasick enables simultaneous payload rule matching, and graph traversal over network topology verifies route-zone policies and suspicious flow propagation.",
    implementation:
      "Run packet payloads through a compiled multi-pattern automaton, map matching packets to route graph nodes, then traverse allowed and denied paths to enforce policy decisions.",
    impact: "Up to 65% faster rule evaluation under multi-pattern packet inspection workloads.",
    companies: "Cloudflare, Fortinet, Check Point",
    preset: {
      mode: "hybrid",
      stringInput:
        "SRC=10.0.1.5 DST=10.1.4.20 PORT=443 PAYLOAD=GET /backup?token=admin\\nSRC=10.0.1.7 DST=10.2.9.12 PORT=22 PAYLOAD=ssh brute force attempt",
      patterns: ["token=admin", "brute force", "/backup"],
      graphNodes: ["Internet", "EdgeFW", "DMZ", "AppCluster", "DBNet", "AdminNet"],
      graphEdges: [
        ["Internet", "EdgeFW"],
        ["EdgeFW", "DMZ"],
        ["DMZ", "AppCluster"],
        ["AppCluster", "DBNet"],
        ["AdminNet", "AppCluster"]
      ],
      startNode: "Internet",
      endNode: "DBNet"
    }
  }
];
