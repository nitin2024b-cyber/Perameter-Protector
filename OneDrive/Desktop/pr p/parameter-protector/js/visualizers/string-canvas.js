// Visualizer - String Canvas for text pattern visualization
class StringCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;
    this.text = '';
    this.pattern = '';
    this.matches = [];
    this.highlighted = new Set();
    this.fontSize = 16;
    this.lineHeight = this.fontSize + 8;
    this.charWidth = this.fontSize * 0.6;
  }

  setText(text) {
    this.text = text;
  }

  setPattern(pattern) {
    this.pattern = pattern;
  }

  setMatches(matches) {
    this.matches = matches;
    this.highlighted = new Set(matches);
  }

  highlightRegion(start, length) {
    this.highlighted.add({ start, length });
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    const lines = this.text.split('\n');
    const charsPerLine = Math.floor((this.width - 20) / this.charWidth);

    let y = 30;
    let position = 0;

    for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
      const line = lines[lineIdx];

      for (let i = 0; i < line.length; i += charsPerLine) {
        const chunk = line.substring(i, i + charsPerLine);
        this.drawTextLine(chunk, position, 10, y);

        position += chunk.length;
        y += this.lineHeight;

        if (y > this.height - 30) break;
      }

      if (y > this.height - 30) break;
    }
  }

  drawTextLine(text, startPosition, x, y) {
    this.ctx.font = `${this.fontSize}px monospace`;
    this.ctx.fillStyle = 'rgba(248, 250, 252, 0.8)';

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const charX = x + i * this.charWidth;
      const index = startPosition + i;

      // Check if character is in a match
      let isMatched = false;
      for (const match of this.matches) {
        if (index >= match && index < match + this.pattern.length) {
          isMatched = true;
          break;
        }
      }

      // Draw background
      if (isMatched) {
        this.ctx.fillStyle = 'rgba(0, 245, 255, 0.3)';
        this.ctx.fillRect(charX, y - this.fontSize + 2, this.charWidth, this.fontSize);
        this.ctx.fillStyle = 'rgba(0, 245, 255, 1)';
      } else {
        this.ctx.fillStyle = 'rgba(248, 250, 252, 0.8)';
      }

      // Draw text
      this.ctx.fillText(char, charX, y);
    }
  }

  drawComparison(textPos, patternPos) {
    const x = 10;
    let y = 30;

    this.ctx.fillStyle = 'rgba(248, 250, 252, 0.8)';
    this.ctx.font = '12px monospace';

    this.ctx.fillText('Text:    ' + this.text, x, y);
    y += 25;

    this.ctx.fillText('Pattern: ' + this.pattern, x, y);
    y += 25;

    if (textPos !== undefined) {
      this.ctx.fillStyle = 'rgba(0, 245, 255, 0.8)';
      this.ctx.fillText('Position: ' + textPos, x, y);
    }
  }
}

window.StringCanvas = StringCanvas;
(() => {
  "use strict";

  class StringCanvas {
    constructor(canvas, options = {}) {
      if (!canvas || typeof canvas.getContext !== "function") {
        throw new Error("StringCanvas: canvas is required.");
      }
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      if (!this.ctx) throw new Error("StringCanvas: unable to create 2D context.");

      this.font = options.font || "13px 'JetBrains Mono', monospace";
      this.boxHeight = Number.isFinite(options.boxHeight) ? options.boxHeight : 34;
      this.gap = Number.isFinite(options.gap) ? options.gap : 6;
      this.padding = Number.isFinite(options.padding) ? options.padding : 16;

      this.text = "";
      this.pattern = "";
      this.state = {
        textIndex: -1,
        patternIndex: -1,
        matchStartIndex: -1,
        matches: []
      };

      this.width = 1;
      this.height = 1;
      this.dpr = 1;

      this.resize();
      if (typeof window !== "undefined") {
        window.addEventListener("resize", () => this.resize());
      }
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.width = Math.max(1, rect.width || this.canvas.width || 1);
      this.height = Math.max(1, rect.height || this.canvas.height || 1);
      this.dpr = Math.max(1, window.devicePixelRatio || 1);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = this.width + "px";
      this.canvas.style.height = this.height + "px";
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.render();
    }

    setInput(text, pattern) {
      this.text = typeof text === "string" ? text : "";
      this.pattern = typeof pattern === "string" ? pattern : "";
      this.render();
    }

    setState(step = {}) {
      this.state = {
        textIndex: Number.isFinite(step.textIndex) ? step.textIndex : -1,
        patternIndex: Number.isFinite(step.patternIndex) ? step.patternIndex : -1,
        matchStartIndex: Number.isFinite(step.matchStartIndex) ? step.matchStartIndex : -1,
        matches: Array.isArray(step.matches) ? step.matches : this.state.matches
      };
      this.render();
    }

    drawCharRow(label, content, y, highlightFn) {
      this.ctx.font = this.font;
      this.ctx.textAlign = "center";
      this.ctx.textBaseline = "middle";

      const count = Math.max(content.length, 1);
      const available = this.width - this.padding * 2;
      const cellWidth = Math.min(44, Math.max(22, available / count - this.gap));
      const step = cellWidth + this.gap;
      const startX = this.padding + (available - (step * count - this.gap)) / 2;

      this.ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
      this.ctx.textAlign = "left";
      this.ctx.fillText(label, this.padding, y - this.boxHeight / 2 - 12);
      this.ctx.textAlign = "center";

      for (let i = 0; i < count; i += 1) {
        const x = startX + i * step;
        const isHighlighted = highlightFn(i);
        const isMatch = this.state.matches.some((start) => i >= start && i < start + this.pattern.length);

        this.ctx.fillStyle = isHighlighted
          ? "rgba(34, 211, 238, 0.25)"
          : isMatch
            ? "rgba(52, 211, 153, 0.2)"
            : "rgba(15, 23, 42, 0.6)";
        this.ctx.strokeStyle = isHighlighted
          ? "rgba(34, 211, 238, 0.9)"
          : isMatch
            ? "rgba(52, 211, 153, 0.8)"
            : "rgba(148, 163, 184, 0.5)";
        this.ctx.lineWidth = 1.2;

        this.ctx.beginPath();
        this.roundedRect(x, y, cellWidth, this.boxHeight, 8);
        this.ctx.fill();
        this.ctx.stroke();

        this.ctx.fillStyle = "#e2ebfb";
        const char = content[i] || "";
        this.ctx.fillText(char, x + cellWidth / 2, y + this.boxHeight / 2);
      }
    }

    roundedRect(x, y, width, height, radius) {
      const r = Math.max(0, Math.min(radius, width / 2, height / 2));
      if (typeof this.ctx.roundRect === "function") {
        this.ctx.roundRect(x, y, width, height, r);
        return;
      }
      this.ctx.moveTo(x + r, y);
      this.ctx.lineTo(x + width - r, y);
      this.ctx.quadraticCurveTo(x + width, y, x + width, y + r);
      this.ctx.lineTo(x + width, y + height - r);
      this.ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
      this.ctx.lineTo(x + r, y + height);
      this.ctx.quadraticCurveTo(x, y + height, x, y + height - r);
      this.ctx.lineTo(x, y + r);
      this.ctx.quadraticCurveTo(x, y, x + r, y);
    }

    render() {
      this.ctx.clearRect(0, 0, this.width, this.height);

      const textY = this.padding + 28;
      const patternY = textY + this.boxHeight + 44;

      this.drawCharRow("Text", this.text, textY, (index) => index === this.state.textIndex);

      const patternOffset = this.state.matchStartIndex >= 0 ? this.state.matchStartIndex : 0;
      const shiftedPattern = " ".repeat(Math.max(0, patternOffset)) + this.pattern;
      this.drawCharRow(
        "Pattern",
        shiftedPattern,
        patternY,
        (index) => {
          if (this.state.patternIndex < 0 || this.state.matchStartIndex < 0) return false;
          return index === this.state.matchStartIndex + this.state.patternIndex;
        }
      );
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { StringCanvas };
  }

  if (typeof window !== "undefined") {
    window.StringCanvas = StringCanvas;
  }
})();
