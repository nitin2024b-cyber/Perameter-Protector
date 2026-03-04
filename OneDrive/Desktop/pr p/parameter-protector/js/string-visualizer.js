(() => {
  const patternInput = document.querySelector("[data-pattern]");
  const textInput = document.querySelector("[data-text]");
  const runButton = document.querySelector("[data-run-string]");
  const output = document.querySelector("[data-string-log]");

  if (!patternInput || !textInput || !runButton || !output) return;

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const runNaive = async () => {
    const pattern = patternInput.value.trim();
    const text = textInput.value.trim();

    if (!pattern || !text) {
      output.textContent = "Enter both text and pattern.";
      return;
    }

    const hits = [];
    for (let i = 0; i <= text.length - pattern.length; i += 1) {
      let ok = true;
      for (let j = 0; j < pattern.length; j += 1) {
        if (text[i + j] !== pattern[j]) {
          ok = false;
          break;
        }
      }

      output.textContent = `Checking window [${i}, ${i + pattern.length - 1}]...`;
      await sleep(340);

      if (ok) {
        hits.push(i);
        output.textContent = `Match at index ${i}`;
        await sleep(340);
      }
    }

    output.textContent = hits.length
      ? `Done. Match indices: ${hits.join(", ")}`
      : "Done. No matches found.";
  };

  runButton.addEventListener("click", async () => {
    runButton.disabled = true;
    await runNaive();
    runButton.disabled = false;
  });
})();
