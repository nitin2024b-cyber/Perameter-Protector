(() => {
  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const demoStorageKey = "pp-demo-preset";

  const studies = Array.isArray(window.PP_CASE_STUDIES) ? window.PP_CASE_STUDIES : [];

  function cardMarkup(study, index) {
    const demoHref = `demo.html?case=${encodeURIComponent(study.id)}`;
    const sectionId = `caseStudyBody${index + 1}`;
    const buttonId = `caseStudyToggle${index + 1}`;

    return `
      <article class="case-study-card glass-card" id="study-${study.id}">
        <button
          class="case-study-toggle"
          id="${buttonId}"
          type="button"
          aria-expanded="false"
          aria-controls="${sectionId}"
        >
          <span class="case-study-head">
            <span class="industry-chip">
              <span class="industry-icon" aria-hidden="true">${study.industryIcon}</span>
              <span class="industry-tag">${study.industryTag}</span>
            </span>
            <strong>${study.title}</strong>
          </span>
          <span class="toggle-mark" aria-hidden="true">+</span>
        </button>

        <div class="case-study-body" id="${sectionId}" role="region" aria-labelledby="${buttonId}" hidden>
          <div class="case-study-content">
            <div class="case-detail-row">
              <h3>Problem Description</h3>
              <p>${study.problem}</p>
            </div>
            <div class="case-detail-row">
              <h3>Algorithm(s) Used + Why They Fit</h3>
              <p>${study.algorithmsWhy}</p>
            </div>
            <div class="case-detail-row">
              <h3>Implementation Approach</h3>
              <p>${study.implementation}</p>
            </div>
            <div class="case-detail-row">
              <h3>Performance Impact</h3>
              <p class="impact-pill">${study.impact}</p>
            </div>
            <div class="case-detail-row">
              <h3>Real Companies Using This Approach</h3>
              <p>${study.companies}</p>
            </div>
            <div class="case-actions">
              <a
                class="btn btn-mini demo-preset-link"
                href="${demoHref}"
                data-case-id="${study.id}"
                aria-label="Open demo preset for ${study.title}"
              >
                Open Demo Preset
              </a>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderCaseStudies() {
    const mount = qs("#caseStudyGrid");
    if (!mount || !studies.length) return;

    mount.innerHTML = studies.map((study, index) => cardMarkup(study, index)).join("");
  }

  function animateOpen(panel) {
    panel.hidden = false;
    panel.style.height = "0px";
    const targetHeight = panel.scrollHeight;

    requestAnimationFrame(() => {
      panel.style.height = `${targetHeight}px`;
    });

    const onTransitionEnd = () => {
      panel.style.height = "auto";
      panel.removeEventListener("transitionend", onTransitionEnd);
    };

    panel.addEventListener("transitionend", onTransitionEnd);
  }

  function animateClose(panel) {
    if (panel.hidden) return;
    panel.style.height = `${panel.scrollHeight}px`;

    requestAnimationFrame(() => {
      panel.style.height = "0px";
    });

    const onTransitionEnd = () => {
      panel.hidden = true;
      panel.removeEventListener("transitionend", onTransitionEnd);
    };

    panel.addEventListener("transitionend", onTransitionEnd);
  }

  function initAccordions() {
    const toggles = qsa(".case-study-toggle");
    if (!toggles.length) return;

    toggles.forEach((toggle) => {
      const panelId = toggle.getAttribute("aria-controls");
      if (!panelId) return;
      const panel = qs(`#${panelId}`);
      if (!panel) return;

      toggle.addEventListener("click", () => {
        const card = toggle.closest(".case-study-card");
        const mark = qs(".toggle-mark", toggle);
        const expanded = toggle.getAttribute("aria-expanded") === "true";

        if (expanded) {
          toggle.setAttribute("aria-expanded", "false");
          if (card) card.classList.remove("open");
          if (mark) mark.textContent = "+";
          animateClose(panel);
          return;
        }

        toggle.setAttribute("aria-expanded", "true");
        if (card) card.classList.add("open");
        if (mark) mark.textContent = "-";
        animateOpen(panel);
      });
    });
  }

  function persistPreset(study) {
    const payload = {
      source: "case-studies",
      caseId: study.id,
      title: study.title,
      timestamp: new Date().toISOString(),
      preset: study.preset
    };

    try {
      localStorage.setItem(demoStorageKey, JSON.stringify(payload));
    } catch (_err) {
      // best effort persistence only
    }
  }

  function attachCardDemoLinks() {
    qsa(".demo-preset-link").forEach((link) => {
      link.addEventListener("click", (event) => {
        const caseId = link.dataset.caseId || "";
        const study = studies.find((item) => item.id === caseId);
        if (!study) return;
        persistPreset(study);
        if (!link.href) return;
        event.preventDefault();
        window.location.href = link.href;
      });
    });
  }

  function populateInteractiveSelect() {
    const select = qs("#caseStudySelect");
    if (!select || !studies.length) return;

    select.innerHTML = studies
      .map((study) => `<option value="${study.id}">${study.title}</option>`)
      .join("");
  }

  function updateInteractivePreview(caseId) {
    const study = studies.find((item) => item.id === caseId);
    if (!study) return;

    const titleNode = qs("#interactiveCaseTitle");
    const algorithmNode = qs("#interactiveAlgorithmInfo");
    const impactNode = qs("#interactiveImpact");

    if (titleNode) titleNode.textContent = study.title;
    if (algorithmNode) algorithmNode.textContent = study.algorithmsWhy;
    if (impactNode) impactNode.textContent = study.impact;
  }

  function initInteractiveSection() {
    const select = qs("#caseStudySelect");
    const runButton = qs("#runCaseStudyBtn");
    if (!select || !runButton || !studies.length) return;

    select.addEventListener("change", () => {
      updateInteractivePreview(select.value);
    });

    runButton.addEventListener("click", () => {
      const caseId = select.value;
      const study = studies.find((item) => item.id === caseId);
      if (!study) return;

      persistPreset(study);
      window.location.href = `demo.html?case=${encodeURIComponent(caseId)}&source=case-studies`;
    });

    updateInteractivePreview(studies[0].id);
  }

  renderCaseStudies();
  initAccordions();
  attachCardDemoLinks();
  populateInteractiveSelect();
  initInteractiveSection();
})();
