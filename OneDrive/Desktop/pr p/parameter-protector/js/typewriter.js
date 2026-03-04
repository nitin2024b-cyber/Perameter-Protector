(() => {
  const target = document.querySelector("[data-typewriter]");
  if (!target) return;

  const phrases = [
    "Defensive parameter checking",
    "Live algorithm instrumentation",
    "Readable complexity traces"
  ];

  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const loop = () => {
    const current = phrases[phraseIndex];
    if (!deleting) {
      charIndex += 1;
      target.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        deleting = true;
        setTimeout(loop, 1200);
        return;
      }
    } else {
      charIndex -= 1;
      target.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
      }
    }

    setTimeout(loop, deleting ? 40 : 70);
  };

  loop();
})();
