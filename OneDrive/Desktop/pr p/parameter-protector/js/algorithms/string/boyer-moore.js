// String Algorithm - Boyer-Moore String Matching
class BoyerMoore {
  constructor(text, pattern) {
    this.text = text;
    this.pattern = pattern;
    this.matches = [];
    this.steps = [];
    this.alphabet = this.buildAlphabet();
  }

  buildAlphabet() {
    const alphabet = new Map();
    for (let i = 0; i < this.pattern.length; i++) {
      alphabet.set(this.pattern[i], this.pattern.length - i - 1);
    }
    return alphabet;
  }

  search() {
    const n = this.text.length;
    const m = this.pattern.length;

    if (m > n) {
      this.recordStep('Pattern longer than text', -1);
      return [];
    }

    let i = m - 1;
    let j = m - 1;
    let compares = 0;

    while (i < n) {
      compares++;
      if (this.text[i] === this.pattern[j]) {
        if (j === 0) {
          this.matches.push(i);
          this.recordStep(`Found match at index ${i}`, i);
          i += m;
          j = m - 1;
        } else {
          i--;
          j--;
        }
      } else {
        const shift = this.alphabet.get(this.text[i]) || m;
        i += Math.max(1, m - j - 1, shift);
        j = m - 1;
        this.recordStep(`Bad character shift at index ${i}`, i);
      }
    }

    this.recordStep(`Search complete: ${this.matches.length} matches found`, -1);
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
      time: 'O(n/m) to O(n+m)',
      space: 'O(k)',
      description: 'k = alphabet size. Efficient for larger patterns'
    };
  }
}

window.BoyerMoore = BoyerMoore;
(() => {
  "use strict";

  class BoyerMooreEngine {
    constructor(text, pattern) {
      this.text = typeof text === "string" ? text : "";
      this.pattern = typeof pattern === "string" ? pattern : "";
      this.badCharTable = new Map();
      this.steps = [];
      this.matches = [];
    }

    setInput(text, pattern) {
      this.text = typeof text === "string" ? text : "";
      this.pattern = typeof pattern === "string" ? pattern : "";
    }

    buildBadCharacterTable() {
      this.badCharTable = new Map();
      for (let i = 0; i < this.pattern.length; i += 1) {
        this.badCharTable.set(this.pattern[i], i);
      }
      return new Map(this.badCharTable);
    }

    search() {
      this.steps = [];
      this.matches = [];
      this.buildBadCharacterTable();

      const n = this.text.length;
      const m = this.pattern.length;

      if (m === 0) {
        for (let i = 0; i <= n; i += 1) {
          this.matches.push(i);
          this.pushStep({
            type: "FOUND",
            shift: i,
            textIndex: i,
            patternIndex: 0,
            description: "Empty pattern matches at index " + i + "."
          });
        }
        return this.matches.slice();
      }

      if (m > n) {
        this.pushStep({
          type: "DONE",
          shift: 0,
          textIndex: -1,
          patternIndex: -1,
          description: "Pattern is longer than text; no matches possible."
        });
        return [];
      }

      let shift = 0;
      while (shift <= n - m) {
        let j = m - 1;

        while (j >= 0 && this.pattern[j] === this.text[shift + j]) {
          this.pushStep({
            type: "MATCH",
            shift,
            textIndex: shift + j,
            patternIndex: j,
            description:
              "Match at text[" +
              (shift + j) +
              "]='" +
              this.text[shift + j] +
              "' and pattern[" +
              j +
              "]."
          });
          j -= 1;
        }

        if (j < 0) {
          this.matches.push(shift);
          this.pushStep({
            type: "FOUND",
            shift,
            textIndex: shift,
            patternIndex: 0,
            description: "Pattern found at index " + shift + "."
          });

          if (shift + m < n) {
            const nextChar = this.text[shift + m];
            const lastPos = this.badCharTable.has(nextChar)
              ? this.badCharTable.get(nextChar)
              : -1;
            const jump = Math.max(1, m - lastPos);
            shift += jump;
            this.pushStep({
              type: "SHIFT",
              shift,
              textIndex: shift,
              patternIndex: 0,
              description: "Shift after match by " + jump + " using next character heuristic."
            });
          } else {
            shift += 1;
          }
        } else {
          const textChar = this.text[shift + j];
          const lastPos = this.badCharTable.has(textChar)
            ? this.badCharTable.get(textChar)
            : -1;
          const jump = Math.max(1, j - lastPos);

          this.pushStep({
            type: "MISMATCH",
            shift,
            textIndex: shift + j,
            patternIndex: j,
            description:
              "Mismatch at text[" +
              (shift + j) +
              "]='" +
              textChar +
              "' and pattern[" +
              j +
              "]='" +
              this.pattern[j] +
              "'. Jump by " +
              jump +
              "."
          });

          shift += jump;
          this.pushStep({
            type: "SHIFT",
            shift,
            textIndex: shift,
            patternIndex: j,
            description: "Apply bad character rule and shift pattern to index " + shift + "."
          });
        }
      }

      this.pushStep({
        type: "DONE",
        shift,
        textIndex: n - 1,
        patternIndex: m - 1,
        description:
          this.matches.length > 0
            ? "Search complete with " + this.matches.length + " match(es)."
            : "Search complete. No matches found."
      });

      return this.matches.slice();
    }

    getBadCharacterTable() {
      const table = {};
      for (const [char, index] of this.badCharTable.entries()) {
        table[char] = index;
      }
      return table;
    }

    pushStep({ type, shift, textIndex, patternIndex, description }) {
      this.steps.push({
        type,
        shift,
        textIndex,
        patternIndex,
        badCharTable: this.getBadCharacterTable(),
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
    module.exports = { BoyerMooreEngine };
  }

  if (typeof window !== "undefined") {
    window.BoyerMooreEngine = BoyerMooreEngine;
  }
})();
