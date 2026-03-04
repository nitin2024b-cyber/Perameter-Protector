// String Algorithm - Rabin-Karp Hashing
class RabinKarp {
  constructor(text, pattern) {
    this.text = text;
    this.pattern = pattern;
    this.matches = [];
    this.steps = [];
    this.base = 256;
    this.prime = 101;
  }

  computeHash(str) {
    let hash = 0;
    let pow = 1;

    for (let i = str.length - 1; i >= 0; i--) {
      hash = (hash + str.charCodeAt(i) * pow) % this.prime;
      pow = (pow * this.base) % this.prime;
    }

    return hash;
  }

  search() {
    const n = this.text.length;
    const m = this.pattern.length;

    if (m > n) {
      this.recordStep('Pattern longer than text', -1);
      return [];
    }

    const patternHash = this.computeHash(this.pattern);
    let textHash = this.computeHash(this.text.substring(0, m));

    let pow = 1;
    for (let i = 0; i < m - 1; i++) {
      pow = (pow * this.base) % this.prime;
    }

    for (let i = 0; i <= n - m; i++) {
      if (patternHash === textHash) {
        if (this.text.substring(i, i + m) === this.pattern) {
          this.matches.push(i);
          this.recordStep(`Found match at index ${i}`, i);
        } else {
          this.recordStep(`Hash match but text mismatch at index ${i}`, i);
        }
      }

      if (i < n - m) {
        textHash = (this.base * (textHash - this.text.charCodeAt(i) * pow) + this.text.charCodeAt(i + m)) % this.prime;
        if (textHash < 0) textHash += this.prime;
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
      time: 'O(n + m)',
      space: 'O(1)',
      description: 'Rolling hash for efficient matching'
    };
  }
}

window.RabinKarp = RabinKarp;
(() => {
  "use strict";

  class RabinKarpEngine {
    constructor(text, pattern, options = {}) {
      this.text = typeof text === "string" ? text : "";
      this.pattern = typeof pattern === "string" ? pattern : "";
      this.base = Number.isFinite(options.base) ? options.base : 256;
      this.mod = Number.isFinite(options.mod) ? options.mod : 1000000007;
      this.steps = [];
      this.matches = [];
    }

    setInput(text, pattern) {
      this.text = typeof text === "string" ? text : "";
      this.pattern = typeof pattern === "string" ? pattern : "";
    }

    charCode(char) {
      return (char || "").charCodeAt(0) || 0;
    }

    computeHash(str, length) {
      let hash = 0;
      for (let i = 0; i < length; i += 1) {
        hash = (hash * this.base + this.charCode(str[i])) % this.mod;
      }
      return hash;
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
            windowStart: i,
            textHash: 0,
            patternHash: 0,
            description: "Empty pattern matches at index " + i + "."
          });
        }
        return this.matches.slice();
      }

      if (m > n) {
        this.pushStep({
          type: "DONE",
          windowStart: 0,
          textHash: null,
          patternHash: null,
          description: "Pattern is longer than text; no matches possible."
        });
        return [];
      }

      let highestPower = 1;
      for (let i = 1; i <= m - 1; i += 1) {
        highestPower = (highestPower * this.base) % this.mod;
      }

      const patternHash = this.computeHash(this.pattern, m);
      let windowHash = this.computeHash(this.text, m);

      this.pushStep({
        type: "HASH_INIT",
        windowStart: 0,
        textHash: windowHash,
        patternHash,
        description: "Computed initial hashes for pattern and first text window."
      });

      for (let start = 0; start <= n - m; start += 1) {
        this.pushStep({
          type: "HASH_COMPARE",
          windowStart: start,
          textHash: windowHash,
          patternHash,
          description:
            "Compare pattern hash " +
            patternHash +
            " with text window hash " +
            windowHash +
            " at start " +
            start +
            "."
        });

        if (windowHash === patternHash) {
          let verified = true;
          for (let offset = 0; offset < m; offset += 1) {
            const textChar = this.text[start + offset];
            const patternChar = this.pattern[offset];
            this.pushStep({
              type: "VERIFY",
              windowStart: start,
              textHash: windowHash,
              patternHash,
              description:
                "Hash collision/equality check: compare text[" +
                (start + offset) +
                "]='" +
                textChar +
                "' with pattern[" +
                offset +
                "]='" +
                patternChar +
                "'."
            });
            if (textChar !== patternChar) {
              verified = false;
              this.pushStep({
                type: "FALSE_POSITIVE",
                windowStart: start,
                textHash: windowHash,
                patternHash,
                description: "Hash matched but characters differed. False positive window."
              });
              break;
            }
          }

          if (verified) {
            this.matches.push(start);
            this.pushStep({
              type: "FOUND",
              windowStart: start,
              textHash: windowHash,
              patternHash,
              description: "Pattern found at index " + start + "."
            });
          }
        }

        if (start < n - m) {
          const outgoing = this.charCode(this.text[start]);
          const incoming = this.charCode(this.text[start + m]);

          windowHash =
            (this.base * (windowHash - outgoing * highestPower) + incoming) % this.mod;
          if (windowHash < 0) windowHash += this.mod;

          this.pushStep({
            type: "ROLL",
            windowStart: start + 1,
            textHash: windowHash,
            patternHash,
            description:
              "Rolled hash to next window: remove '" +
              this.text[start] +
              "', add '" +
              this.text[start + m] +
              "'."
          });
        }
      }

      this.pushStep({
        type: "DONE",
        windowStart: n - m,
        textHash: null,
        patternHash,
        description:
          this.matches.length > 0
            ? "Search complete with " + this.matches.length + " match(es)."
            : "Search complete. No matches found."
      });

      return this.matches.slice();
    }

    pushStep({ type, windowStart, textHash, patternHash, description }) {
      this.steps.push({
        type,
        windowStart,
        textHash,
        patternHash,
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
    module.exports = { RabinKarpEngine };
  }

  if (typeof window !== "undefined") {
    window.RabinKarpEngine = RabinKarpEngine;
  }
})();
