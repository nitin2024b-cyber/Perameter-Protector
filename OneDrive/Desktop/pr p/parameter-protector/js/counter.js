(() => {
  const counters = [...document.querySelectorAll("[data-counter]")];
  if (counters.length === 0) return;

  const animateCounter = (node) => {
    const target = Number(node.dataset.counter || 0);
    const duration = Number(node.dataset.duration || 1100);
    const start = performance.now();

    const tick = (now) => {
      const ratio = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - ratio, 3);
      node.textContent = Math.floor(target * eased).toString();

      if (ratio < 1) {
        requestAnimationFrame(tick);
      } else {
        node.textContent = target.toString();
      }
    };

    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.35 }
  );

  counters.forEach((node) => observer.observe(node));
})();
