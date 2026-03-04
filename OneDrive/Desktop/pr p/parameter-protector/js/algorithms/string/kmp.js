(() => {
  "use strict";

  class KMPEngine {
    constructor(text, pattern) {
      this.text = typeof text === "string" ? text : "";
      this.pattern = typeof pattern === "string" ? pattern : "";
      this.failureTable = [];
      this.steps = [];
      this.matches = [];
    }

    buildFailureTable() {
      this.failureTable = Array(this.pattern.length).fill(0);

      if (this.pattern.length === 0) {
        this.steps.push(
          this.makeStep({
            type: "SHIFT",
            textIndex: -1,
            patternIndex: -1,
            matchStartIndex: null,
            description: "Pattern is empty. Failure table is empty.",
            textRange: [-1, -1],
            patternRange: [-1, -1]
          })
        );
        return this.failureTable.slice();
      }

      let i = 0;
      let j = 1;

      while (j < this.pattern.length) {
        this.steps.push(
          this.makeStep({
            type: "COMPARE",
            textIndex: -1,
            patternIndex: j,
            matchStartIndex: null,
            description:
              "Compare pattern[" +
              i +
              "]='" +
              this.pattern[i] +
              "' with pattern[" +
              j +
              "]='" +
              this.pattern[j] +
              "' for failure table.",
            textRange: [-1, -1],
            patternRange: [i, j]
          })
        );

        if (this.pattern[i] === this.pattern[j]) {
          this.failureTable[j] = i + 1;
          this.steps.push(
            this.makeStep({
              type: "MATCH",
              textIndex: -1,
              patternIndex: j,
              matchStartIndex: null,
              description:
                "Match in failure table. table[" +
                j +
                "] = " +
                (i + 1) +
                ".",
              textRange: [-1, -1],
              patternRange: [0, j]
            })
          );
          i += 1;
          j += 1;
        } else if (i > 0) {
          const oldI = i;
          i = this.failureTable[i - 1];
          this.steps.push(
            this.makeStep({
              type: "SHIFT",
              textIndex: -1,
              patternIndex: j,
              matchStartIndex: null,
              description:
                "Mismatch in failure table with i>0. Shift i from " +
                oldI +
                " to table[" +
                (oldI - 1) +
                "] = " +
                i +
                ".",
              textRange: [-1, -1],
              patternRange: [0, j]
            })
          );
        } else {
          this.failureTable[j] = 0;
          this.steps.push(
            this.makeStep({
              type: "MISMATCH",
              textIndex: -1,
              patternIndex: j,
              matchStartIndex: null,
              description:
                "Mismatch in failure table with i=0. table[" +
                j +
                "] = 0.",
              textRange: [-1, -1],
              patternRange: [0, j]
            })
          );
          j += 1;
        }
      }

      return this.failureTable.slice();
    }

    search() {
      this.steps = [];
      this.matches = [];

      if (this.pattern.length === 0) {
        this.failureTable = [];
        for (let index = 0; index <= this.text.length; index += 1) {
          this.matches.push(index);
          this.steps.push(
            this.makeStep({
              type: "FOUND",
              textIndex: index,
              patternIndex: 0,
              matchStartIndex: index,
              description: "Empty pattern matches at index " + index + ".",
              textRange: [index, index],
              patternRange: [-1, -1]
            })
          );
        }
        return this.matches.slice();
      }

      this.buildFailureTable();

      let i = 0;
      let j = 0;

      while (i < this.text.length) {
        this.steps.push(
          this.makeStep({
            type: "COMPARE",
            textIndex: i,
            patternIndex: j,
            matchStartIndex: j > 0 ? i - j : null,
            description:
              "Compare text[" +
              i +
              "]='" +
              this.text[i] +
              "' with pattern[" +
              j +
              "]='" +
              this.pattern[j] +
              "'.",
            textRange: [i, i],
            patternRange: [j, j]
          })
        );

        if (this.text[i] === this.pattern[j]) {
          i += 1;
          j += 1;

          this.steps.push(
            this.makeStep({
              type: "MATCH",
              textIndex: i - 1,
              patternIndex: j - 1,
              matchStartIndex: i - j,
              description:
                "Characters match. Advance to text index " +
                i +
                " and pattern index " +
                j +
                ".",
              textRange: [i - j, i - 1],
              patternRange: [0, j - 1]
            })
          );

          if (j === this.pattern.length) {
            const matchStart = i - j;
            this.matches.push(matchStart);
            this.steps.push(
              this.makeStep({
                type: "FOUND",
                textIndex: i - 1,
                patternIndex: j - 1,
                matchStartIndex: matchStart,
                description: "Pattern found at text index " + matchStart + ".",
                textRange: [matchStart, matchStart + this.pattern.length - 1],
                patternRange: [0, this.pattern.length - 1]
              })
            );

            const oldJ = j;
            j = this.failureTable[j - 1];
            this.steps.push(
              this.makeStep({
                type: "SHIFT",
                textIndex: i,
                patternIndex: j,
                matchStartIndex: i - j,
                description:
                  "After match, shift pattern index from " +
                  oldJ +
                  " to failureTable[" +
                  (oldJ - 1) +
                  "] = " +
                  j +
                  ".",
                textRange: [i - j, i - 1],
                patternRange: [0, Math.max(0, j - 1)]
              })
            );
          }
        } else if (i < this.text.length) {
          this.steps.push(
            this.makeStep({
              type: "MISMATCH",
              textIndex: i,
              patternIndex: j,
              matchStartIndex: j > 0 ? i - j : null,
              description:
                "Mismatch at text[" +
                i +
                "] and pattern[" +
                j +
                "].",
              textRange: [i, i],
              patternRange: [j, j]
            })
          );

          if (j !== 0) {
            const oldJ = j;
            j = this.failureTable[j - 1];
            this.steps.push(
              this.makeStep({
                type: "SHIFT",
                textIndex: i,
                patternIndex: j,
                matchStartIndex: i - j,
                description:
                  "Use failure table: shift pattern index from " +
                  oldJ +
                  " to " +
                  j +
                  ".",
                textRange: [i, i],
                patternRange: [0, Math.max(0, j - 1)]
              })
            );
          } else {
            const oldI = i;
            i += 1;
            this.steps.push(
              this.makeStep({
                type: "SHIFT",
                textIndex: i,
                patternIndex: j,
                matchStartIndex: null,
                description:
                  "Pattern index is 0, move text index from " +
                  oldI +
                  " to " +
                  i +
                  ".",
                textRange: [i, i],
                patternRange: [0, 0]
              })
            );
          }
        }
      }

      return this.matches.slice();
    }

    getMatches() {
      return this.matches.slice();
    }

    getTotalSteps() {
      return this.steps.length;
    }

    getEfficiencyVsNaive() {
      const kmpSteps = this.steps.filter(
        (step) => step.type === "COMPARE" && typeof step.textIndex === "number" && step.textIndex >= 0
      ).length;
      const naiveSteps = this.calculateNaiveComparisons();
      return {
        kmpSteps,
        naiveSteps,
        savedSteps: naiveSteps - kmpSteps
      };
    }

    calculateNaiveComparisons() {
      const n = this.text.length;
      const m = this.pattern.length;
      if (m === 0) return n + 1;
      if (n === 0 || m > n) return 0;

      let comparisons = 0;
      for (let start = 0; start <= n - m; start += 1) {
        for (let offset = 0; offset < m; offset += 1) {
          comparisons += 1;
          if (this.text[start + offset] !== this.pattern[offset]) {
            break;
          }
        }
      }
      return comparisons;
    }

    makeStep({
      type,
      textIndex,
      patternIndex,
      matchStartIndex,
      description,
      textRange,
      patternRange
    }) {
      return {
        type,
        textIndex,
        patternIndex,
        matchStartIndex,
        failureTableState: this.failureTable.slice(),
        description,
        highlightRanges: {
          text: textRange,
          pattern: patternRange
        }
      };
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { KMPEngine };
  }

  if (typeof window !== "undefined") {
    window.KMPEngine = KMPEngine;
  }
})();
