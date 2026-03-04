// String Algorithm - Z-Algorithm
class ZAlgorithm {
  constructor(text, pattern) {
    this.text = text;
    this.pattern = pattern;
    this.matches = [];
    this.steps = [];
    this.zArray = [];
  }

  computeZ() {
    const s = this.pattern + '$' + this.text;
    const n = s.length;
    this.zArray = new Array(n).fill(0);
    let left = 0,
      right = 0;

    for (let i = 1; i < n;  i++) {
      if (i > right) {
        left = right = i;
        while (right < n && s[right] === s[right - left]) {
          right++;
        }
        this.zArray[i] = right - left;
        right--;
      } else {
        const k = i - left;
        if (this.zArray[k] < right - i + 1) {
          this.zArray[i] = this.zArray[k];
        } else {
          left = i;
          while (right < n && s[right] === s[right - left]) {
            right++;
          }
          this.zArray[i] = right - left;
          right--;
        }
      }
    }

    this.recordStep('Computed Z-array');
  }

  search() {
    const n = this.text.length;
    const m = this.pattern.length;

    if (m > n) {
      this.recordStep('Pattern longer than text', -1);
      return [];
    }

    this.computeZ();
    const patternLen = this.pattern.length;

    for (let i = patternLen + 1; i < this.zArray.length; i++) {
      if (this.zArray[i] === patternLen) {
        const textIndex = i - patternLen - 1;
        this.matches.push(textIndex);
        this.recordStep(`Found match at index ${textIndex}`, textIndex);
      }
    }

    return this.matches;
  }

  recordStep(description, index) {
    this.steps.push({
      description,
      index,
      matches: [...this.matches],
      zArray: [...this.zArray],
      timestamp: Date.now()
    });
  }

  getComplexity() {
    return {
      time: 'O(n + m)',
      space: 'O(n + m)',
      description: 'Linear pattern matching algorithm'
    };
  }
}

window.ZAlgorithm = ZAlgorithm;
(() => {
  "use strict";

  class ZAlgorithmEngine {
    constructor(text, pattern) {
      this.text = typeof text === "string" ? text : "";
      this.pattern = typeof pattern === "string" ? pattern : "";
      this.combined = "";
      this.zArray = [];
      this.matches = [];
      this.steps = [];
    }

    setInput(text, pattern) {
      this.text = typeof text === "string" ? text : "";
      this.pattern = typeof pattern === "string" ? pattern : "";
    }

    buildZArray(input) {
      const n = input.length;
      const z = Array(n).fill(0);
      let left = 0;
      let right = 0;

      for (let i = 1; i < n; i += 1) {
        if (i <= right) {
          z[i] = Math.min(right - i + 1, z[i - left]);
        }

        while (i + z[i] < n && input[z[i]] === input[i + z[i]]) {
          z[i] += 1;
          this.pushStep({
            type: "EXPAND",
            index: i,
            left,
            right,
            zValue: z[i],
            description:
              "Extend Z-box at i=" + i + ": match '" + input[z[i] - 1] + "' with '" + input[i + z[i] - 1] + "'."
          });
        }

        if (i + z[i] - 1 > right) {
          left = i;
          right = i + z[i] - 1;
          this.pushStep({
            type: "BOX_UPDATE",
            index: i,
            left,
            right,
            zValue: z[i],
            description:
              "Update active Z-box to [" + left + ", " + right + "] after processing i=" + i + "."
          });
        } else {
          this.pushStep({
            type: "BOX_KEEP",
            index: i,
            left,
            right,
            zValue: z[i],
            description: "Keep existing Z-box while processing i=" + i + "."
          });
        }
      }

      return z;
    }

    search() {
      this.steps = [];
      this.matches = [];
      this.zArray = [];
      this.combined = "";

      if (this.pattern.length === 0) {
        for (let i = 0; i <= this.text.length; i += 1) {
          this.matches.push(i);
          this.pushStep({
            type: "FOUND",
            index: i,
            left: -1,
            right: -1,
            zValue: 0,
            description: "Empty pattern matches at index " + i + "."
          });
        }
        return this.matches.slice();
      }

      const separator = this.findSafeSeparator();
      this.combined = this.pattern + separator + this.text;
      this.zArray = this.buildZArray(this.combined);

      const patternLength = this.pattern.length;
      for (let i = patternLength + 1; i < this.combined.length; i += 1) {
        if (this.zArray[i] >= patternLength) {
          const matchIndex = i - patternLength - 1;
          this.matches.push(matchIndex);
          this.pushStep({
            type: "FOUND",
            index: i,
            left: -1,
            right: -1,
            zValue: this.zArray[i],
            description: "Pattern found at index " + matchIndex + " in text."
          });
        }
      }

      this.pushStep({
        type: "DONE",
        index: this.combined.length - 1,
        left: -1,
        right: -1,
        zValue: 0,
        description:
          this.matches.length > 0
            ? "Search complete with " + this.matches.length + " match(es)."
            : "Search complete. No matches found."
      });

      return this.matches.slice();
    }

    findSafeSeparator() {
      const candidates = ["$", "#", "|", "~", "^", "%", "@"];
      for (const candidate of candidates) {
        if (!this.pattern.includes(candidate) && !this.text.includes(candidate)) {
          return candidate;
        }
      }
      return "\u0001";
    }

    pushStep({ type, index, left, right, zValue, description }) {
      this.steps.push({
        type,
        index,
        left,
        right,
        zValue,
        zArrayState: this.zArray.slice(),
        description
      });
    }

    getSteps() {
      return this.steps.slice();
    }

    getMatches() {
      return this.matches.slice();
    }

    getZArray() {
      return this.zArray.slice();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { ZAlgorithmEngine };
  }

  if (typeof window !== "undefined") {
    window.ZAlgorithmEngine = ZAlgorithmEngine;
  }
})();
