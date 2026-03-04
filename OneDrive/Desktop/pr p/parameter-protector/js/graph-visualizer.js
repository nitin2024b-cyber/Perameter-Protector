(() => {
  const runButton = document.querySelector("[data-run-graph]");
  const typeSelect = document.querySelector("[data-graph-type]");
  const output = document.querySelector("[data-graph-log]");
  const nodes = [...document.querySelectorAll("[data-node]")];

  if (!runButton || !typeSelect || !output || nodes.length === 0) return;

  const graph = {
    A: ["B", "C"],
    B: ["A", "D", "E"],
    C: ["A", "F"],
    D: ["B"],
    E: ["B", "F"],
    F: ["C", "E"]
  };

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const resetVisual = () => {
    nodes.forEach((node) => {
      node.style.background = "#fff";
      node.style.borderColor = "#c6d3cc";
      node.style.color = "#15211e";
    });
  };

  const visit = (label) => {
    const node = nodes.find((n) => n.dataset.node === label);
    if (node) {
      node.style.background = "#0b8f70";
      node.style.borderColor = "#0b8f70";
      node.style.color = "#f7fff8";
      node.style.animation = "pulseSoft 600ms ease";
      setTimeout(() => {
        node.style.animation = "";
      }, 640);
    }
  };

  const bfs = async (start) => {
    const queue = [start];
    const seen = new Set([start]);
    const order = [];

    while (queue.length > 0) {
      const current = queue.shift();
      order.push(current);
      visit(current);
      output.textContent = `BFS visiting: ${order.join(" -> ")}`;
      await sleep(520);

      for (const neighbor of graph[current]) {
        if (!seen.has(neighbor)) {
          seen.add(neighbor);
          queue.push(neighbor);
        }
      }
    }
  };

  const dfs = async (start) => {
    const stack = [start];
    const seen = new Set();
    const order = [];

    while (stack.length > 0) {
      const current = stack.pop();
      if (seen.has(current)) continue;

      seen.add(current);
      order.push(current);
      visit(current);
      output.textContent = `DFS visiting: ${order.join(" -> ")}`;
      await sleep(520);

      const neighbors = [...graph[current]].reverse();
      for (const neighbor of neighbors) {
        if (!seen.has(neighbor)) {
          stack.push(neighbor);
        }
      }
    }
  };

  runButton.addEventListener("click", async () => {
    runButton.disabled = true;
    resetVisual();
    output.textContent = "Starting traversal from A...";

    if (typeSelect.value === "dfs") {
      await dfs("A");
      output.textContent += " | done";
    } else {
      await bfs("A");
      output.textContent += " | done";
    }

    runButton.disabled = false;
  });
})();
