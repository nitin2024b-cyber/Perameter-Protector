// Feature - Export functionality
class ExportManager {
  constructor() {
    this.data = null;
  }

  setData(data) {
    this.data = data;
  }

  exportJSON() {
    if (!this.data) return;

    const json = JSON.stringify(this.data, null, 2);
    this.downloadFile(json, 'data.json', 'application/json');
  }

  exportCSV(data = this.data) {
    if (!data) return;

    if (Array.isArray(data) && data[0]) {
      const headers = Object.keys(data[0]);
      let csv = headers.join(',') + '\n';

      for (const row of data) {
        csv += headers.map(header => {
          const value = row[header];
          return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
        }).join(',') + '\n';
      }

      this.downloadFile(csv, 'data.csv', 'text/csv');
    }
  }

  exportPDF(title = 'Document') {
    if (!this.data) return;

    console.warn('PDF export requires external library');
    this.downloadFile(JSON.stringify(this.data), `${title}.json`, 'application/json');
  }

  exportXML(rootName = 'root') {
    if (!this.data) return;

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += this.objectToXML(this.data, rootName);

    this.downloadFile(xml, 'data.xml', 'application/xml');
  }

  objectToXML(obj, nodeName) {
    let xml = `<${nodeName}>`;

    if (Array.isArray(obj)) {
      for (const item of obj) {
        xml += this.objectToXML(item, 'item');
      }
    } else if (typeof obj === 'object') {
      for (const [key, value] of Object.entries(obj)) {
        if (typeof value === 'object') {
          xml += this.objectToXML(value, key);
        } else {
          xml += `<${key}>${this.escapeXML(String(value))}</${key}>`;
        }
      }
    } else {
      xml += this.escapeXML(String(obj));
    }

    xml += `</${nodeName}>`;
    return xml;
  }

  escapeXML(str) {
    return str.replace(/[<>&'"]/g, (c) => ({
      '<': '&lt;',
      '>': '&gt;',
      '&': '&amp;',
      "'": '&apos;',
      '"': '&quot;'
    }[c]));
  }

  exportMarkdown(data = this.data) {
    if (!data) return;

    const md = JSON.stringify(data, null, 2);
    this.downloadFile('```json\n' + md + '\n```', 'data.md', 'text/markdown');
  }

  exportHTML(title = 'Export') {
    if (!this.data) return;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <title>${title}</title>
  <style>
    body { font-family: monospace; background: #030712; color: #f8fafc; padding: 20px; }
    pre { background: #0d1117; padding: 15px; border-radius: 8px; }
  </style>
</head>
<body>
  <h1>${title}</h1>
  <pre>${JSON.stringify(this.data, null, 2)}</pre>
</body>
</html>
    `;

    this.downloadFile(html, 'export.html', 'text/html');
  }

  downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
  }
}

window.ExportManager = new ExportManager();
(() => {
  "use strict";

  class ExportController {
    downloadBlob(blob, filename) {
      if (typeof document === "undefined") return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename || "export.txt";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    downloadText(text, filename = "export.txt") {
      const blob = new Blob([String(text)], { type: "text/plain;charset=utf-8" });
      this.downloadBlob(blob, filename);
    }

    downloadJson(data, filename = "export.json") {
      const content = JSON.stringify(data, null, 2);
      const blob = new Blob([content], { type: "application/json;charset=utf-8" });
      this.downloadBlob(blob, filename);
    }

    downloadCsv(rows, filename = "export.csv") {
      const csv = (rows || [])
        .map((row) =>
          (Array.isArray(row) ? row : [row])
            .map((cell) => {
              const value = cell == null ? "" : String(cell);
              if (value.includes(",") || value.includes("\"") || value.includes("\n")) {
                return "\"" + value.replace(/\"/g, "\"\"") + "\"";
              }
              return value;
            })
            .join(",")
        )
        .join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      this.downloadBlob(blob, filename);
    }

    exportCanvasPng(canvas, filename = "export.png") {
      if (!canvas || typeof canvas.toBlob !== "function") {
        throw new Error("ExportController.exportCanvasPng: canvas with toBlob is required.");
      }
      canvas.toBlob((blob) => {
        if (!blob) return;
        this.downloadBlob(blob, filename);
      }, "image/png");
    }

    bindDefaultButtons() {
      if (typeof document === "undefined") return;

      const exportLogBtn = document.getElementById("exportLogBtn");
      if (exportLogBtn && exportLogBtn.dataset.ppExportBound !== "true") {
        exportLogBtn.dataset.ppExportBound = "true";
        exportLogBtn.addEventListener("click", () => {
          const logContainer = document.getElementById("logConsole");
          const text = logContainer ? logContainer.textContent || "" : "";
          this.downloadText(text.trim() || "No log data.", "visualizer-log.txt");
        });
      }

      const exportPngBtn = document.getElementById("exportPngBtn");
      if (exportPngBtn && exportPngBtn.dataset.ppExportBound !== "true") {
        exportPngBtn.dataset.ppExportBound = "true";
        exportPngBtn.addEventListener("click", () => {
          const canvas =
            document.querySelector("canvas[data-export-canvas]") ||
            document.getElementById("graphCanvas") ||
            document.querySelector("canvas");
          if (!canvas) return;
          this.exportCanvasPng(canvas, "visualization.png");
        });
      }

      document.querySelectorAll("[data-export-json]").forEach((button) => {
        if (button.dataset.ppExportBound === "true") return;
        button.dataset.ppExportBound = "true";
        button.addEventListener("click", () => {
          const payload = button.dataset.exportPayload
            ? JSON.parse(button.dataset.exportPayload)
            : {};
          const filename = button.dataset.exportFilename || "export.json";
          this.downloadJson(payload, filename);
        });
      });

      document.querySelectorAll("[data-export-csv]").forEach((button) => {
        if (button.dataset.ppExportBound === "true") return;
        button.dataset.ppExportBound = "true";
        button.addEventListener("click", () => {
          const rows = button.dataset.exportRows ? JSON.parse(button.dataset.exportRows) : [];
          const filename = button.dataset.exportFilename || "export.csv";
          this.downloadCsv(rows, filename);
        });
      });
    }
  }

  const exportController = new ExportController();

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => exportController.bindDefaultButtons());
    } else {
      exportController.bindDefaultButtons();
    }
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { ExportController, exportController };
  }

  if (typeof window !== "undefined") {
    window.ExportController = ExportController;
    window.ppExport = exportController;
  }
})();
