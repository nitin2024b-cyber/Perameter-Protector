// String Algorithm - Naive String Matching
class NaiveStringMatch {
  constructor(text, pattern) {
    this.text = text;
    this.pattern = pattern;
    this.matches = [];
    this.steps = [];
  }

  search() {
    const n = this.text.length;
    const m = this.pattern.length;

    if (m > n) {
      this.recordStep('Pattern longer than text', -1);
      return [];
    }

    for (let i = 0; i <= n - m; i++) {
      let j = 0;
      while (j < m && this.text[i + j] === this.pattern[j]) {
        j++;
      }

      if (j === m) {
        this.matches.push(i);
        this.recordStep(`Found match at index ${i}`, i);
      } else {
        this.recordStep(`No match at index ${i}`, i);
      }
    }

    return this.matches;
  }

  recordStep(description, index) {
    this.steps.push({
      description,
      index,
      matches: [...this.matches],
      timestamp: Date.now()
    });
  }

  getComplexity() {
    return {
      time: 'O((n-m+1)m)',
      space: 'O(1)',
      description: 'n = text length, m = pattern length'
    };
  }
}

window.NaiveStringMatch = NaiveStringMatch;
(() => {
  "use strict";

  class NaiveStringEngine {
    constructor(text, pattern) {
      this.text = typeof text === "string" ? text : "";
      this.pattern = typeof pattern === "string" ? pattern : "";
      this.steps = [];
      this.matches = [];
    }

    setInput(text, pattern) {
      this.text = typeof text === "string" ? text : "";
      this.pattern = typeof pattern === "string" ? pattern : "";
    }

    search() {
      this.steps = [];
      this.matches = [];

      const n = this.text.length;
      const m = this.pattern.length;

      if (m === 0) {
        for (let i = 0; i <= n; i += 1) {
          this.matches.push(i);
          this.pushStep({
            type: "FOUND",
            textIndex: i,
            patternIndex: 0,
            matchStartIndex: i,
            description: "Empty pattern matches at index " + i + "."
          });
        }
        return this.matches.slice();
      }

      if (m > n) {
        this.pushStep({
          type: "DONE",
          textIndex: -1,
          patternIndex: -1,
          matchStartIndex: null,
          description: "Pattern is longer than text; no matches possible."
        });
        return [];
      }

      for (let start = 0; start <= n - m; start += 1) {
        let matched = true;
        for (let offset = 0; offset < m; offset += 1) {
          const textIndex = start + offset;
          this.pushStep({
            type: "COMPARE",
            textIndex,
            patternIndex: offset,
            matchStartIndex: start,
            description:
              "Compare text[" +
              textIndex +
              "]='" +
              this.text[textIndex] +
              "' with pattern[" +
              offset +
              "]='" +
              this.pattern[offset] +
              "'."
          });

          if (this.text[textIndex] !== this.pattern[offset]) {
            matched = false;
            this.pushStep({
              type: "MISMATCH",
              textIndex,
              patternIndex: offset,
              matchStartIndex: start,
              description: "Mismatch at text index " + textIndex + "; shift start to " + (start + 1) + "."
            });
            break;
          }
        }

        if (matched) {
          this.matches.push(start);
          this.pushStep({
            type: "FOUND",
            textIndex: start + m - 1,
            patternIndex: m - 1,
            matchStartIndex: start,
            description: "Pattern found at index " + start + "."
          });
        }
      }

      this.pushStep({
        type: "DONE",
        textIndex: n - 1,
        patternIndex: m - 1,
        matchStartIndex: null,
        description:
          this.matches.length > 0
            ? "Search complete with " + this.matches.length + " match(es)."
            : "Search complete. No matches found."
      });

      return this.matches.slice();
    }

    pushStep({ type, textIndex, patternIndex, matchStartIndex, description }) {
      this.steps.push({
        type,
        textIndex,
        patternIndex,
        matchStartIndex,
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
    module.exports = { NaiveStringEngine };
  }

  if (typeof window !== "undefined") {
    window.NaiveStringEngine = NaiveStringEngine;
  }
})();
