(() => {
  const algorithmData = [
    {
      id: "kmp",
      shortName: "KMP",
      badge: "STRING | EXACT MATCH",
      title: "KNUTH-MORRIS-PRATT",
      subtitle: "Knuth-Morris-Pratt - Discovered by: Knuth, Morris, Pratt (1977)",
      complexity: {
        time: "O(n + m)",
        space: "O(m)",
        optimal: "Yes"
      },
      concept: [
        "KMP preprocesses the pattern into a failure (LPS) table so matching never rechecks text characters unnecessarily.",
        "On mismatch, KMP jumps within the pattern using prior prefix information instead of restarting from the next text index."
      ],
      application:
        "In Parameter Protector, KMP supports deterministic pattern detection in long streams where stable worst-case behavior matters.",
      properties: [
        "Prefix-suffix reuse via LPS array",
        "Linear-time scan for exact matching",
        "No backtracking on text index",
        "Reliable for repeated pattern prefixes"
      ],
      useWhen: "Use for single-pattern exact matching on large text with strict predictable performance needs.",
      avoidWhen: "Avoid when many patterns must be searched simultaneously; Aho-Corasick is better there.",
      comparison: "Compared with Naive matching, KMP removes redundant comparisons by reusing prefix knowledge.",
      pseudocode: [
        "PROCEDURE KMP(text, pattern):",
        "  lps <- BUILD_LPS(pattern)",
        "  i <- 0, j <- 0",
        "  WHILE i < |text|:",
        "    IF text[i] = pattern[j]: i++, j++",
        "    IF j = |pattern|: REPORT match at i-j; j <- lps[j-1]",
        "    ELSE IF i < |text| AND text[i] != pattern[j]:",
        "      IF j != 0: j <- lps[j-1]",
        "      ELSE: i++"
      ].join("\n"),
      implementation: [
        "function kmpSearch(text, pattern) {",
        "  const lps = buildLps(pattern);",
        "  const hits = [];",
        "  let i = 0;",
        "  let j = 0;",
        "",
        "  while (i < text.length) {",
        "    if (text[i] === pattern[j]) { i += 1; j += 1; }",
        "    if (j === pattern.length) { hits.push(i - j); j = lps[j - 1]; }",
        "    else if (i < text.length && text[i] !== pattern[j]) {",
        "      if (j !== 0) j = lps[j - 1];",
        "      else i += 1;",
        "    }",
        "  }",
        "",
        "  return hits;",
        "}"
      ].join("\n"),
      trace: [
        { step: "0", state: "i=0,j=0", visited: "LPS ready", action: "Start comparing from left" },
        { step: "1", state: "i=4,j=4", visited: "prefix matched", action: "Advance both pointers" },
        { step: "2", state: "i=5,j=2", visited: "mismatch fallback", action: "Jump j using LPS" },
        { step: "3", state: "i=13,j=9", visited: "full match", action: "Record match index" },
        { step: "4", state: "i=14,j=4", visited: "continued", action: "Resume using fallback" }
      ],
      preview: {
        text: "ABABDABACDABABCABAB",
        pattern: "ABABCABAB",
        shifts: [0, 1, 2, 3, 4, 5, 6, 7, 8]
      },
      comparisonRow: {
        type: "Prefix-function",
        time: "O(n + m)",
        space: "O(m)",
        multi: "No",
        hash: "No",
        best: "Long single-pattern exact matching"
      }
    },
    {
      id: "rabin-karp",
      shortName: "Rabin-Karp",
      badge: "STRING | HASH",
      title: "RABIN-KARP",
      subtitle: "Rabin-Karp - Discovered by: Michael O. Rabin and Richard M. Karp (1987)",
      complexity: {
        time: "O(n + m) average, O(nm) worst",
        space: "O(1)",
        optimal: "Average"
      },
      concept: [
        "Rabin-Karp computes a rolling hash for each text window of size m and compares it with the pattern hash.",
        "Hash equality is a fast filter; exact character comparison is used only when hashes match to resolve collisions."
      ],
      application:
        "In Parameter Protector, Rabin-Karp supports approximate and probabilistic prefiltering pipelines before exact verification.",
      properties: [
        "Rolling hash updates in O(1) per shift",
        "Good practical performance with robust modulus",
        "Naturally extensible to multi-pattern hashing",
        "Collision-safe with verification step"
      ],
      useWhen: "Use when quick window fingerprinting is needed or when approximate matching heuristics are acceptable.",
      avoidWhen: "Avoid when hash collisions are expensive or deterministic worst-case behavior is mandatory.",
      comparison: "Compared with KMP, Rabin-Karp can be faster in practice on random text but has collision-driven worst cases.",
      pseudocode: [
        "PROCEDURE RABIN_KARP(text, pattern, base, mod):",
        "  pHash <- HASH(pattern)",
        "  wHash <- HASH(text[0..m-1])",
        "  FOR i from 0 to n-m:",
        "    IF pHash = wHash: VERIFY substring",
        "    IF i < n-m: ROLL window hash to i+1",
        "  RETURN matches"
      ].join("\n"),
      implementation: [
        "function rabinKarp(text, pattern, base = 256, mod = 101) {",
        "  const hits = [];",
        "  const m = pattern.length;",
        "  if (m === 0 || m > text.length) return hits;",
        "",
        "  let pHash = 0, wHash = 0, power = 1;",
        "  for (let i = 0; i < m - 1; i += 1) power = (power * base) % mod;",
        "  for (let i = 0; i < m; i += 1) {",
        "    pHash = (pHash * base + pattern.charCodeAt(i)) % mod;",
        "    wHash = (wHash * base + text.charCodeAt(i)) % mod;",
        "  }",
        "  for (let i = 0; i <= text.length - m; i += 1) {",
        "    if (pHash === wHash && text.slice(i, i + m) === pattern) hits.push(i);",
        "    if (i < text.length - m) {",
        "      wHash = (base * (wHash - text.charCodeAt(i) * power) + text.charCodeAt(i + m)) % mod;",
        "      if (wHash < 0) wHash += mod;",
        "    }",
        "  }",
        "  return hits;",
        "}"
      ].join("\n"),
      trace: [
        { step: "0", state: "i=0", visited: "hash init", action: "Compute pattern and first window hash" },
        { step: "1", state: "i=1", visited: "rolling", action: "Slide window and update hash" },
        { step: "2", state: "i=2", visited: "hash match", action: "Verify substring to avoid collision" },
        { step: "3", state: "i=3", visited: "collision", action: "Hash same, chars differ, reject" },
        { step: "4", state: "i=4", visited: "match", action: "Confirmed exact match" }
      ],
      preview: {
        text: "AABAACAADAABAABA",
        pattern: "AABA",
        shifts: [0, 1, 2, 3, 4, 5, 6, 7]
      },
      comparisonRow: {
        type: "Rolling hash",
        time: "O(n + m) avg",
        space: "O(1)",
        multi: "Limited",
        hash: "Yes",
        best: "Hash-window prefiltering"
      }
    },
    {
      id: "aho-corasick",
      shortName: "Aho-Corasick",
      badge: "STRING | AUTOMATON",
      title: "AHO-CORASICK",
      subtitle: "Aho-Corasick - Discovered by: Alfred Aho and Margaret Corasick (1975)",
      complexity: {
        time: "O(n + m + z)",
        space: "O(sum pattern lengths)",
        optimal: "Yes for multi-pattern"
      },
      concept: [
        "Aho-Corasick builds a trie of patterns with failure links, creating a finite automaton for multi-pattern matching.",
        "Each text character triggers goto transitions, fallback through failure links, and output emission for matched patterns."
      ],
      application:
        "In Parameter Protector, Aho-Corasick powers simultaneous detection of many signatures in one stream pass.",
      properties: [
        "Single-pass multi-pattern search",
        "Failure links avoid full restart on mismatch",
        "Outputs all matches including overlaps",
        "Scales with combined pattern length"
      ],
      useWhen: "Use when multiple patterns must be detected simultaneously in high-volume text.",
      avoidWhen: "Avoid for trivial one-pattern short-text cases where preprocessing overhead is unnecessary.",
      comparison: "Compared with KMP, Aho-Corasick generalizes prefix-function ideas to many patterns at once.",
      pseudocode: [
        "PROCEDURE AHO_CORASICK(patterns, text):",
        "  trie <- BUILD_TRIE(patterns)",
        "  BUILD_FAILURE_LINKS(trie)",
        "  state <- root",
        "  FOR each character c in text:",
        "    FOLLOW goto/failure until transition exists",
        "    state <- goto(state, c)",
        "    OUTPUT all patterns in state.output"
      ].join("\n"),
      implementation: [
        "function ahoSearch(patterns, text) {",
        "  const machine = buildAhoMachine(patterns);",
        "  const matches = [];",
        "  let state = machine.root;",
        "",
        "  for (let i = 0; i < text.length; i += 1) {",
        "    const ch = text[i];",
        "    while (state && !state.next[ch]) state = state.fail;",
        "    state = state ? state.next[ch] || machine.root : machine.root;",
        "    for (const token of state.output) {",
        "      matches.push({ pattern: token, index: i - token.length + 1 });",
        "    }",
        "  }",
        "",
        "  return matches;",
        "}"
      ].join("\n"),
      trace: [
        { step: "0", state: "state=root", visited: "trie built", action: "Initialize automaton" },
        { step: "1", state: "goto", visited: "char consumed", action: "Transition via goto edge" },
        { step: "2", state: "failure", visited: "fallback", action: "Follow failure link on mismatch" },
        { step: "3", state: "output", visited: "pattern found", action: "Emit all output tokens" },
        { step: "4", state: "advance", visited: "next char", action: "Continue streaming scan" }
      ],
      preview: {
        text: "ushers",
        pattern: "he,she,hers",
        shifts: [0, 1, 2, 3, 4]
      },
      comparisonRow: {
        type: "Trie automaton",
        time: "O(n + m + z)",
        space: "O(sum patterns)",
        multi: "Yes",
        hash: "No",
        best: "Many patterns in one pass"
      }
    },
    {
      id: "boyer-moore",
      shortName: "Boyer-Moore",
      badge: "STRING | SKIP HEURISTIC",
      title: "BOYER-MOORE",
      subtitle: "Boyer-Moore - Discovered by: Robert Boyer and J Strother Moore (1977)",
      complexity: {
        time: "Sub-linear avg, O(nm) worst",
        space: "O(alphabet + m)",
        optimal: "Average"
      },
      concept: [
        "Boyer-Moore compares pattern characters from right to left and uses mismatch heuristics to jump farther than one position.",
        "Bad-character and good-suffix tables combine to produce large skips on average, especially in large alphabets."
      ],
      application:
        "In Parameter Protector, Boyer-Moore helps accelerate scans on verbose logs and token-heavy payloads with wide symbol sets.",
      properties: [
        "Right-to-left comparison order",
        "Bad-character and good-suffix shift heuristics",
        "Often sub-linear in practice",
        "Strong with long patterns and rich alphabets"
      ],
      useWhen: "Use for long patterns and large alphabets where skip heuristics can jump aggressively.",
      avoidWhen: "Avoid for very short patterns or tiny alphabets where jump gains are limited.",
      comparison: "Compared with KMP, Boyer-Moore usually wins average runtime but lacks KMP's strict linear worst-case bound.",
      pseudocode: [
        "PROCEDURE BOYER_MOORE(text, pattern):",
        "  bad <- BUILD_BAD_CHARACTER_TABLE(pattern)",
        "  good <- BUILD_GOOD_SUFFIX_TABLE(pattern)",
        "  s <- 0",
        "  WHILE s <= n-m:",
        "    j <- m-1",
        "    WHILE j >= 0 AND pattern[j] = text[s+j]: j--",
        "    IF j < 0: REPORT match at s; shift by good[0]",
        "    ELSE: shift by max(good[j+1], j - bad[text[s+j]])"
      ].join("\n"),
      implementation: [
        "function boyerMoore(text, pattern) {",
        "  const bad = buildBadTable(pattern);",
        "  const shifts = buildGoodSuffix(pattern);",
        "  const hits = [];",
        "  let s = 0;",
        "",
        "  while (s <= text.length - pattern.length) {",
        "    let j = pattern.length - 1;",
        "    while (j >= 0 && pattern[j] === text[s + j]) j -= 1;",
        "    if (j < 0) { hits.push(s); s += shifts[0] || 1; continue; }",
        "    const badShift = Math.max(1, j - (bad[text[s + j]] ?? -1));",
        "    const goodShift = shifts[j + 1] || 1;",
        "    s += Math.max(badShift, goodShift);",
        "  }",
        "",
        "  return hits;",
        "}"
      ].join("\n"),
      trace: [
        { step: "0", state: "shift=0", visited: "tables ready", action: "Start rightmost comparison" },
        { step: "1", state: "mismatch at j", visited: "bad char", action: "Compute bad-character shift" },
        { step: "2", state: "good suffix", visited: "suffix hit", action: "Compute good-suffix shift" },
        { step: "3", state: "jump", visited: "shift applied", action: "Move pattern by max shift" },
        { step: "4", state: "match", visited: "index found", action: "Record full match" }
      ],
      preview: {
        text: "HERE IS A SIMPLE EXAMPLE",
        pattern: "EXAMPLE",
        shifts: [0, 3, 6, 9, 13]
      },
      comparisonRow: {
        type: "Heuristic skip",
        time: "Sub-linear avg",
        space: "O(alpha + m)",
        multi: "No",
        hash: "No",
        best: "Large alphabets, long patterns"
      }
    },
    {
      id: "z-algorithm",
      shortName: "Z-Algorithm",
      badge: "STRING | PREFIX WINDOW",
      title: "Z-ALGORITHM",
      subtitle: "Z-Algorithm - Popularized in linear-time string processing literature",
      complexity: {
        time: "O(n)",
        space: "O(n)",
        optimal: "Yes"
      },
      concept: [
        "The Z-array stores the length of the longest substring starting at i that matches the global prefix.",
        "A dynamic [L, R] window reuses previous matches to avoid redundant comparisons and maintain linear complexity."
      ],
      application:
        "In Parameter Protector, Z-based matching is used for prefix-driven anomaly checks and pattern joins with low constant overhead.",
      properties: [
        "Linear-time prefix reuse",
        "Simple array-based implementation",
        "Supports pattern matching via pattern#text transform",
        "Great for border and repetition analysis"
      ],
      useWhen: "Use for single-pattern matching with prefix-heavy structure or when Z-array diagnostics are useful.",
      avoidWhen: "Avoid when many independent patterns are needed; automaton methods are better there.",
      comparison: "Compared with KMP, Z-Algorithm has similar asymptotic complexity but different table semantics and debugging perspective.",
      pseudocode: [
        "PROCEDURE Z_ARRAY(s):",
        "  z[0] <- 0; L <- 0; R <- 0",
        "  FOR i from 1 to n-1:",
        "    IF i <= R: z[i] <- min(R-i+1, z[i-L])",
        "    WHILE i+z[i] < n AND s[z[i]] = s[i+z[i]]: z[i]++",
        "    IF i+z[i]-1 > R: L <- i; R <- i+z[i]-1",
        "  RETURN z"
      ].join("\n"),
      implementation: [
        "function buildZArray(s) {",
        "  const z = new Array(s.length).fill(0);",
        "  let left = 0;",
        "  let right = 0;",
        "",
        "  for (let i = 1; i < s.length; i += 1) {",
        "    if (i <= right) z[i] = Math.min(right - i + 1, z[i - left]);",
        "    while (i + z[i] < s.length && s[z[i]] === s[i + z[i]]) z[i] += 1;",
        "    if (i + z[i] - 1 > right) { left = i; right = i + z[i] - 1; }",
        "  }",
        "",
        "  return z;",
        "}"
      ].join("\n"),
      trace: [
        { step: "0", state: "i=1", visited: "L=0,R=0", action: "Initialize Z-box" },
        { step: "1", state: "i=2", visited: "inside box", action: "Reuse prior Z value" },
        { step: "2", state: "i=5", visited: "expand", action: "Extend exact prefix match" },
        { step: "3", state: "i=8", visited: "new box", action: "Update [L,R] boundaries" },
        { step: "4", state: "done", visited: "Z complete", action: "Array ready for matching" }
      ],
      preview: {
        text: "AABAACAADAABAABA",
        pattern: "AABA",
        shifts: [0, 1, 2, 3, 4, 5, 6]
      },
      comparisonRow: {
        type: "Prefix window",
        time: "O(n)",
        space: "O(n)",
        multi: "No",
        hash: "No",
        best: "Prefix-centric single pattern search"
      }
    },
    {
      id: "naive",
      shortName: "Naive",
      badge: "STRING | BASELINE",
      title: "NAIVE STRING MATCHING",
      subtitle: "Naive Matching - Baseline comparison method",
      complexity: {
        time: "O(nm)",
        space: "O(1)",
        optimal: "No"
      },
      concept: [
        "Naive matching checks every alignment of the pattern against the text and compares characters directly.",
        "It is simple and useful as a baseline, but repeated mismatches can make runtime grow quickly."
      ],
      application:
        "Parameter Protector keeps Naive matching as a baseline comparator to quantify gains from optimized algorithms.",
      properties: [
        "No preprocessing overhead",
        "Simple direct implementation",
        "Worst-case quadratic behavior in practice",
        "Useful for teaching and validation baselines"
      ],
      useWhen: "Use for very short inputs, quick prototypes, or baseline correctness checks.",
      avoidWhen: "Avoid on large text-pattern workloads where repeated mismatches dominate runtime.",
      comparison: "Compared with KMP and Z, Naive matching performs far more redundant comparisons on repetitive data.",
      pseudocode: [
        "PROCEDURE NAIVE(text, pattern):",
        "  FOR i from 0 to n-m:",
        "    j <- 0",
        "    WHILE j < m AND text[i+j] = pattern[j]: j++",
        "    IF j = m: REPORT match at i",
        "  RETURN matches"
      ].join("\n"),
      implementation: [
        "function naiveSearch(text, pattern) {",
        "  const hits = [];",
        "  for (let i = 0; i <= text.length - pattern.length; i += 1) {",
        "    let ok = true;",
        "    for (let j = 0; j < pattern.length; j += 1) {",
        "      if (text[i + j] !== pattern[j]) { ok = false; break; }",
        "    }",
        "    if (ok) hits.push(i);",
        "  }",
        "  return hits;",
        "}"
      ].join("\n"),
      trace: [
        { step: "0", state: "i=0", visited: "start", action: "Compare pattern at first window" },
        { step: "1", state: "i=1", visited: "mismatch", action: "Shift by one and retry" },
        { step: "2", state: "i=2", visited: "partial", action: "Compare until mismatch" },
        { step: "3", state: "i=3", visited: "match", action: "Record full match" },
        { step: "4", state: "end", visited: "all windows", action: "Baseline cost reported" }
      ],
      preview: {
        text: "ABABDABACDABABCABAB",
        pattern: "ABABCABAB",
        shifts: [0, 1, 2, 3, 4, 5, 6, 7]
      },
      comparisonRow: {
        type: "Baseline",
        time: "O(nm)",
        space: "O(1)",
        multi: "No",
        hash: "No",
        best: "Short text and baseline checks"
      }
    }
  ];

  const root = document.getElementById("stringDeepDiveRoot");
  const compareBody = document.getElementById("stringCompareTableBody");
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
        /\b(PROCEDURE|FOR|WHILE|IF|THEN|RETURN|REPORT|BUILD|FOLLOW|OUTPUT)\b/g,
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
  function buildSpecialBlock(algorithm) {
    if (algorithm.id === "kmp") {
      return `
        <div class="special-block" data-special="kmp">
          <h3>KMP Failure Function Builder</h3>
          <div class="special-grid">
            <div class="inline-form">
              <label for="kmpPattern">Pattern</label>
              <input id="kmpPattern" type="text" value="ABABCABAB" data-kmp-pattern />
              <label for="kmpText">Text</label>
              <input id="kmpText" type="text" value="ABABDABACDABABCABAB" data-kmp-text />
              <div class="inline-actions">
                <button class="mini-btn" type="button" data-kmp-build>Build failure table</button>
                <button class="mini-btn alt" type="button" data-kmp-compare>Run naive vs KMP</button>
              </div>
              <p class="special-note" data-kmp-step>Ready. Build table to see step transitions.</p>
            </div>
            <div>
              <div class="visual-table-wrap">
                <table class="visual-table">
                  <thead><tr><th>Index</th><th>Char</th><th>LPS</th></tr></thead>
                  <tbody data-kmp-table></tbody>
                </table>
              </div>
              <div class="z-box-grid" data-kmp-lps-box style="margin-top:0.45rem;"></div>
            </div>
          </div>
          <div class="side-compare">
            <article class="compare-tile">
              <h4>Naive</h4>
              <p class="compare-metric" data-kmp-naive>Comparisons: -</p>
            </article>
            <article class="compare-tile">
              <h4>KMP</h4>
              <p class="compare-metric" data-kmp-kmp>Comparisons: -</p>
            </article>
          </div>
        </div>
      `;
    }

    if (algorithm.id === "rabin-karp") {
      return `
        <div class="special-block" data-special="rabin-karp">
          <h3>Rolling Hash Explorer</h3>
          <div class="math-formula">H(i) = ((text[i] * b^(m-1)) + ... + text[i+m-1]) mod q</div>
          <div class="special-grid">
            <div class="inline-form">
              <label for="rkText">Text</label>
              <input id="rkText" type="text" value="AABAACAADAABAABA" data-rk-text />
              <label for="rkPattern">Pattern</label>
              <input id="rkPattern" type="text" value="AABA" data-rk-pattern />
              <div class="inline-actions">
                <button class="mini-btn" type="button" data-rk-run>Slide hash window</button>
              </div>
              <p class="special-note" data-rk-note>Press run to animate hash window and collision checks.</p>
            </div>
            <div class="hash-window">
              <div class="window-track" data-rk-track></div>
              <p class="special-note" data-rk-hash>Pattern hash: - | Window hash: -</p>
              <p class="special-note">Collision handling: when hashes match, exact substring comparison still verifies true match.</p>
            </div>
          </div>
        </div>
      `;
    }

    if (algorithm.id === "aho-corasick") {
      return `
        <div class="special-block" data-special="aho-corasick">
          <h3>Aho-Corasick State Machine</h3>
          <div class="inline-form">
            <label for="ahoPatterns">Patterns (comma separated)</label>
            <input id="ahoPatterns" type="text" value="he,she,hers" data-aho-patterns />
            <label for="ahoText">Text</label>
            <input id="ahoText" type="text" value="ushers" data-aho-text />
            <div class="inline-actions">
              <button class="mini-btn" type="button" data-aho-build>Build and search</button>
            </div>
          </div>
          <div class="aho-shell">
            <div class="aho-legend">
              <span class="legend-chip goto">goto transitions</span>
              <span class="legend-chip fail">failure transitions</span>
              <span class="legend-chip output">output states</span>
            </div>
            <div class="aho-svg-wrap">
              <svg class="aho-svg" data-aho-svg viewBox="0 0 900 260"></svg>
            </div>
            <p class="special-note" data-aho-note>Build machine to visualize goto, failure, and output functions.</p>
            <div class="visual-table-wrap">
              <table class="visual-table">
                <thead><tr><th>Pattern</th><th>Start index</th></tr></thead>
                <tbody data-aho-matches></tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    if (algorithm.id === "boyer-moore") {
      return `
        <div class="special-block" data-special="boyer-moore">
          <h3>Boyer-Moore Shift Tables</h3>
          <div class="special-grid">
            <div class="inline-form">
              <label for="bmText">Text</label>
              <input id="bmText" type="text" value="HERE IS A SIMPLE EXAMPLE" data-bm-text />
              <label for="bmPattern">Pattern</label>
              <input id="bmPattern" type="text" value="EXAMPLE" data-bm-pattern />
              <div class="inline-actions">
                <button class="mini-btn" type="button" data-bm-build>Build tables and animate</button>
              </div>
              <p class="special-note" data-bm-note>Generate bad-character and good-suffix tables.</p>
            </div>
            <div class="jump-strip" data-bm-jumps></div>
          </div>
          <div class="bm-table-grid">
            <article class="mini-card">
              <h4>Bad character table</h4>
              <div class="visual-table-wrap"><table class="visual-table"><thead><tr><th>Char</th><th>Last index</th></tr></thead><tbody data-bm-bad></tbody></table></div>
            </article>
            <article class="mini-card">
              <h4>Good suffix table</h4>
              <div class="visual-table-wrap"><table class="visual-table"><thead><tr><th>Position</th><th>Shift</th></tr></thead><tbody data-bm-good></tbody></table></div>
            </article>
          </div>
        </div>
      `;
    }

    if (algorithm.id === "z-algorithm") {
      return `
        <div class="special-block" data-special="z-algorithm">
          <h3>Z-array Builder</h3>
          <div class="special-grid">
            <div class="inline-form">
              <label for="zInput">Input string</label>
              <input id="zInput" type="text" value="aabxaabxcaabxaabxay" data-z-input />
              <div class="inline-actions">
                <button class="mini-btn" type="button" data-z-run>Build Z-array step-by-step</button>
              </div>
              <p class="special-note" data-z-step>Press run to view [L,R] updates for each index.</p>
            </div>
            <div>
              <div class="z-box-grid" data-z-boxes></div>
              <div class="visual-table-wrap" style="margin-top:0.45rem;">
                <table class="visual-table">
                  <thead><tr><th>i</th><th>Z[i]</th><th>Box [L,R]</th></tr></thead>
                  <tbody data-z-table></tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="special-block" data-special="naive">
        <h3>Baseline O(nm) Counter</h3>
        <div class="special-grid">
          <div class="inline-form">
            <label for="naiveText">Text</label>
            <input id="naiveText" type="text" value="ABABDABACDABABCABAB" data-naive-text />
            <label for="naivePattern">Pattern</label>
            <input id="naivePattern" type="text" value="ABABCABAB" data-naive-pattern />
            <div class="inline-actions">
              <button class="mini-btn" type="button" data-naive-run>Run baseline counter</button>
            </div>
            <p class="special-note" data-naive-note>Run to see comparison count grow with each attempted alignment.</p>
          </div>
          <div class="baseline-counter">
            <article class="counter-tile"><span class="value" data-naive-comp>0</span><span class="label">comparisons</span></article>
            <article class="counter-tile"><span class="value" data-naive-window>0</span><span class="label">windows checked</span></article>
            <article class="counter-tile"><span class="value" data-naive-ticks>0</span><span class="label">cost ticks</span></article>
          </div>
        </div>
      </div>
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
            <canvas class="mini-string-canvas" data-canvas aria-label="${algorithm.shortName} mini visualizer"></canvas>
            <div class="visual-controls">
              <div class="speed-wrap">
                <label for="speed-${algorithm.id}">Speed</label>
                <input id="speed-${algorithm.id}" type="range" min="0.5" max="2.5" step="0.1" value="1" data-speed />
                <output data-speed-output>1.0x</output>
              </div>
              <button class="play-toggle" type="button" data-toggle>Pause</button>
            </div>
            <p class="step-note" data-step-note>Preview ready.</p>
          </aside>
        </div>

        ${buildSpecialBlock(algorithm)}

        <div class="code-panels">
          ${buildCodePanel({ title: "Pseudocode", codeKey: pseudoKey, language: "pseudo", source: algorithm.pseudocode })}
          ${buildCodePanel({ title: "JavaScript Implementation", codeKey: implKey, language: "js", source: algorithm.implementation })}
        </div>

        <div class="trace-wrap">
          <table class="trace-table">
            <thead>
              <tr><th>Step</th><th>Queue/Stack</th><th>Visited</th><th>Action</th></tr>
            </thead>
            <tbody>${traceRows}</tbody>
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
        <td>${algorithm.comparisonRow.multi}</td>
        <td>${algorithm.comparisonRow.hash}</td>
        <td>${algorithm.comparisonRow.best}</td>
      </tr>
    `
    )
    .join("");

  document.querySelectorAll("[data-code-lines]").forEach((listNode) => {
    const codeKey = listNode.getAttribute("data-code-lines");
    const language = listNode.getAttribute("data-code-language");
    const source = codeStore.get(codeKey) || "";
    listNode.innerHTML = source
      .split("\n")
      .map((line) => `<li>${highlightLine(line, language === "js" ? "js" : "pseudo")}</li>`)
      .join("");
  });

  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_error) {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "absolute";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      const copied = document.execCommand("copy");
      area.remove();
      return copied;
    }
  }

  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-copy-code]");
    if (!button) return;
    const key = button.getAttribute("data-copy-code");
    const source = codeStore.get(key);
    if (!source) return;

    const ok = await copyToClipboard(source);
    const label = button.textContent;
    button.textContent = ok ? "Copied" : "Failed";
    setTimeout(() => {
      button.textContent = label;
    }, 1200);
  });

  function buildLps(pattern) {
    const lps = new Array(pattern.length).fill(0);
    let len = 0;
    let i = 1;
    while (i < pattern.length) {
      if (pattern[i] === pattern[len]) {
        len += 1;
        lps[i] = len;
        i += 1;
      } else if (len !== 0) {
        len = lps[len - 1];
      } else {
        lps[i] = 0;
        i += 1;
      }
    }
    return lps;
  }

  function countNaiveComparisons(text, pattern) {
    let comparisons = 0;
    for (let i = 0; i <= text.length - pattern.length; i += 1) {
      for (let j = 0; j < pattern.length; j += 1) {
        comparisons += 1;
        if (text[i + j] !== pattern[j]) break;
      }
    }
    return comparisons;
  }

  function countKmpComparisons(text, pattern) {
    const lps = buildLps(pattern);
    let i = 0;
    let j = 0;
    let comparisons = 0;

    while (i < text.length) {
      comparisons += 1;
      if (text[i] === pattern[j]) {
        i += 1;
        j += 1;
        if (j === pattern.length) j = lps[j - 1];
      } else if (j !== 0) {
        j = lps[j - 1];
      } else {
        i += 1;
      }
    }

    return comparisons;
  }

  function rollingHash(segment, base = 256, mod = 101) {
    let value = 0;
    for (let i = 0; i < segment.length; i += 1) {
      value = (value * base + segment.charCodeAt(i)) % mod;
    }
    return value;
  }

  function buildAhoMachine(patterns) {
    const root = { id: 0, next: {}, fail: null, output: [], depth: 0 };
    const nodes = [root];

    patterns.forEach((pattern) => {
      let node = root;
      for (const ch of pattern) {
        if (!node.next[ch]) {
          const created = { id: nodes.length, next: {}, fail: null, output: [], depth: node.depth + 1 };
          node.next[ch] = created;
          nodes.push(created);
        }
        node = node.next[ch];
      }
      node.output.push(pattern);
    });

    const queue = [];
    Object.values(root.next).forEach((child) => {
      child.fail = root;
      queue.push(child);
    });

    while (queue.length > 0) {
      const current = queue.shift();
      Object.entries(current.next).forEach(([ch, nextNode]) => {
        queue.push(nextNode);
        let fallback = current.fail;
        while (fallback && !fallback.next[ch]) fallback = fallback.fail;
        nextNode.fail = fallback ? fallback.next[ch] : root;
        nextNode.output = [...nextNode.output, ...(nextNode.fail.output || [])];
      });
    }

    root.fail = root;
    return { root, nodes };
  }

  function ahoSearch(machine, text) {
    let state = machine.root;
    const matches = [];

    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      while (state !== machine.root && !state.next[ch]) state = state.fail;
      if (state.next[ch]) state = state.next[ch];

      state.output.forEach((token) => {
        matches.push({ pattern: token, index: i - token.length + 1 });
      });
    }

    return matches;
  }

  function buildBadCharacter(pattern) {
    const bad = {};
    for (let i = 0; i < pattern.length; i += 1) {
      bad[pattern[i]] = i;
    }
    return bad;
  }

  function buildGoodSuffix(pattern) {
    const m = pattern.length;
    const shift = new Array(m + 1).fill(0);
    const bpos = new Array(m + 1).fill(0);
    let i = m;
    let j = m + 1;
    bpos[i] = j;

    while (i > 0) {
      while (j <= m && pattern[i - 1] !== pattern[j - 1]) {
        if (shift[j] === 0) shift[j] = j - i;
        j = bpos[j];
      }
      i -= 1;
      j -= 1;
      bpos[i] = j;
    }

    j = bpos[0];
    for (i = 0; i <= m; i += 1) {
      if (shift[i] === 0) shift[i] = j;
      if (i === j) j = bpos[j];
    }

    return shift;
  }

  function buildZSteps(input) {
    const z = new Array(input.length).fill(0);
    const steps = [];
    let left = 0;
    let right = 0;

    for (let i = 1; i < input.length; i += 1) {
      if (i <= right) z[i] = Math.min(right - i + 1, z[i - left]);
      while (i + z[i] < input.length && input[z[i]] === input[i + z[i]]) z[i] += 1;
      if (i + z[i] - 1 > right) {
        left = i;
        right = i + z[i] - 1;
      }
      steps.push({ i, zValue: z[i], left, right, snapshot: z.slice() });
    }

    return { z, steps };
  }

  function drawMiniString(canvasContext, width, height, preview, stepIndex) {
    const text = preview.text;
    const pattern = preview.pattern;
    const shifts = preview.shifts;
    const shift = shifts[stepIndex % shifts.length];

    canvasContext.clearRect(0, 0, width, height);
    canvasContext.fillStyle = "rgba(3, 7, 18, 0.88)";
    canvasContext.fillRect(0, 0, width, height);

    const cell = Math.max(16, Math.min(24, Math.floor((width - 20) / Math.max(text.length, 8))));
    const x0 = 10;
    const textY = 56;
    const patternY = 128;
    const drawCellRect = (x, y, w, h, radius) => {
      if (typeof canvasContext.roundRect === "function") {
        canvasContext.roundRect(x, y, w, h, radius);
      } else {
        canvasContext.rect(x, y, w, h);
      }
    };

    canvasContext.fillStyle = "#c7d9f6";
    canvasContext.font = "11px JetBrains Mono, monospace";
    canvasContext.fillText("Text", 10, 22);
    canvasContext.fillText("Pattern", 10, 94);

    for (let i = 0; i < text.length; i += 1) {
      const x = x0 + i * cell;
      const within = i >= shift && i < shift + pattern.length;
      canvasContext.fillStyle = within ? "rgba(34, 211, 238, 0.18)" : "rgba(148, 163, 184, 0.08)";
      canvasContext.strokeStyle = within ? "rgba(34, 211, 238, 0.86)" : "rgba(148, 163, 184, 0.4)";
      canvasContext.lineWidth = 1;
      canvasContext.beginPath();
      drawCellRect(x, textY, cell - 2, cell - 2, 4);
      canvasContext.fill();
      canvasContext.stroke();
      canvasContext.fillStyle = "#ddecff";
      canvasContext.textAlign = "center";
      canvasContext.textBaseline = "middle";
      canvasContext.fillText(text[i], x + (cell - 2) / 2, textY + (cell - 2) / 2 + 0.5);
    }

    for (let j = 0; j < pattern.length; j += 1) {
      const x = x0 + (shift + j) * cell;
      if (x < 8 || x > width - cell) continue;
      const same = text[shift + j] === pattern[j];
      canvasContext.fillStyle = same ? "rgba(244, 114, 182, 0.22)" : "rgba(244, 114, 182, 0.08)";
      canvasContext.strokeStyle = same ? "rgba(244, 114, 182, 0.92)" : "rgba(244, 114, 182, 0.52)";
      canvasContext.beginPath();
      drawCellRect(x, patternY, cell - 2, cell - 2, 4);
      canvasContext.fill();
      canvasContext.stroke();
      canvasContext.fillStyle = "#ffe5f4";
      canvasContext.fillText(pattern[j], x + (cell - 2) / 2, patternY + (cell - 2) / 2 + 0.5);
    }
  }

  function initMiniVisualizers() {
    const nodes = [...document.querySelectorAll("[data-visualizer]")];
    if (!nodes.length) return;

    nodes.forEach((node) => {
      const id = node.getAttribute("data-visualizer");
      const algorithm = algorithmData.find((item) => item.id === id);
      const canvas = node.querySelector("[data-canvas]");
      const speedInput = node.querySelector("[data-speed]");
      const speedOutput = node.querySelector("[data-speed-output]");
      const toggle = node.querySelector("[data-toggle]");
      const note = node.querySelector("[data-step-note]");
      if (!algorithm || !canvas || !speedInput || !speedOutput || !toggle || !note) return;

      const context = canvas.getContext("2d");
      if (!context) return;

      const state = { width: 0, height: 0, step: 0, playing: true, speed: 1, last: 0 };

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

      const loop = (timestamp) => {
        if (state.playing) {
          const interval = 1000 / state.speed;
          if (timestamp - state.last > interval) {
            state.step = (state.step + 1) % algorithm.preview.shifts.length;
            state.last = timestamp;
            note.textContent = `Shift ${algorithm.preview.shifts[state.step]} in preview window.`;
          }
        }

        drawMiniString(context, state.width, state.height, algorithm.preview, state.step);
        window.requestAnimationFrame(loop);
      };

      window.requestAnimationFrame(loop);

      speedInput.addEventListener("input", () => {
        state.speed = Number(speedInput.value);
        speedOutput.textContent = `${state.speed.toFixed(1)}x`;
      });

      toggle.addEventListener("click", () => {
        state.playing = !state.playing;
        toggle.textContent = state.playing ? "Pause" : "Play";
      });

      window.addEventListener("resize", resize);
    });
  }

  function initKmpModule() {
    const rootNode = document.querySelector('[data-special="kmp"]');
    if (!rootNode) return;

    const patternInput = rootNode.querySelector("[data-kmp-pattern]");
    const textInput = rootNode.querySelector("[data-kmp-text]");
    const buildButton = rootNode.querySelector("[data-kmp-build]");
    const compareButton = rootNode.querySelector("[data-kmp-compare]");
    const tableBody = rootNode.querySelector("[data-kmp-table]");
    const stepNode = rootNode.querySelector("[data-kmp-step]");
    const lpsBox = rootNode.querySelector("[data-kmp-lps-box]");
    const naiveNode = rootNode.querySelector("[data-kmp-naive]");
    const kmpNode = rootNode.querySelector("[data-kmp-kmp]");
    if (!patternInput || !textInput || !buildButton || !compareButton || !tableBody || !stepNode || !lpsBox || !naiveNode || !kmpNode) return;

    let timer = null;

    const renderLps = (pattern, lps, highlight = -1) => {
      tableBody.innerHTML = pattern
        .split("")
        .map((ch, i) => `<tr><td>${i}</td><td>${escapeHtml(ch)}</td><td>${lps[i] ?? 0}</td></tr>`)
        .join("");

      lpsBox.innerHTML = lps
        .map((value, i) => `<span class="z-box ${i === highlight ? "active" : ""}">${value}</span>`)
        .join("");
    };

    buildButton.addEventListener("click", () => {
      if (timer) clearInterval(timer);
      const pattern = patternInput.value.trim();
      if (!pattern) {
        stepNode.textContent = "Pattern required.";
        return;
      }

      const lps = new Array(pattern.length).fill(0);
      const steps = [];
      let len = 0;
      let i = 1;

      while (i < pattern.length) {
        if (pattern[i] === pattern[len]) {
          len += 1;
          lps[i] = len;
          steps.push({ i, len, note: `Match at i=${i}. Set LPS[${i}] = ${len}.`, snapshot: lps.slice() });
          i += 1;
        } else if (len !== 0) {
          len = lps[len - 1];
          steps.push({ i, len, note: `Mismatch at i=${i}. Fallback len to ${len}.`, snapshot: lps.slice() });
        } else {
          lps[i] = 0;
          steps.push({ i, len, note: `Mismatch at i=${i}. Set LPS[${i}] = 0.`, snapshot: lps.slice() });
          i += 1;
        }
      }

      let stepIndex = 0;
      renderLps(pattern, new Array(pattern.length).fill(0));
      stepNode.textContent = "Constructing failure table...";

      timer = setInterval(() => {
        if (stepIndex >= steps.length) {
          clearInterval(timer);
          timer = null;
          stepNode.textContent = `Failure table complete: [${lps.join(", ")}]`;
          renderLps(pattern, lps);
          return;
        }

        const step = steps[stepIndex];
        renderLps(pattern, step.snapshot, step.i);
        stepNode.textContent = step.note;
        stepIndex += 1;
      }, 650);
    });

    compareButton.addEventListener("click", () => {
      const text = textInput.value.trim();
      const pattern = patternInput.value.trim();
      if (!text || !pattern) return;

      const naiveComparisons = countNaiveComparisons(text, pattern);
      const kmpComparisons = countKmpComparisons(text, pattern);
      naiveNode.textContent = `Comparisons: ${naiveComparisons}`;
      kmpNode.textContent = `Comparisons: ${kmpComparisons}`;
      stepNode.textContent = `KMP saved ${Math.max(0, naiveComparisons - kmpComparisons)} comparisons on this input.`;
    });
  }

  function initRabinKarpModule() {
    const rootNode = document.querySelector('[data-special="rabin-karp"]');
    if (!rootNode) return;

    const textInput = rootNode.querySelector("[data-rk-text]");
    const patternInput = rootNode.querySelector("[data-rk-pattern]");
    const runButton = rootNode.querySelector("[data-rk-run]");
    const track = rootNode.querySelector("[data-rk-track]");
    const note = rootNode.querySelector("[data-rk-note]");
    const hashNode = rootNode.querySelector("[data-rk-hash]");
    if (!textInput || !patternInput || !runButton || !track || !note || !hashNode) return;

    let timer = null;

    runButton.addEventListener("click", () => {
      if (timer) clearInterval(timer);

      const text = textInput.value.trim();
      const pattern = patternInput.value.trim();
      if (!text || !pattern || pattern.length > text.length) {
        note.textContent = "Provide valid text and pattern.";
        return;
      }

      track.innerHTML = text
        .split("")
        .map((ch) => `<span class="window-char">${escapeHtml(ch)}</span>`)
        .join("");
      const chars = [...track.querySelectorAll(".window-char")];

      const base = 256;
      const mod = 101;
      const patternHash = rollingHash(pattern, base, mod);
      const windows = [];
      for (let i = 0; i <= text.length - pattern.length; i += 1) {
        windows.push({
          index: i,
          segment: text.slice(i, i + pattern.length),
          hash: rollingHash(text.slice(i, i + pattern.length), base, mod)
        });
      }

      let index = 0;
      timer = setInterval(() => {
        if (index >= windows.length) {
          clearInterval(timer);
          timer = null;
          note.textContent = "Completed window scan.";
          chars.forEach((node) => node.classList.remove("active"));
          return;
        }

        const current = windows[index];
        chars.forEach((node) => node.classList.remove("active"));
        for (let k = current.index; k < current.index + pattern.length; k += 1) {
          chars[k].classList.add("active");
        }

        const collision = current.hash === patternHash && current.segment !== pattern;
        const matched = current.hash === patternHash && current.segment === pattern;
        hashNode.textContent = `Pattern hash: ${patternHash} | Window hash: ${current.hash}`;
        note.textContent = matched
          ? `Window ${current.index}: hash match and exact match.`
          : collision
            ? `Window ${current.index}: hash collision, rejected by exact compare.`
            : `Window ${current.index}: hash mismatch, skip compare.`;

        index += 1;
      }, 420);
    });
  }

  function initAhoCorasickModule() {
    const rootNode = document.querySelector('[data-special="aho-corasick"]');
    if (!rootNode) return;

    const patternsInput = rootNode.querySelector("[data-aho-patterns]");
    const textInput = rootNode.querySelector("[data-aho-text]");
    const buildButton = rootNode.querySelector("[data-aho-build]");
    const svg = rootNode.querySelector("[data-aho-svg]");
    const note = rootNode.querySelector("[data-aho-note]");
    const matchesBody = rootNode.querySelector("[data-aho-matches]");
    if (!patternsInput || !textInput || !buildButton || !svg || !note || !matchesBody) return;

    const ns = "http://www.w3.org/2000/svg";

    const drawMachine = (machine) => {
      while (svg.firstChild) svg.removeChild(svg.firstChild);

      const levelMap = new Map();
      machine.nodes.forEach((node) => {
        if (!levelMap.has(node.depth)) levelMap.set(node.depth, []);
        levelMap.get(node.depth).push(node);
      });

      const positions = new Map();
      [...levelMap.entries()].forEach(([depth, levelNodes]) => {
        const y = 38 + depth * 68;
        const gap = 860 / (levelNodes.length + 1);
        levelNodes.forEach((node, idx) => {
          positions.set(node.id, { x: 20 + gap * (idx + 1), y });
        });
      });

      machine.nodes.forEach((node) => {
        Object.entries(node.next).forEach(([ch, nextNode]) => {
          const from = positions.get(node.id);
          const to = positions.get(nextNode.id);
          const line = document.createElementNS(ns, "line");
          line.setAttribute("x1", from.x);
          line.setAttribute("y1", from.y);
          line.setAttribute("x2", to.x);
          line.setAttribute("y2", to.y);
          line.setAttribute("stroke", "rgba(34,211,238,0.85)");
          line.setAttribute("stroke-width", "1.6");
          svg.appendChild(line);

          const label = document.createElementNS(ns, "text");
          label.setAttribute("x", ((from.x + to.x) / 2).toString());
          label.setAttribute("y", ((from.y + to.y) / 2 - 5).toString());
          label.setAttribute("fill", "#9ef4ff");
          label.setAttribute("font-size", "10");
          label.setAttribute("text-anchor", "middle");
          label.textContent = ch;
          svg.appendChild(label);
        });
      });

      machine.nodes.forEach((node) => {
        if (!node.fail || node === machine.root || node.fail === node) return;
        const from = positions.get(node.id);
        const to = positions.get(node.fail.id);
        const line = document.createElementNS(ns, "line");
        line.setAttribute("x1", from.x);
        line.setAttribute("y1", from.y);
        line.setAttribute("x2", to.x);
        line.setAttribute("y2", to.y);
        line.setAttribute("stroke", "rgba(244,114,182,0.8)");
        line.setAttribute("stroke-width", "1.1");
        line.setAttribute("stroke-dasharray", "4 3");
        svg.appendChild(line);
      });

      machine.nodes.forEach((node) => {
        const point = positions.get(node.id);
        const circle = document.createElementNS(ns, "circle");
        circle.setAttribute("cx", point.x);
        circle.setAttribute("cy", point.y);
        circle.setAttribute("r", "14");
        circle.setAttribute("fill", node.output.length > 0 ? "rgba(34,197,94,0.28)" : "rgba(255,255,255,0.05)");
        circle.setAttribute("stroke", node.output.length > 0 ? "rgba(34,197,94,0.9)" : "rgba(148,163,184,0.6)");
        circle.setAttribute("stroke-width", "1.5");
        svg.appendChild(circle);

        const text = document.createElementNS(ns, "text");
        text.setAttribute("x", point.x);
        text.setAttribute("y", point.y + 4);
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("fill", "#e5eefc");
        text.setAttribute("font-size", "10");
        text.textContent = node.id.toString();
        svg.appendChild(text);
      });
    };

    const run = () => {
      const patterns = patternsInput.value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 3);
      const text = textInput.value.trim();
      if (patterns.length === 0 || !text) {
        note.textContent = "Provide up to three patterns and input text.";
        return;
      }

      const machine = buildAhoMachine(patterns);
      drawMachine(machine);

      const matches = ahoSearch(machine, text);
      matchesBody.innerHTML = matches.length
        ? matches.map((hit) => `<tr><td>${escapeHtml(hit.pattern)}</td><td>${hit.index}</td></tr>`).join("")
        : "<tr><td colspan=\"2\">No matches found.</td></tr>";

      note.textContent = `States: ${machine.nodes.length} | goto edges: ${machine.nodes.reduce((sum, n) => sum + Object.keys(n.next).length, 0)} | matches: ${matches.length}`;
    };

    buildButton.addEventListener("click", run);
    run();
  }

  function initBoyerMooreModule() {
    const rootNode = document.querySelector('[data-special="boyer-moore"]');
    if (!rootNode) return;

    const textInput = rootNode.querySelector("[data-bm-text]");
    const patternInput = rootNode.querySelector("[data-bm-pattern]");
    const buildButton = rootNode.querySelector("[data-bm-build]");
    const note = rootNode.querySelector("[data-bm-note]");
    const badBody = rootNode.querySelector("[data-bm-bad]");
    const goodBody = rootNode.querySelector("[data-bm-good]");
    const jumpStrip = rootNode.querySelector("[data-bm-jumps]");
    if (!textInput || !patternInput || !buildButton || !note || !badBody || !goodBody || !jumpStrip) return;

    buildButton.addEventListener("click", () => {
      const text = textInput.value;
      const pattern = patternInput.value;
      if (!text || !pattern || pattern.length > text.length) {
        note.textContent = "Provide valid text and pattern.";
        return;
      }

      const bad = buildBadCharacter(pattern);
      const good = buildGoodSuffix(pattern);

      badBody.innerHTML = Object.entries(bad)
        .map(([ch, index]) => `<tr><td>${escapeHtml(ch)}</td><td>${index}</td></tr>`)
        .join("");

      goodBody.innerHTML = good
        .map((shift, index) => `<tr><td>${index}</td><td>${shift}</td></tr>`)
        .join("");

      const rows = [];
      let s = 0;
      while (s <= text.length - pattern.length && rows.length < 10) {
        let j = pattern.length - 1;
        while (j >= 0 && pattern[j] === text[s + j]) j -= 1;

        if (j < 0) {
          const jump = good[0] || 1;
          rows.push(`shift ${s}: full match, jump ${jump}`);
          s += jump;
        } else {
          const badShift = Math.max(1, j - (bad[text[s + j]] ?? -1));
          const goodShift = good[j + 1] || 1;
          const jump = Math.max(badShift, goodShift);
          rows.push(`shift ${s}: mismatch at j=${j}, bad=${badShift}, good=${goodShift}, jump ${jump}`);
          s += jump;
        }
      }

      jumpStrip.innerHTML = rows.map((line) => `<div class="jump-row">${escapeHtml(line)}</div>`).join("");
      note.textContent = "Tables and jump sequence generated.";
    });
  }

  function initZAlgorithmModule() {
    const rootNode = document.querySelector('[data-special="z-algorithm"]');
    if (!rootNode) return;

    const input = rootNode.querySelector("[data-z-input]");
    const runButton = rootNode.querySelector("[data-z-run]");
    const stepNode = rootNode.querySelector("[data-z-step]");
    const boxes = rootNode.querySelector("[data-z-boxes]");
    const table = rootNode.querySelector("[data-z-table]");
    if (!input || !runButton || !stepNode || !boxes || !table) return;

    let timer = null;

    runButton.addEventListener("click", () => {
      if (timer) clearInterval(timer);
      const value = input.value.trim();
      if (!value) {
        stepNode.textContent = "Input string required.";
        return;
      }

      const { z, steps } = buildZSteps(value);
      boxes.innerHTML = z.map((v, i) => `<span class="z-box" data-z-box="${i}">${v}</span>`).join("");
      const boxNodes = [...boxes.querySelectorAll("[data-z-box]")];

      let index = 0;
      table.innerHTML = "";
      timer = setInterval(() => {
        if (index >= steps.length) {
          clearInterval(timer);
          timer = null;
          stepNode.textContent = `Z-array complete: [${z.join(", ")}]`;
          boxNodes.forEach((node) => node.classList.remove("active"));
          return;
        }

        const step = steps[index];
        boxNodes.forEach((node, boxIndex) => {
          node.classList.toggle("active", boxIndex === step.i);
          node.textContent = step.snapshot[boxIndex] || 0;
        });

        table.innerHTML += `<tr><td>${step.i}</td><td>${step.zValue}</td><td>[${step.left}, ${step.right}]</td></tr>`;
        stepNode.textContent = `i=${step.i}, Z[i]=${step.zValue}, box=[${step.left}, ${step.right}]`;
        index += 1;
      }, 450);
    });
  }

  function initNaiveModule() {
    const rootNode = document.querySelector('[data-special="naive"]');
    if (!rootNode) return;

    const textInput = rootNode.querySelector("[data-naive-text]");
    const patternInput = rootNode.querySelector("[data-naive-pattern]");
    const runButton = rootNode.querySelector("[data-naive-run]");
    const note = rootNode.querySelector("[data-naive-note]");
    const compNode = rootNode.querySelector("[data-naive-comp]");
    const windowNode = rootNode.querySelector("[data-naive-window]");
    const tickNode = rootNode.querySelector("[data-naive-ticks]");
    if (!textInput || !patternInput || !runButton || !note || !compNode || !windowNode || !tickNode) return;

    let timer = null;

    runButton.addEventListener("click", () => {
      if (timer) clearInterval(timer);
      const text = textInput.value;
      const pattern = patternInput.value;
      if (!text || !pattern || pattern.length > text.length) {
        note.textContent = "Provide valid text and pattern.";
        return;
      }

      const events = [];
      let comparisons = 0;
      for (let i = 0; i <= text.length - pattern.length; i += 1) {
        for (let j = 0; j < pattern.length; j += 1) {
          comparisons += 1;
          const matched = text[i + j] === pattern[j];
          events.push({ comparisons, windows: i + 1, note: `window ${i}, compare ${j}: ${matched ? "match" : "mismatch"}` });
          if (!matched) break;
        }
      }

      let index = 0;
      timer = setInterval(() => {
        if (index >= events.length) {
          clearInterval(timer);
          timer = null;
          note.textContent = `Baseline finished with ${events.length} comparison events.`;
          return;
        }

        const event = events[index];
        compNode.textContent = event.comparisons.toString();
        windowNode.textContent = event.windows.toString();
        tickNode.textContent = (event.comparisons * pattern.length).toString();
        note.textContent = event.note;
        index += 1;
      }, 25);
    });
  }

  function initHeroParticles() {
    const canvas = document.getElementById("stringHeroParticles");
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const points = [];
    const count = 120;
    let width = 0;
    let height = 0;

    const resize = () => {
      const ratio = Math.max(1, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      points.length = 0;
      for (let i = 0; i < count; i += 1) {
        points.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45
        });
      }
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      points.forEach((point) => {
        point.x += point.vx;
        point.y += point.vy;
        if (point.x <= 0 || point.x >= width) point.vx *= -1;
        if (point.y <= 0 || point.y >= height) point.vy *= -1;

        context.beginPath();
        context.arc(point.x, point.y, 1.5, 0, Math.PI * 2);
        context.fillStyle = "rgba(244,114,182,0.85)";
        context.fill();
      });

      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
          const a = points[i];
          const b = points[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > 125) continue;
          const alpha = (125 - d) / 125;
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.strokeStyle = `rgba(34,211,238,${alpha * 0.3})`;
          context.lineWidth = 1;
          context.stroke();
        }
      }

      window.requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
  }

  function initSpecialModules() {
    initKmpModule();
    initRabinKarpModule();
    initAhoCorasickModule();
    initBoyerMooreModule();
    initZAlgorithmModule();
    initNaiveModule();
  }

  initMiniVisualizers();
  initSpecialModules();
  initHeroParticles();
})();
