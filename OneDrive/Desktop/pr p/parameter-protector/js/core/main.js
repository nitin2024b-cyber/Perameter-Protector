(() => {
  const root = document.documentElement;
  const body = document.body;

  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    const themeIcon = qs("[data-theme-icon]");
    if (themeIcon) {
      themeIcon.textContent = theme === "light" ? "☀️" : "🌙";
    }
    try {
      localStorage.setItem("pp-theme", theme);
    } catch (_err) {
      // no-op
    }
  }

  function initThemeToggle() {
    let savedTheme = "dark";
    try {
      savedTheme = localStorage.getItem("pp-theme") || "dark";
    } catch (_err) {
      savedTheme = "dark";
    }

    setTheme(savedTheme === "light" ? "light" : "dark");

    const toggle = qs("[data-theme-toggle]");
    if (!toggle) return;

    toggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      setTheme(next);
    });
  }

  function initNavbarScroll() {
    const header = qs(".site-header");
    if (!header) return;

    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 8);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function initSearchOverlay() {
    const overlay = qs("#searchOverlay");
    const openBtn = qs("[data-search-open]");
    const closeBtns = qsa("[data-search-close]");
    if (!overlay || !openBtn) return;

    const input = qs('input[type="search"]', overlay);

    const setOpen = (open) => {
      overlay.hidden = !open;
      body.classList.toggle("no-scroll", open);
      if (open && input) {
        setTimeout(() => input.focus(), 30);
      }
    };

    openBtn.addEventListener("click", () => setOpen(true));
    closeBtns.forEach((btn) => btn.addEventListener("click", () => setOpen(false)));

    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    });
  }

  function initDropdowns() {
    const groups = qsa(".nav-group");
    if (!groups.length) return;

    const desktopDefaultRoutes = {
      algorithms: "graph-algorithms.html",
      visualize: "playground.html",
      research: "research.html",
      learn: "docs.html",
      project: "timeline.html"
    };

    const getDesktopRoute = (group, trigger) => {
      const explicit = trigger.getAttribute("data-nav-target") || group.getAttribute("data-nav-target");
      if (explicit) return explicit;

      const label = (trigger.textContent || "")
        .toLowerCase()
        .replace(/\s+/g, " ")
        .trim();

      for (const [key, route] of Object.entries(desktopDefaultRoutes)) {
        if (label.startsWith(key)) return route;
      }

      const firstLink = qs(".mega-panel a[href]", group);
      return firstLink ? firstLink.getAttribute("href") : null;
    };

    const closeAllGroups = (except = null) => {
      groups.forEach((group) => {
        if (except && group === except) return;
        group.classList.remove("open");
        const trigger = qs(".nav-trigger", group);
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      });
    };

    groups.forEach((group) => {
      const trigger = qs(".nav-trigger", group);
      if (!trigger) return;

      trigger.addEventListener("click", (event) => {
        const hasPanel = !!qs(".mega-panel", group);
        const isDesktop = window.innerWidth > 1024;
        const canHover = window.matchMedia("(hover: hover)").matches;
        const isOpen = group.classList.contains("open");

        if (isDesktop && hasPanel && canHover) {
          const route = getDesktopRoute(group, trigger);
          if (route) {
            window.location.href = route;
            return;
          }
        }

        event.preventDefault();
        const willOpen = !isOpen;
        closeAllGroups(group);
        group.classList.toggle("open", willOpen);
        trigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
      });

      trigger.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        trigger.click();
      });

      qsa("a", group).forEach((link) => {
        link.addEventListener("click", () => closeAllGroups());
      });
    });

    document.addEventListener("click", (event) => {
      if (event.target.closest(".nav-group")) return;
      closeAllGroups();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeAllGroups();
      }
    });
  }

  function initNotifications() {
    const buttons = qsa(".bell-btn");
    if (!buttons.length) return;

    const seenKey = "pp-notifications-seen-v1";
    const dots = qsa(".notify-dot");
    let activeButton = null;

    const panel = document.createElement("aside");
    panel.className = "notify-panel glass-card";
    panel.hidden = true;
    panel.innerHTML = `
      <div class="notify-panel-head">
        <strong>Notifications</strong>
        <button type="button" class="notify-close" data-notify-close aria-label="Close notifications">×</button>
      </div>
      <ul class="notify-list">
        <li>
          <a href="changelog.html">
            <span class="notify-tag">Update</span>
            Latest release notes are available in the changelog.
          </a>
        </li>
        <li>
          <a href="benchmark.html">
            <span class="notify-tag">Benchmark</span>
            New benchmark cards and chart rendering are now active.
          </a>
        </li>
        <li>
          <a href="team.html">
            <span class="notify-tag">Project</span>
            Meet the contributors and ownership details on the team page.
          </a>
        </li>
      </ul>
    `;
    document.body.appendChild(panel);

    const closeBtn = qs("[data-notify-close]", panel);

    const markSeen = () => {
      dots.forEach((dot) => {
        dot.style.display = "none";
      });
      try {
        localStorage.setItem(seenKey, "1");
      } catch (_err) {
        // no-op
      }
    };

    try {
      if (localStorage.getItem(seenKey) === "1") {
        dots.forEach((dot) => {
          dot.style.display = "none";
        });
      }
    } catch (_err) {
      // no-op
    }

    const positionPanel = () => {
      if (!activeButton) return;
      const rect = activeButton.getBoundingClientRect();
      const width = panel.offsetWidth || 320;
      const top = rect.bottom + window.scrollY + 10;
      const left = Math.min(
        window.scrollX + window.innerWidth - width - 12,
        Math.max(12, rect.right + window.scrollX - width)
      );
      panel.style.top = `${top}px`;
      panel.style.left = `${left}px`;
    };

    const setOpen = (open, button = null) => {
      panel.hidden = !open;
      if (!open) {
        activeButton = null;
        return;
      }

      activeButton = button || activeButton || buttons[0];
      markSeen();
      positionPanel();
    };

    buttons.forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();

        const sameButton = activeButton === button;
        const willOpen = panel.hidden || !sameButton;
        setOpen(willOpen, button);
      });
    });

    closeBtn?.addEventListener("click", () => setOpen(false));

    panel.addEventListener("click", (event) => {
      event.stopPropagation();
    });

    document.addEventListener("click", (event) => {
      if (event.target.closest(".bell-btn")) return;
      if (!panel.hidden) setOpen(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false);
    });

    window.addEventListener("resize", () => {
      if (!panel.hidden) positionPanel();
    });
  }

  function initMobileMenu() {
    const menu = qs("#mobileMenu");
    const openBtn = qs("[data-mobile-toggle]");
    const closeBtn = qs("[data-mobile-close]");
    if (!menu || !openBtn || !closeBtn) return;

    const setOpen = (open) => {
      menu.hidden = !open;
      openBtn.setAttribute("aria-expanded", open ? "true" : "false");
      body.classList.toggle("no-scroll", open);
    };

    openBtn.addEventListener("click", () => setOpen(menu.hidden));
    closeBtn.addEventListener("click", () => setOpen(false));
    qsa("a", menu).forEach((link) => link.addEventListener("click", () => setOpen(false)));

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    });
  }

  function initTypewriter() {
    const target = qs("[data-typewriter-target]");
    if (!target) return;

    const phrases = [
      "BFS Algorithm",
      "KMP Pattern Matching",
      "Dijkstra's Shortest Path",
      "Aho-Corasick Engine",
      "Rabin-Karp Hashing"
    ];

    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const tick = () => {
      const phrase = phrases[phraseIndex];

      if (deleting) {
        charIndex -= 1;
      } else {
        charIndex += 1;
      }

      target.textContent = phrase.slice(0, charIndex);

      if (!deleting && charIndex === phrase.length) {
        deleting = true;
        setTimeout(tick, 1100);
        return;
      }

      if (deleting && charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
      }

      setTimeout(tick, deleting ? 45 : 72);
    };

    tick();
  }

  function initCounters() {
    const nodes = qsa("[data-counter]");
    if (!nodes.length) return;

    const animate = (node) => {
      const target = Number(node.dataset.counter || 0);
      const suffix = node.dataset.suffix || "";
      const duration = 950;
      const start = performance.now();

      const frame = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        node.textContent = `${Math.round(target * eased)}${suffix}`;

        if (progress < 1) {
          requestAnimationFrame(frame);
        }
      };

      requestAnimationFrame(frame);
    };

    const observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animate(entry.target);
          instance.unobserve(entry.target);
        });
      },
      { threshold: 0.45 }
    );

    nodes.forEach((node) => observer.observe(node));
  }

  function initMobileTickerMarquee() {
    const track = qs(".ticker-track");
    if (!track) return;

    const originalItems = qsa(".ticker-item", track).filter((item) => !item.hasAttribute("data-clone"));
    if (!originalItems.length) return;

    const setupMarquee = () => {
      const isMobile = window.innerWidth <= 768;

      if (isMobile && !track.classList.contains("marquee-enabled")) {
        originalItems.forEach((item) => {
          const clone = item.cloneNode(true);
          clone.setAttribute("data-clone", "true");
          clone.setAttribute("aria-hidden", "true");
          const sourceValues = qsa(".ticker-value", item);
          const cloneValues = qsa(".ticker-value", clone);
          cloneValues.forEach((valueNode, index) => {
            if (sourceValues[index]) {
              valueNode.textContent = sourceValues[index].textContent;
            }
          });
          track.appendChild(clone);
        });
        track.classList.add("marquee-enabled");
      }

      if (!isMobile && track.classList.contains("marquee-enabled")) {
        qsa('[data-clone="true"]', track).forEach((clone) => clone.remove());
        track.classList.remove("marquee-enabled");
      }
    };

    setupMarquee();
    window.addEventListener("resize", setupMarquee);
  }

  function initComplexityChart() {
    const chart = qs("#complexityChart");
    if (!chart) return;

    const observer = new IntersectionObserver(
      (entries, instance) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          chart.classList.add("in-view");
          instance.disconnect();
        });
      },
      { threshold: 0.35 }
    );

    observer.observe(chart);
  }

  function initButtonRipple() {
    qsa(".btn-ripple").forEach((button) => {
      button.addEventListener("click", (event) => {
        const rect = button.getBoundingClientRect();
        const ripple = document.createElement("span");
        const size = Math.max(rect.width, rect.height);
        ripple.className = "ripple";
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
        button.appendChild(ripple);
        setTimeout(() => ripple.remove(), 550);
      });
    });
  }

  function initHeroParticles() {
    const canvas = qs("#heroParticles");
    const hero = qs(".hero");
    if (!canvas || !hero) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const points = [];
    let width = 0;
    let height = 0;

    const getNodeCount = () => (window.innerWidth < 768 ? 80 : 120);

    const resize = () => {
      const ratio = Math.max(1, window.devicePixelRatio || 1);
      width = hero.clientWidth;
      height = hero.clientHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      seed();
    };

    const seed = () => {
      points.length = 0;
      const count = getNodeCount();

      for (let i = 0; i < count; i += 1) {
        points.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.7 + 0.5
        });
      }
    };

    const render = () => {
      context.clearRect(0, 0, width, height);

      points.forEach((point) => {
        point.x += point.vx;
        point.y += point.vy;

        if (point.x <= 0 || point.x >= width) point.vx *= -1;
        if (point.y <= 0 || point.y >= height) point.vy *= -1;

        context.beginPath();
        context.arc(point.x, point.y, point.r, 0, Math.PI * 2);
        context.fillStyle = "rgba(34, 211, 238, 0.75)";
        context.fill();
      });

      for (let i = 0; i < points.length; i += 1) {
        for (let j = i + 1; j < points.length; j += 1) {
          const a = points[i];
          const b = points[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.hypot(dx, dy);

          if (distance > 130) continue;
          const alpha = (130 - distance) / 130;

          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.strokeStyle = `rgba(34, 211, 238, ${alpha * 0.35})`;
          context.lineWidth = 1;
          context.stroke();
        }
      }

      requestAnimationFrame(render);
    };

    resize();
    render();
    window.addEventListener("resize", resize);
  }

  function initMiniGraph(canvasId, activeColor) {
    const canvas = qs(`#${canvasId}`);
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let nodePulse = 0;
    let edgeIndex = 0;

    const nodes = [
      [0.14, 0.2],
      [0.32, 0.35],
      [0.2, 0.62],
      [0.42, 0.7],
      [0.58, 0.47],
      [0.75, 0.26],
      [0.84, 0.56],
      [0.64, 0.8]
    ];

    const edges = [
      [0, 1], [0, 2], [1, 2], [1, 4], [2, 3], [3, 4], [4, 5], [4, 6], [3, 7], [6, 7]
    ];

    const bfsOrder = [0, 1, 2, 4, 3, 5, 6, 7];

    const resize = () => {
      const ratio = Math.max(1, window.devicePixelRatio || 1);
      width = canvas.clientWidth || canvas.width;
      height = canvas.clientHeight || canvas.height;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const toPoint = ([x, y]) => ({ x: x * width, y: y * height });

    const draw = () => {
      nodePulse += 0.02;
      if (nodePulse > Math.PI * 2) nodePulse = 0;

      context.clearRect(0, 0, width, height);

      edges.forEach((edge, index) => {
        const a = toPoint(nodes[edge[0]]);
        const b = toPoint(nodes[edge[1]]);
        const active = index <= edgeIndex;

        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.strokeStyle = active ? activeColor : "rgba(148, 163, 184, 0.35)";
        context.lineWidth = active ? 2 : 1;
        context.stroke();
      });

      nodes.forEach((node, index) => {
        const point = toPoint(node);
        const active = bfsOrder.indexOf(index) <= edgeIndex % bfsOrder.length;

        context.beginPath();
        context.arc(point.x, point.y, active ? 4 + Math.sin(nodePulse) : 3.2, 0, Math.PI * 2);
        context.fillStyle = active ? activeColor : "rgba(148, 163, 184, 0.8)";
        context.fill();
      });

      edgeIndex = (edgeIndex + 0.02) % edges.length;
      requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
  }

  function initAlgorithmMiniCanvases() {
    const canvases = qsa(".mini-preview-canvas");
    if (!canvases.length) return;

    canvases.forEach((canvas, index) => {
      const context = canvas.getContext("2d");
      if (!context) return;

      const seed = index * 0.77;
      let phase = 0;
      let width = 0;
      let height = 0;

      const resize = () => {
        const ratio = Math.max(1, window.devicePixelRatio || 1);
        width = canvas.clientWidth || 120;
        height = canvas.clientHeight || 44;
        canvas.width = Math.floor(width * ratio);
        canvas.height = Math.floor(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
      };

      const render = () => {
        phase += 0.09;
        context.clearRect(0, 0, width, height);

        const bars = 5;
        const gap = 5;
        const barWidth = (width - gap * (bars + 1)) / bars;

        for (let i = 0; i < bars; i += 1) {
          const t = phase + seed + i * 0.6;
          const amplitude = (Math.sin(t) + 1) / 2;
          const barHeight = 10 + amplitude * (height - 14);
          const x = gap + i * (barWidth + gap);
          const y = height - barHeight;

          const gradient = context.createLinearGradient(x, y, x, height);
          gradient.addColorStop(0, "rgba(34, 211, 238, 0.95)");
          gradient.addColorStop(1, "rgba(139, 92, 246, 0.92)");

          context.fillStyle = gradient;
          context.fillRect(x, y, barWidth, barHeight);
        }

        requestAnimationFrame(render);
      };

      resize();
      render();
      window.addEventListener("resize", resize);
    });
  }

  initThemeToggle();
  initNavbarScroll();
  initSearchOverlay();
  initDropdowns();
  initNotifications();
  initMobileMenu();
  initTypewriter();
  initMobileTickerMarquee();
  initCounters();
  initComplexityChart();
  initButtonRipple();
  initHeroParticles();
  initMiniGraph("miniGraphCanvas", "rgba(34, 211, 238, 0.95)");
  initMiniGraph("liveGraphCanvas", "rgba(139, 92, 246, 0.95)");
  initAlgorithmMiniCanvases();
})();
