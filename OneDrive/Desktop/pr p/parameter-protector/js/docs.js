(() => {
  const TREE = [
    {
      label: "Getting Started",
      items: [
        ["introduction", "Introduction"],
        ["project-architecture", "Project Architecture"],
        ["visualizer-usage", "How to Use the Visualizer"],
        ["demo-usage", "How to Use the Demo"]
      ]
    },
    {
      label: "Graph Algorithms",
      items: [
        ["graph-overview", "Overview"],
        ["bfs-theory", "BFS - Theory"],
        ["bfs-implementation", "BFS - Implementation"],
        ["dfs-theory", "DFS - Theory"],
        ["dfs-implementation", "DFS - Implementation"],
        ["dijkstra", "Dijkstra's Algorithm"],
        ["bellman-ford", "Bellman-Ford"],
        ["floyd-warshall", "Floyd-Warshall"],
        ["prim", "Prim's Algorithm"],
        ["kruskal", "Kruskal's Algorithm"],
        ["topological-sort", "Topological Sort"]
      ]
    },
    {
      label: "String Matching",
      items: [
        ["string-overview", "Overview"],
        ["naive", "Naive Algorithm"],
        ["kmp-failure", "KMP - Failure Function"],
        ["kmp-full", "KMP - Full Algorithm"],
        ["rabin-karp", "Rabin-Karp - Rolling Hash"],
        ["aho-corasick", "Aho-Corasick - Automaton"],
        ["boyer-moore", "Boyer-Moore"],
        ["z-algorithm", "Z-Algorithm"]
      ]
    },
    {
      label: "Visualizer Guide",
      items: [
        ["controls-reference", "Controls Reference"],
        ["canvas-interactions", "Canvas Interactions"],
        ["export-share", "Export & Share"]
      ]
    },
    {
      label: "Benchmark Guide",
      items: [
        ["benchmark-how", "How Benchmarks Work"],
        ["benchmark-interpret", "Interpreting Results"]
      ]
    },
    {
      label: "Complexity Reference",
      items: [
        ["big-o", "Big-O Notation"],
        ["master-theorem", "Master Theorem"],
        ["space-analysis", "Space Analysis"]
      ]
    },
    { label: "FAQ", items: [["faq", "FAQ"]] }
  ];

  const FLAT = TREE.flatMap((section) =>
    section.items.map(([id, title]) => ({ id, title, section: section.label }))
  );

  const SNIPPETS = {
    "bfs-implementation": {
      lang: "javascript",
      hi: [2, 5, 9],
      code: [
        "function bfs(adj, start) {",
        "  const q = [start], seen = new Set([start]), out = [];",
        "  while (q.length) {",
        "    const u = q.shift(); out.push(u);",
        "    for (const v of adj[u] || []) {",
        "      if (!seen.has(v)) { seen.add(v); q.push(v); }",
        "    }",
        "  }",
        "  return out;",
        "}"
      ].join("\n")
    },
    "dfs-implementation": {
      lang: "javascript",
      hi: [1, 5],
      code: [
        "function dfs(adj, u, seen = new Set(), out = []) {",
        "  seen.add(u); out.push(u);",
        "  for (const v of adj[u] || []) {",
        "    if (!seen.has(v)) dfs(adj, v, seen, out);",
        "  }",
        "  return out;",
        "}"
      ].join("\n")
    },
    dijkstra: {
      lang: "javascript",
      hi: [5, 10],
      code: [
        "function dijkstra(adj, s) {",
        "  const dist = Object.fromEntries(Object.keys(adj).map((k) => [k, Infinity]));",
        "  dist[s] = 0; const pq = [[0, s]];",
        "  while (pq.length) {",
        "    pq.sort((a, b) => a[0] - b[0]); const [d, u] = pq.shift();",
        "    if (d !== dist[u]) continue;",
        "    for (const [v, w] of adj[u]) {",
        "      const alt = d + w;",
        "      if (alt < dist[v]) { dist[v] = alt; pq.push([alt, v]); }",
        "    }",
        "  }",
        "  return dist;",
        "}"
      ].join("\n")
    },
    "kmp-full": {
      lang: "javascript",
      hi: [6, 9],
      code: [
        "function kmp(text, pat, lps) {",
        "  const out = []; let i = 0; let j = 0;",
        "  while (i < text.length) {",
        "    if (text[i] === pat[j]) { i += 1; j += 1; }",
        "    if (j === pat.length) {",
        "      out.push(i - j);",
        "      j = lps[j - 1];",
        "    } else if (i < text.length && text[i] !== pat[j]) {",
        "      j = j ? lps[j - 1] : 0; if (!j) i += 1;",
        "    }",
        "  }",
        "  return out;",
        "}"
      ].join("\n")
    }
  };

  const DEFAULT_SNIPPET = {
    lang: "text",
    hi: [1],
    code: [
      "Read assumptions -> run visual trace -> compare with complexity expectation.",
      "Use fixed inputs first, then benchmark on scaled datasets."
    ].join("\n")
  };

  const $ = (s, scope = document) => scope.querySelector(s);
  const $$ = (s, scope = document) => [...scope.querySelectorAll(s)];
  const n = {
    search: $("#docsSearchInput"),
    tree: $("#docsTree"),
    breadcrumb: $("#docBreadcrumb"),
    title: $("#docTitle"),
    updated: $("#docUpdated"),
    readTime: $("#docReadingTime"),
    onPage: $("#docOnPageLinks"),
    body: $("#docBody"),
    mini: $("#miniNavLinks"),
    prev: $("#docPrevBtn"),
    next: $("#docNextBtn"),
    yes: $("#helpfulYesBtn"),
    no: $("#helpfulNoBtn"),
    help: $("#helpfulMessage")
  };

  const state = { current: "", heads: [], ticking: false };

  const esc = (v) =>
    v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&#039;");
  const inline = (text) =>
    text
      .split(/`([^`]+)`/g)
      .map((part, i) => (i % 2 === 1 ? `<code>${esc(part)}</code>` : esc(part)))
      .join("");

  const slug = (v) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const byId = (id) => FLAT.find((x) => x.id === id);
  const idx = (id) => FLAT.findIndex((x) => x.id === id);

  function sectionFormula(item) {
    const t = item.title.toLowerCase();
    if (item.section === "Graph Algorithms") return "T(V,E) = O(V + E) or O((V+E) log V), depending on strategy";
    if (item.section === "String Matching") return "T(n,m) = O(n + m) for preprocessed linear matchers";
    if (t.includes("master theorem")) return "T(n) = aT(n/b) + f(n)";
    return "Use asymptotic growth to compare behavior before micro-optimizing constants.";
  }

  function sectionTable(item) {
    if (item.section === "Graph Algorithms") {
      return {
        h: ["Phase", "Cost", "Comment"],
        r: [
          ["Traversal", "O(V + E)", "Dominates unweighted exploration"],
          ["Priority updates", "O(log V)", "For weighted shortest path"],
          ["Validation", "O(V)", "Input shape and assumptions"]
        ]
      };
    }
    if (item.section === "String Matching") {
      return {
        h: ["Phase", "Cost", "Comment"],
        r: [
          ["Preprocess pattern", "O(m)", "Build failure/hash/automaton state"],
          ["Scan text", "O(n)", "Single pass on stable transitions"],
          ["Verify edge cases", "O(n)", "Boundary and fallback checks"]
        ]
      };
    }
    return {
      h: ["Step", "Input", "Output"],
      r: [
        ["Theory read", "Model + assumptions", "Invariant checklist"],
        ["Implementation", "Validated API", "Traceable state transitions"],
        ["Review", "Metrics + logs", "Confident rollout decision"]
      ]
    };
  }

  function sectionSvg(item) {
    if (item.section === "Graph Algorithms") {
      return [
        "<svg viewBox='0 0 360 170' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Graph diagram'>",
        "<path d='M50 90 L130 45 L220 65 L300 48' stroke='#22d3ee' stroke-width='3' fill='none'/>",
        "<path d='M50 90 L145 125 L230 118 L300 48' stroke='#14b8a6' stroke-width='3' fill='none'/>",
        "<circle cx='50' cy='90' r='13' fill='#0b1220' stroke='#22d3ee' stroke-width='3'/>",
        "<circle cx='130' cy='45' r='11' fill='#0b1220' stroke='#22d3ee' stroke-width='3'/>",
        "<circle cx='145' cy='125' r='11' fill='#0b1220' stroke='#22d3ee' stroke-width='3'/>",
        "<circle cx='220' cy='65' r='11' fill='#0b1220' stroke='#22d3ee' stroke-width='3'/>",
        "<circle cx='230' cy='118' r='11' fill='#0b1220' stroke='#22d3ee' stroke-width='3'/>",
        "<circle cx='300' cy='48' r='13' fill='#0b1220' stroke='#16a34a' stroke-width='3'/>",
        "</svg>"
      ].join("");
    }
    if (item.section === "String Matching") {
      return [
        "<svg viewBox='0 0 360 170' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Automaton diagram'>",
        "<circle cx='55' cy='86' r='21' fill='#0b1220' stroke='#22d3ee' stroke-width='3'/>",
        "<circle cx='145' cy='86' r='21' fill='#0b1220' stroke='#22d3ee' stroke-width='3'/>",
        "<circle cx='235' cy='86' r='21' fill='#0b1220' stroke='#22d3ee' stroke-width='3'/>",
        "<circle cx='315' cy='86' r='21' fill='#0b1220' stroke='#16a34a' stroke-width='3'/>",
        "<path d='M76 86 L124 86 M166 86 L214 86 M256 86 L294 86' stroke='#22d3ee' stroke-width='3'/>",
        "<path d='M230 108 C190 150 96 150 56 108' stroke='#f59e0b' stroke-width='2.6' fill='none'/>",
        "</svg>"
      ].join("");
    }
    return [
      "<svg viewBox='0 0 360 170' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Flow diagram'>",
      "<rect x='20' y='55' width='95' height='58' rx='10' fill='#0b1220' stroke='#22d3ee' stroke-width='2.4'/>",
      "<rect x='133' y='55' width='95' height='58' rx='10' fill='#0b1220' stroke='#22d3ee' stroke-width='2.4'/>",
      "<rect x='246' y='55' width='95' height='58' rx='10' fill='#0b1220' stroke='#16a34a' stroke-width='2.4'/>",
      "<path d='M115 84 L133 84 M228 84 L246 84' stroke='#22d3ee' stroke-width='2.6'/>",
      "</svg>"
    ].join("");
  }

  function makePage(item, i) {
    const snippet = SNIPPETS[item.id] || DEFAULT_SNIPPET;
    const mins = 6 + ((i + item.title.length) % 5);
    return {
      id: item.id,
      title: item.title,
      section: item.section,
      updated: "March 4, 2026",
      read: `${mins} min read`,
      sections: [
        {
          id: `${item.id}-foundation`,
          title: "Foundation",
          p: [
            `${item.title} should be read as a decision framework, not just syntax. Start by defining model assumptions and expected output semantics for \`input\` and \`output\`.`,
            "Keep invariants explicit and refer to them while stepping through traces in the visualizer."
          ],
          h3: [
            ["Problem Framing", "Freeze definitions before coding. Most defects come from mismatched assumptions, not implementation syntax."],
            ["Invariant Lens", "State what must stay true after each transition so debugging and correctness proof use the same language of \`state\` updates."]
          ],
          boxes: [
            ["info", "&#8505; INFO", `Use ${item.title} with versioned input fixtures and explicit constraints.`]
          ]
        },
        {
          id: `${item.id}-implementation`,
          title: "Implementation",
          p: [
            "Build a deterministic baseline run first. Instrument pointer movement, queue/stack transitions, and fallback events to expose unexpected state jumps."
          ],
          h3: [
            ["Execution Flow", "Use one fixed scenario and verify each state transition against expected invariant behavior."],
            ["Integration Contract", "Keep \`API\` signatures narrow and data shapes stable so UI, benchmark, and export layers remain decoupled."]
          ],
          boxes: [
            ["tip", "&#10003; TIP", "Capture one canonical trace and compare all future refactors against it."],
            ["dont", "&#128683; DON'T", "Do not optimize before profiling. Complexity claims require measured evidence."]
          ],
          code: snippet
        },
        {
          id: `${item.id}-analysis`,
          title: "Analysis",
          p: [
            "Complexity expectations should match measured trends across multiple input scales. Unexpected slope changes often reveal hidden nested work.",
            "Document behavior for empty, singleton, and malformed input explicitly to prevent silent operational drift."
          ],
          h3: [
            ["Complexity Guardrails", "Track time and memory together. Throughput and footprint bottlenecks usually appear in different ranges."],
            ["Edge Conditions", "Return explicit diagnostics when assumptions fail instead of quietly degrading behavior."]
          ],
          boxes: [
            ["warning", "&#9888; WARNING", "Asymptotic formulas hold only when stated prerequisites are satisfied."]
          ],
          formula: sectionFormula(item),
          table: sectionTable(item),
          svg: sectionSvg(item)
        }
      ]
    };
  }

  function renderTree() {
    if (!n.tree) return;
    n.tree.innerHTML = TREE.map((s, i) => {
      const rows = s.items
        .map(
          ([id, title]) =>
            `<li class=\"tree-item\" data-item=\"${id}\"><button class=\"tree-item-btn\" data-doc-id=\"${id}\" type=\"button\">${esc(title)}</button></li>`
        )
        .join("");
      return `<details class=\"tree-section\" data-tree-section=\"${esc(s.label)}\" ${i === 0 ? "open" : ""}><summary>${esc(
        s.label
      )}</summary><ul class=\"tree-items\">${rows}</ul></details>`;
    }).join("");

    $$("[data-doc-id]", n.tree).forEach((b) => {
      b.addEventListener("click", () => loadDoc(b.dataset.docId || "", true));
    });
  }

  function setActiveTree(id) {
    $$(".tree-item-btn", n.tree).forEach((b) => {
      const active = b.dataset.docId === id;
      b.classList.toggle("active", active);
      if (active) b.closest(".tree-section").open = true;
    });
  }

  function filterTree(q) {
    const query = q.trim().toLowerCase();
    const sections = $$(".tree-section", n.tree);
    if (!query) {
      sections.forEach((s) => {
        s.hidden = false;
        $$(".tree-item", s).forEach((li) => {
          li.hidden = false;
        });
      });
      return;
    }
    sections.forEach((s) => {
      const sectionMatch = (s.dataset.treeSection || "").toLowerCase().includes(query);
      let has = false;
      $$(".tree-item", s).forEach((li) => {
        const txt = ($(".tree-item-btn", li)?.textContent || "").toLowerCase();
        const m = sectionMatch || txt.includes(query);
        li.hidden = !m;
        has = has || m;
      });
      s.hidden = !has;
      if (has) s.open = true;
    });
  }

  function codeBlockHtml(sn) {
    const hi = new Set(sn.hi || []);
    const lines = sn.code.split("\n");
    const lineHtml = lines
      .map((line, i) => `<li class=\"${hi.has(i + 1) ? "is-highlight" : ""}\">${esc(line || " ")}</li>`)
      .join("");
    return [
      "<div class=\"doc-code\">",
      `<div class=\"doc-code-head\"><span class=\"doc-code-lang\">${esc(sn.lang)}</span><button class=\"doc-copy-btn\" data-copy=\"${encodeURIComponent(
        sn.code
      )}\" type=\"button\">Copy</button></div>`,
      `<ol class=\"doc-code-lines\">${lineHtml}</ol>`,
      "</div>"
    ].join("");
  }

  function infoBoxesHtml(boxes) {
    return boxes
      .map(([type, title, text]) => `<aside class=\"doc-info-box ${type}\"><h4>${title}</h4><p>${esc(text)}</p></aside>`)
      .join("");
  }

  function tableHtml(t) {
    return [
      "<div class=\"doc-table-wrap\"><table class=\"doc-table\"><thead><tr>",
      t.h.map((h) => `<th>${esc(h)}</th>`).join(""),
      "</tr></thead><tbody>",
      t.r.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join(""),
      "</tbody></table></div>"
    ].join("");
  }

  function renderBody(page) {
    if (!n.body) return;
    n.body.innerHTML = page.sections
      .map((s) => {
        const p = s.p.map((x) => `<p>${inline(x)}</p>`).join("");
        const h3 = s.h3
          .map(([t, txt]) => `<h3 id=\"${s.id}-${slug(t)}\">${esc(t)}</h3><p>${inline(txt)}</p>`)
          .join("");
        return [
          `<section class=\"doc-section\" id=\"${s.id}\">`,
          `<h2>${esc(s.title)}</h2>`,
          p,
          h3,
          infoBoxesHtml(s.boxes || []),
          s.formula ? `<div class=\"doc-formula\">${esc(s.formula)}</div>` : "",
          s.code ? codeBlockHtml(s.code) : "",
          s.table ? tableHtml(s.table) : "",
          s.svg ? `<figure class=\"doc-diagram\">${s.svg}</figure>` : "",
          "</section>"
        ].join("");
      })
      .join("");
  }

  function renderMeta(page) {
    n.breadcrumb.innerHTML = [
      "<a href=\"index.html\">Home</a>",
      "<span class=\"sep\">/</span>",
      "<a href=\"docs.html\">Documentation</a>",
      "<span class=\"sep\">/</span>",
      `<span>${esc(page.section)}</span>`,
      "<span class=\"sep\">/</span>",
      `<span>${esc(page.title)}</span>`
    ].join("");
    n.title.textContent = page.title;
    n.updated.textContent = `Last updated: ${page.updated}`;
    n.readTime.textContent = `Reading time: ${page.read}`;
  }

  function renderOnPage(page) {
    n.onPage.innerHTML = page.sections
      .map((s) => `<a href=\"#${s.id}\" data-jump=\"${s.id}\">${esc(s.title)}</a>`)
      .join("");
    $$("[data-jump]", n.onPage).forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const id = a.dataset.jump || "";
        const t = $(`#${id}`);
        if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function refreshHeadings() {
    state.heads = $$("#docBody h2, #docBody h3");
    n.mini.innerHTML = state.heads
      .map((h) => `<a class=\"mini-nav-link ${h.tagName.toLowerCase()}\" data-mini=\"${h.id}\" href=\"#${h.id}\">${esc(h.textContent || "")}</a>`)
      .join("");
    $$("[data-mini]", n.mini).forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const t = $(`#${a.dataset.mini || ""}`);
        if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    syncMiniActive();
  }

  function syncMiniActive() {
    if (!state.heads.length) return;
    const off = Number(getComputedStyle(document.documentElement).getPropertyValue("--header-height").replace("px", "")) + 18;
    let active = state.heads[0].id;
    state.heads.forEach((h) => {
      if (h.getBoundingClientRect().top - off <= 0) active = h.id;
    });
    $$(".mini-nav-link", n.mini).forEach((a) => a.classList.toggle("active", a.dataset.mini === active));
  }

  function bindCopyButtons() {
    $$("[data-copy]", n.body).forEach((btn) => {
      btn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(decodeURIComponent(btn.dataset.copy || ""));
          btn.textContent = "Copied";
          setTimeout(() => {
            btn.textContent = "Copy";
          }, 900);
        } catch (_e) {
          btn.textContent = "Copy";
        }
      });
    });
  }

  function renderPrevNext(i) {
    const prev = FLAT[i - 1];
    const next = FLAT[i + 1];
    n.prev.disabled = !prev;
    n.next.disabled = !next;
    n.prev.textContent = prev ? `<- Previous: ${prev.title}` : "<- Previous";
    n.next.textContent = next ? `Next: ${next.title} ->` : "Next ->";
    n.prev.onclick = prev ? () => loadDoc(prev.id, true) : null;
    n.next.onclick = next ? () => loadDoc(next.id, true) : null;
  }

  function loadDoc(id, pushHash) {
    const item = byId(id);
    if (!item) return;
    const i = idx(id);
    const page = makePage(item, i);
    state.current = id;
    renderMeta(page);
    renderBody(page);
    renderOnPage(page);
    refreshHeadings();
    bindCopyButtons();
    renderPrevNext(i);
    setActiveTree(id);
    n.help.textContent = "";
    if (pushHash) history.replaceState(null, "", `#${id}`);
  }

  function initFeedback() {
    n.yes?.addEventListener("click", () => {
      n.help.textContent = "Thanks for the feedback.";
    });
    n.no?.addEventListener("click", () => {
      n.help.textContent = "Thanks. We will improve this page.";
    });
  }

  function init() {
    renderTree();
    initFeedback();
    n.search?.addEventListener("input", () => filterTree(n.search.value));
    window.addEventListener("scroll", () => {
      if (state.ticking) return;
      state.ticking = true;
      requestAnimationFrame(() => {
        syncMiniActive();
        state.ticking = false;
      });
    }, { passive: true });
    window.addEventListener("hashchange", () => {
      const h = location.hash.replace("#", "").trim();
      if (h && byId(h) && h !== state.current) loadDoc(h, false);
    });

    const start = byId(location.hash.replace("#", "").trim())?.id || FLAT[0]?.id;
    if (start) loadDoc(start, false);
  }

  init();
})();
