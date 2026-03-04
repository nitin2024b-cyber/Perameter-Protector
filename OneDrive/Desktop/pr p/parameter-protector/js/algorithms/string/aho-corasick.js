// String Algorithm - Aho-Corasick Multi-Pattern Matching
class AhoCorasick {
  constructor(patterns) {
    this.patterns = patterns;
    this.trie = { children: {}, isEnd: false, fail: null };
    this.matches = [];
    this.steps = [];
    this.buildTrie();
    this.buildFailureLinks();
  }

  buildTrie() {
    for (const pattern of this.patterns) {
      let node = this.trie;
      for (const char of pattern) {
        if (!node.children[char]) {
          node.children[char] = { children: {}, isEnd: false, patterns: [] };
        }
        node = node.children[char];
      }
      node.isEnd = true;
      node.patterns = node.patterns || [];
      node.patterns.push(pattern);
    }
    this.recordStep(`Built trie with ${this.patterns.length} patterns`);
  }

  buildFailureLinks() {
    const queue = [];

    for (const char in this.trie.children) {
      this.trie.children[char].fail = this.trie;
      queue.push(this.trie.children[char]);
    }

    while (queue.length > 0) {
      const node = queue.shift();

      for (const char in node.children) {
        const child = node.children[char];
        let fail = node.fail;

        while (fail && !fail.children[char]) {
          fail = fail.fail;
        }

        child.fail = fail && fail.children[char] ? fail.children[char] : this.trie;
        queue.push(child);
      }
    }
    this.recordStep('Built failure links');
  }

  search(text) {
    let node = this.trie;
    const foundMatches = [];

    for (let i = 0; i < text.length; i++) {
      while (node && !node.children[text[i]]) {
        node = node.fail;
      }

      if (node && node.children[text[i]]) {
        node = node.children[text[i]];
      } else {
        node = this.trie;
      }

      let checkNode = node;
      while (checkNode) {
        if (checkNode.isEnd) {
          for (const pattern of checkNode.patterns || []) {
            foundMatches.push({ pattern, index: i - pattern.length + 1 });
            this.recordStep(`Found pattern "${pattern}" at index ${i - pattern.length + 1}`, i);
          }
        }
        checkNode = checkNode.fail;
      }
    }

    return foundMatches;
  }

  recordStep(description, index = -1) {
    this.steps.push({
      description,
      index,
      timestamp: Date.now()
    });
  }

  getComplexity() {
    return {
      time: 'O(n + z)',
      space: 'O(mk)',
      description: 'n = text length, m = number of patterns, k = alphabet size'
    };
  }
}

window.AhoCorasick = AhoCorasick;
(() => {
  "use strict";

  class TrieNode {
    constructor() {
      this.children = new Map();
      this.fail = null;
      this.output = [];
      this.id = TrieNode.nextId();
    }

    static nextId() {
      TrieNode._counter = (TrieNode._counter || 0) + 1;
      return TrieNode._counter;
    }
  }

  class AhoCorasickEngine {
    constructor(text, patterns) {
      this.text = typeof text === "string" ? text : "";
      this.patterns = Array.isArray(patterns) ? patterns.filter((p) => typeof p === "string") : [];
      this.root = new TrieNode();
      this.steps = [];
      this.matches = [];
      this.built = false;
    }

    setInput(text, patterns) {
      this.text = typeof text === "string" ? text : "";
      this.patterns = Array.isArray(patterns) ? patterns.filter((p) => typeof p === "string") : [];
      this.root = new TrieNode();
      this.steps = [];
      this.matches = [];
      this.built = false;
    }

    build() {
      this.root = new TrieNode();
      this.steps = [];
      this.matches = [];

      for (const pattern of this.patterns) {
        if (pattern.length === 0) continue;
        let node = this.root;
        for (const char of pattern) {
          if (!node.children.has(char)) {
            node.children.set(char, new TrieNode());
            this.pushStep({
              type: "TRIE_ADD",
              nodeId: node.id,
              char,
              description: "Create trie edge '" + char + "' from node " + node.id + "."
            });
          }
          node = node.children.get(char);
        }
        node.output.push(pattern);
        this.pushStep({
          type: "TRIE_OUTPUT",
          nodeId: node.id,
          char: "",
          description: "Attach output pattern '" + pattern + "' to trie node " + node.id + "."
        });
      }

      const queue = [];
      this.root.fail = this.root;

      for (const child of this.root.children.values()) {
        child.fail = this.root;
        queue.push(child);
      }

      while (queue.length > 0) {
        const current = queue.shift();

        for (const [char, child] of current.children.entries()) {
          queue.push(child);

          let failNode = current.fail;
          while (failNode !== this.root && !failNode.children.has(char)) {
            failNode = failNode.fail;
          }

          if (failNode.children.has(char) && failNode.children.get(char) !== child) {
            child.fail = failNode.children.get(char);
          } else {
            child.fail = this.root;
          }

          child.output = child.output.concat(child.fail.output);

          this.pushStep({
            type: "FAIL_LINK",
            nodeId: child.id,
            char,
            description:
              "Set failure link for node " +
              child.id +
              " using character '" +
              char +
              "' to node " +
              child.fail.id +
              "."
          });
        }
      }

      this.built = true;
    }

    search() {
      if (!this.built) this.build();

      this.matches = [];
      let node = this.root;

      for (let i = 0; i < this.text.length; i += 1) {
        const char = this.text[i];

        while (node !== this.root && !node.children.has(char)) {
          this.pushStep({
            type: "FAIL_TRAVERSE",
            nodeId: node.id,
            char,
            description:
              "No transition for '" +
              char +
              "' at node " +
              node.id +
              "; follow fail link to node " +
              node.fail.id +
              "."
          });
          node = node.fail;
        }

        if (node.children.has(char)) {
          node = node.children.get(char);
          this.pushStep({
            type: "TRANSITION",
            nodeId: node.id,
            char,
            description: "Consume '" + char + "' and transition to node " + node.id + "."
          });
        } else {
          node = this.root;
          this.pushStep({
            type: "RESET",
            nodeId: node.id,
            char,
            description: "Character '" + char + "' has no root transition; stay at root."
          });
        }

        if (node.output.length > 0) {
          for (const pattern of node.output) {
            const endIndex = i;
            const startIndex = i - pattern.length + 1;
            this.matches.push({
              pattern,
              startIndex,
              endIndex
            });

            this.pushStep({
              type: "FOUND",
              nodeId: node.id,
              char,
              description:
                "Found pattern '" +
                pattern +
                "' at index range [" +
                startIndex +
                ", " +
                endIndex +
                "]."
            });
          }
        }
      }

      this.pushStep({
        type: "DONE",
        nodeId: node.id,
        char: "",
        description:
          this.matches.length > 0
            ? "Search complete with " + this.matches.length + " total match(es)."
            : "Search complete. No matches found."
      });

      return this.matches.slice();
    }

    getTrieSnapshot() {
      const nodes = [];
      const queue = [this.root];
      const seen = new Set();

      while (queue.length > 0) {
        const node = queue.shift();
        if (seen.has(node.id)) continue;
        seen.add(node.id);

        const transitions = [];
        for (const [char, child] of node.children.entries()) {
          transitions.push({ char, to: child.id });
          queue.push(child);
        }

        nodes.push({
          id: node.id,
          fail: node.fail ? node.fail.id : null,
          output: node.output.slice(),
          transitions
        });
      }

      return nodes.sort((a, b) => a.id - b.id);
    }

    pushStep({ type, nodeId, char, description }) {
      this.steps.push({
        type,
        nodeId,
        char,
        trieState: this.getTrieSnapshot(),
        matchesState: this.matches.slice(),
        description
      });
    }

    getSteps() {
      return this.steps.slice();
    }

    getMatches() {
      return this.matches.slice();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { AhoCorasickEngine, TrieNode };
  }

  if (typeof window !== "undefined") {
    window.AhoCorasickEngine = AhoCorasickEngine;
  }
})();
