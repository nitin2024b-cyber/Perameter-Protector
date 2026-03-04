(() => {
  const questions = Array.isArray(window.PP_QUIZ_QUESTIONS) ? window.PP_QUIZ_QUESTIONS : [];
  if (!questions.length) return;

  const leaderboardKey = "pp-quiz-leaderboard-v1";
  const topicToCategory = {
    graph: "Graph Algorithms",
    string: "String Matching",
    complexity: "Complexity",
    applications: "Applications"
  };

  const qs = (selector, scope = document) => scope.querySelector(selector);
  const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const nodes = {
    setupScreen: qs("#quizSetupScreen"),
    playScreen: qs("#quizPlayScreen"),
    resultScreen: qs("#quizResultScreen"),
    startQuizBtn: qs("#startQuizBtn"),
    setupNotice: qs("#setupNotice"),
    topicRow: qs("#topicChipRow"),
    difficultyRow: qs("#difficultyChipRow"),
    countRow: qs("#countChipRow"),
    timerRow: qs("#timerChipRow"),
    progressLabel: qs("#progressLabel"),
    progressFill: qs("#progressFill"),
    timerWrap: qs("#timerWrap"),
    timerText: qs("#timerText"),
    timerCircle: qs("#timerCircle"),
    questionText: qs("#questionText"),
    questionCode: qs("#questionCode"),
    questionDiagram: qs("#questionDiagram"),
    optionList: qs("#optionList"),
    submitAnswerBtn: qs("#submitAnswerBtn"),
    nextQuestionBtn: qs("#nextQuestionBtn"),
    explanationBox: qs("#explanationBox"),
    explanationSummary: qs("#explanationSummary"),
    explanationText: qs("#explanationText"),
    scoreDonut: qs("#scoreDonut"),
    scorePercent: qs("#scorePercent"),
    gradeBadge: qs("#gradeBadge"),
    gradeDescription: qs("#gradeDescription"),
    correctCount: qs("#correctCount"),
    wrongCount: qs("#wrongCount"),
    skippedCount: qs("#skippedCount"),
    timeTaken: qs("#timeTaken"),
    bestCategory: qs("#bestCategory"),
    worstCategory: qs("#worstCategory"),
    reviewList: qs("#reviewList"),
    retryQuizBtn: qs("#retryQuizBtn"),
    shareScoreBtn: qs("#shareScoreBtn"),
    leaderboardName: qs("#leaderboardName"),
    saveScoreBtn: qs("#saveScoreBtn"),
    saveMessage: qs("#saveMessage"),
    leaderboardBody: qs("#leaderboardBody")
  };

  const state = {
    settings: {
      topics: ["all"],
      difficulty: "mixed",
      count: 20,
      timer: 0
    },
    session: null,
    timerInterval: null,
    hasSavedCurrentResult: false
  };

  function setActive(button, active) {
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  }

  function initSingleChoiceRow(row, dataAttr) {
    if (!row) return;
    const chips = qsa(".quiz-chip", row);
    if (!chips.length) return;

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        chips.forEach((item) => setActive(item, item === chip));
        state.settings[dataAttr] = dataAttr === "count" || dataAttr === "timer"
          ? Number(chip.dataset[dataAttr] || 0)
          : chip.dataset[dataAttr] || "";
      });
    });
  }

  function initTopicRow() {
    const row = nodes.topicRow;
    if (!row) return;

    const chips = qsa(".quiz-chip", row);
    const allChip = qs('[data-topic="all"]', row);
    const specificChips = chips.filter((chip) => chip !== allChip);

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const topic = chip.dataset.topic || "";
        if (topic === "all") {
          chips.forEach((item) => setActive(item, item === allChip));
          state.settings.topics = ["all"];
          return;
        }

        setActive(chip, !chip.classList.contains("active"));
        if (allChip) setActive(allChip, false);

        const activeSpecific = specificChips.filter((item) => item.classList.contains("active"));
        if (!activeSpecific.length && allChip) {
          setActive(allChip, true);
          state.settings.topics = ["all"];
          return;
        }

        state.settings.topics = activeSpecific.map((item) => item.dataset.topic || "").filter(Boolean);
      });
    });
  }

  function getCurrentSettings() {
    const topicAllActive = !!qs('#topicChipRow [data-topic="all"].active');
    const activeTopics = topicAllActive
      ? ["all"]
      : qsa("#topicChipRow .quiz-chip.active").map((chip) => chip.dataset.topic || "").filter(Boolean);

    const activeDifficulty = qs("#difficultyChipRow .quiz-chip.active");
    const activeCount = qs("#countChipRow .quiz-chip.active");
    const activeTimer = qs("#timerChipRow .quiz-chip.active");

    return {
      topics: activeTopics.length ? activeTopics : ["all"],
      difficulty: (activeDifficulty?.dataset.difficulty || "mixed"),
      count: Number(activeCount?.dataset.count || 20),
      timer: Number(activeTimer?.dataset.timer || 0)
    };
  }

  function shuffle(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function formatTime(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const min = Math.floor(total / 60);
    const sec = total % 60;
    return `${min}m ${String(sec).padStart(2, "0")}s`;
  }

  function getFilteredPool(settings) {
    const selectedCategories = settings.topics.includes("all")
      ? null
      : new Set(settings.topics.map((topic) => topicToCategory[topic]).filter(Boolean));

    return questions.filter((question) => {
      const topicMatch = !selectedCategories || selectedCategories.has(question.category);
      const difficultyMatch = settings.difficulty === "mixed" || question.difficulty === settings.difficulty;
      return topicMatch && difficultyMatch;
    });
  }

  function hideSetupNotice() {
    if (!nodes.setupNotice) return;
    nodes.setupNotice.hidden = true;
    nodes.setupNotice.textContent = "";
  }

  function showSetupNotice(message) {
    if (!nodes.setupNotice) return;
    nodes.setupNotice.hidden = false;
    nodes.setupNotice.textContent = message;
  }

  function switchScreen(screenName) {
    if (!nodes.setupScreen || !nodes.playScreen || !nodes.resultScreen) return;
    nodes.setupScreen.hidden = screenName !== "setup";
    nodes.playScreen.hidden = screenName !== "play";
    nodes.resultScreen.hidden = screenName !== "result";
  }

  function clearTimer() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
  }

  function resetQuestionVisualState() {
    if (nodes.explanationBox) {
      nodes.explanationBox.hidden = true;
      nodes.explanationBox.open = false;
    }
    if (nodes.explanationSummary) nodes.explanationSummary.textContent = "Why this is correct";
    if (nodes.explanationText) nodes.explanationText.textContent = "";
    if (nodes.submitAnswerBtn) nodes.submitAnswerBtn.hidden = false;
    if (nodes.nextQuestionBtn) nodes.nextQuestionBtn.hidden = true;
  }

  function renderOptions(question, submitted, selectedIndex) {
    if (!nodes.optionList) return;
    nodes.optionList.innerHTML = "";
    const letters = ["A", "B", "C", "D"];

    question.options.forEach((optionText, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option-btn";
      button.dataset.index = String(index);
      button.setAttribute("role", "option");
      button.setAttribute("aria-selected", selectedIndex === index ? "true" : "false");

      const letter = document.createElement("span");
      letter.className = "option-letter";
      letter.textContent = letters[index] || "?";

      const text = document.createElement("span");
      text.className = "option-text";
      text.textContent = optionText;

      const status = document.createElement("span");
      status.className = "option-status";

      button.append(letter, text, status);

      if (!submitted && selectedIndex === index) {
        button.classList.add("selected");
      }

      if (submitted) {
        const correctIndex = question.answer;
        button.disabled = true;
        if (selectedIndex === null && index === correctIndex) {
          button.classList.add("reveal-correct");
        } else if (selectedIndex === index && index === correctIndex) {
          button.classList.add("correct");
        } else if (selectedIndex === index && index !== correctIndex) {
          button.classList.add("wrong");
        } else if (index === correctIndex) {
          button.classList.add("reveal-correct");
        }
      } else {
        button.addEventListener("click", () => {
          const session = state.session;
          if (!session || session.submittedCurrent) return;
          session.selectedOption = index;
          qsa(".option-btn", nodes.optionList).forEach((opt) => {
            const isActive = Number(opt.dataset.index) === index;
            opt.classList.toggle("selected", isActive);
            opt.setAttribute("aria-selected", isActive ? "true" : "false");
          });
        });
      }

      nodes.optionList.appendChild(button);
    });
  }

  function renderQuestion() {
    const session = state.session;
    if (!session) return;

    const question = session.questions[session.currentIndex];
    if (!question) return;

    session.submittedCurrent = false;
    session.selectedOption = null;
    session.questionStartMs = Date.now();

    if (nodes.progressLabel) {
      nodes.progressLabel.textContent = `Question ${session.currentIndex + 1} of ${session.questions.length}`;
    }
    if (nodes.progressFill) {
      const progress = ((session.currentIndex) / session.questions.length) * 100;
      nodes.progressFill.style.width = `${progress}%`;
    }

    if (nodes.questionText) nodes.questionText.textContent = question.prompt;

    if (nodes.questionCode) {
      if (question.code) {
        nodes.questionCode.hidden = false;
        nodes.questionCode.textContent = question.code;
      } else {
        nodes.questionCode.hidden = true;
        nodes.questionCode.textContent = "";
      }
    }

    if (nodes.questionDiagram) {
      if (question.diagram) {
        nodes.questionDiagram.hidden = false;
        nodes.questionDiagram.textContent = question.diagram;
      } else {
        nodes.questionDiagram.hidden = true;
        nodes.questionDiagram.textContent = "";
      }
    }

    renderOptions(question, false, null);
    resetQuestionVisualState();
    startQuestionTimer();
  }

  function startQuestionTimer() {
    clearTimer();
    const session = state.session;
    if (!session) return;

    const seconds = session.settings.timer;
    if (!seconds) {
      if (nodes.timerWrap) nodes.timerWrap.hidden = true;
      return;
    }

    if (nodes.timerWrap) nodes.timerWrap.hidden = false;
    const totalMs = seconds * 1000;
    const started = Date.now();
    const circumference = 326.7;

    const tick = () => {
      const elapsed = Date.now() - started;
      const remaining = Math.max(0, totalMs - elapsed);
      const ratio = remaining / totalMs;
      const shownSeconds = Math.ceil(remaining / 1000);

      if (nodes.timerText) nodes.timerText.textContent = String(shownSeconds);
      if (nodes.timerCircle) nodes.timerCircle.style.strokeDashoffset = String(circumference * (1 - ratio));

      if (remaining <= 0) {
        clearTimer();
        submitCurrentAnswer(true);
      }
    };

    tick();
    state.timerInterval = setInterval(tick, 100);
  }

  function submitCurrentAnswer(timedOut = false) {
    const session = state.session;
    if (!session || session.submittedCurrent) return;
    const question = session.questions[session.currentIndex];
    if (!question) return;

    session.submittedCurrent = true;
    clearTimer();

    const selected = session.selectedOption;
    const correct = question.answer;
    const isSkipped = selected === null;
    const isCorrect = selected === correct;
    const timeSpentSec = (Date.now() - session.questionStartMs) / 1000;

    if (isSkipped) {
      session.skipped += 1;
    } else if (isCorrect) {
      session.correct += 1;
    } else {
      session.wrong += 1;
    }

    session.answers[session.currentIndex] = {
      questionId: question.id,
      category: question.category,
      prompt: question.prompt,
      selectedIndex: selected,
      correctIndex: correct,
      isCorrect,
      isSkipped,
      timeSpentSec,
      timedOut
    };

    renderOptions(question, true, selected);

    const letters = ["A", "B", "C", "D"];
    if (nodes.explanationSummary) {
      nodes.explanationSummary.textContent = `Why ${letters[correct] || "?"} is correct`;
    }
    if (nodes.explanationText) {
      nodes.explanationText.textContent = question.explanation || "";
    }
    if (nodes.explanationBox) nodes.explanationBox.hidden = false;

    if (nodes.submitAnswerBtn) nodes.submitAnswerBtn.hidden = true;
    if (nodes.nextQuestionBtn) {
      nodes.nextQuestionBtn.hidden = false;
      nodes.nextQuestionBtn.textContent = session.currentIndex === session.questions.length - 1 ? "VIEW RESULTS" : "NEXT ->";
    }

    if (nodes.progressFill) {
      const progress = ((session.currentIndex + 1) / session.questions.length) * 100;
      nodes.progressFill.style.width = `${progress}%`;
    }
  }

  function nextQuestion() {
    const session = state.session;
    if (!session || !session.submittedCurrent) return;

    if (session.currentIndex >= session.questions.length - 1) {
      finishQuiz();
      return;
    }

    session.currentIndex += 1;
    renderQuestion();
  }

  function getGrade(percent) {
    if (percent >= 90) return { label: "A", desc: "Excellent command of graph and string matching algorithms." };
    if (percent >= 75) return { label: "B", desc: "Strong understanding with minor conceptual gaps." };
    if (percent >= 60) return { label: "C", desc: "Moderate understanding; revise weaker topics." };
    return { label: "F", desc: "Fundamentals need reinforcement before advanced practice." };
  }

  function animateScoreDonut(targetPercent) {
    if (!nodes.scoreDonut || !nodes.scorePercent) return;
    const duration = 900;
    const start = performance.now();

    const frame = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const current = Math.round(targetPercent * progress);
      const angle = (current / 100) * 360;
      nodes.scoreDonut.style.setProperty("--score-angle", `${angle}deg`);
      nodes.scorePercent.textContent = `${current}%`;
      if (progress < 1) requestAnimationFrame(frame);
    };

    nodes.scoreDonut.style.setProperty("--score-angle", "0deg");
    nodes.scorePercent.textContent = "0%";
    requestAnimationFrame(frame);
  }

  function getCategoryPerformance(session) {
    const map = new Map();
    session.answers.forEach((answer, index) => {
      const category = session.questions[index].category;
      if (!map.has(category)) map.set(category, { total: 0, correct: 0 });
      const bucket = map.get(category);
      bucket.total += 1;
      if (answer && answer.isCorrect) bucket.correct += 1;
    });

    const entries = [...map.entries()].map(([category, stats]) => ({
      category,
      total: stats.total,
      correct: stats.correct,
      accuracy: stats.total ? Math.round((stats.correct / stats.total) * 100) : 0
    }));

    if (!entries.length) return { best: "-", worst: "-" };

    entries.sort((a, b) => b.accuracy - a.accuracy || b.total - a.total);
    const best = entries[0];
    const worst = [...entries].sort((a, b) => a.accuracy - b.accuracy || b.total - a.total)[0];

    return {
      best: `${best.category} (${best.accuracy}%)`,
      worst: `${worst.category} (${worst.accuracy}%)`
    };
  }

  function renderReview(session) {
    if (!nodes.reviewList) return;
    nodes.reviewList.innerHTML = "";
    const letters = ["A", "B", "C", "D"];

    session.questions.forEach((question, index) => {
      const answer = session.answers[index];
      const row = document.createElement("article");
      row.className = "review-item";

      const isSkipped = !answer || answer.isSkipped;
      const isCorrect = !!answer && answer.isCorrect;
      row.classList.add(isSkipped ? "skipped" : isCorrect ? "correct" : "wrong");

      const qText = document.createElement("p");
      qText.textContent = `Q${index + 1}. ${question.prompt}`;

      const yourAnswer = document.createElement("p");
      yourAnswer.textContent = `Your answer: ${
        isSkipped ? "Skipped" : `${letters[answer.selectedIndex]}. ${question.options[answer.selectedIndex]}`
      }`;

      const correctAnswer = document.createElement("p");
      correctAnswer.textContent = `Correct answer: ${letters[question.answer]}. ${question.options[question.answer]}`;

      const status = document.createElement("p");
      status.className = "review-status";
      status.textContent = isSkipped ? "Skipped" : isCorrect ? "Correct" : "Wrong";

      row.append(qText, yourAnswer, correctAnswer, status);
      nodes.reviewList.appendChild(row);
    });
  }

  function renderResults() {
    const session = state.session;
    if (!session) return;

    const total = session.questions.length;
    const percent = total ? Math.round((session.correct / total) * 100) : 0;
    const grade = getGrade(percent);
    const timeTakenSec = (Date.now() - session.startTimeMs) / 1000;
    const categorySummary = getCategoryPerformance(session);

    session.result = {
      percent,
      grade: grade.label,
      total,
      timeTakenSec
    };

    animateScoreDonut(percent);
    if (nodes.gradeBadge) nodes.gradeBadge.textContent = grade.label;
    if (nodes.gradeDescription) nodes.gradeDescription.textContent = grade.desc;
    if (nodes.correctCount) nodes.correctCount.textContent = String(session.correct);
    if (nodes.wrongCount) nodes.wrongCount.textContent = String(session.wrong);
    if (nodes.skippedCount) nodes.skippedCount.textContent = String(session.skipped);
    if (nodes.timeTaken) nodes.timeTaken.textContent = formatTime(timeTakenSec);
    if (nodes.bestCategory) nodes.bestCategory.textContent = categorySummary.best;
    if (nodes.worstCategory) nodes.worstCategory.textContent = categorySummary.worst;
    if (nodes.leaderboardName) nodes.leaderboardName.value = "";
    if (nodes.saveMessage) nodes.saveMessage.textContent = "";

    renderReview(session);
  }

  function finishQuiz() {
    clearTimer();
    switchScreen("result");
    renderResults();
  }

  function startQuiz(settings) {
    hideSetupNotice();
    const pool = getFilteredPool(settings);
    if (!pool.length) {
      showSetupNotice("No questions match these filters. Adjust topic or difficulty.");
      return;
    }

    const questionCount = Math.min(settings.count, pool.length);
    if (questionCount < settings.count) {
      showSetupNotice(`Only ${pool.length} questions available for this filter; starting with ${questionCount}.`);
    }

    const selectedQuestions = shuffle(pool).slice(0, questionCount);
    state.settings = settings;
    state.session = {
      settings: { ...settings },
      questions: selectedQuestions,
      currentIndex: 0,
      selectedOption: null,
      submittedCurrent: false,
      answers: [],
      correct: 0,
      wrong: 0,
      skipped: 0,
      startTimeMs: Date.now(),
      questionStartMs: Date.now(),
      result: null
    };
    state.hasSavedCurrentResult = false;

    switchScreen("play");
    renderQuestion();
  }

  function loadLeaderboard() {
    try {
      const raw = localStorage.getItem(leaderboardKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      return [];
    }
  }

  function saveLeaderboard(entries) {
    try {
      localStorage.setItem(leaderboardKey, JSON.stringify(entries));
    } catch (_err) {
      // no-op
    }
  }

  function renderLeaderboard() {
    if (!nodes.leaderboardBody) return;
    const entries = loadLeaderboard();
    nodes.leaderboardBody.innerHTML = "";

    if (!entries.length) {
      const row = document.createElement("tr");
      row.className = "leaderboard-empty";
      const cell = document.createElement("td");
      cell.colSpan = 5;
      cell.textContent = "No scores saved yet. Complete a quiz and save your result.";
      row.appendChild(cell);
      nodes.leaderboardBody.appendChild(row);
      return;
    }

    entries.slice(0, 10).forEach((entry, index) => {
      const row = document.createElement("tr");
      const date = new Date(entry.dateISO || Date.now());
      const dateLabel = Number.isNaN(date.getTime())
        ? "-"
        : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "2-digit" });
      const cells = [
        String(index + 1),
        entry.name || "Anonymous",
        `${entry.percent}%`,
        dateLabel,
        formatTime(entry.timeTakenSec || 0)
      ];

      cells.forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });
      nodes.leaderboardBody.appendChild(row);
    });
  }

  function saveCurrentScore() {
    const session = state.session;
    if (!session || !session.result) return;
    if (state.hasSavedCurrentResult) {
      if (nodes.saveMessage) nodes.saveMessage.textContent = "Score already saved for this attempt.";
      return;
    }

    const name = (nodes.leaderboardName?.value || "").trim();
    if (!name) {
      if (nodes.saveMessage) nodes.saveMessage.textContent = "Enter your name to save this score.";
      return;
    }

    const currentEntry = {
      name,
      percent: session.result.percent,
      correct: session.correct,
      total: session.questions.length,
      dateISO: new Date().toISOString(),
      timeTakenSec: session.result.timeTakenSec
    };

    const list = loadLeaderboard();
    list.push(currentEntry);
    list.sort((a, b) => {
      if (b.percent !== a.percent) return b.percent - a.percent;
      if (a.timeTakenSec !== b.timeTakenSec) return a.timeTakenSec - b.timeTakenSec;
      return String(b.dateISO).localeCompare(String(a.dateISO));
    });
    saveLeaderboard(list.slice(0, 10));
    renderLeaderboard();

    state.hasSavedCurrentResult = true;
    if (nodes.saveMessage) nodes.saveMessage.textContent = "Score saved to local leaderboard.";
  }

  async function shareScore() {
    const session = state.session;
    if (!session || !session.result) return;
    const message = `I scored ${session.result.percent}% (${session.correct}/${session.questions.length}) on the Parameter Protector quiz in ${formatTime(session.result.timeTakenSec)}.`;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(message);
        if (nodes.saveMessage) nodes.saveMessage.textContent = "Score summary copied to clipboard.";
      } else {
        if (nodes.saveMessage) nodes.saveMessage.textContent = message;
      }
    } catch (_err) {
      if (nodes.saveMessage) nodes.saveMessage.textContent = message;
    }
  }

  function retryQuiz() {
    startQuiz({ ...state.settings });
  }

  function bindEvents() {
    initTopicRow();
    initSingleChoiceRow(nodes.difficultyRow, "difficulty");
    initSingleChoiceRow(nodes.countRow, "count");
    initSingleChoiceRow(nodes.timerRow, "timer");

    nodes.startQuizBtn?.addEventListener("click", () => {
      startQuiz(getCurrentSettings());
    });

    nodes.submitAnswerBtn?.addEventListener("click", () => submitCurrentAnswer(false));
    nodes.nextQuestionBtn?.addEventListener("click", () => nextQuestion());
    nodes.saveScoreBtn?.addEventListener("click", () => saveCurrentScore());
    nodes.shareScoreBtn?.addEventListener("click", () => {
      shareScore();
    });
    nodes.retryQuizBtn?.addEventListener("click", () => retryQuiz());
  }

  bindEvents();
  renderLeaderboard();
})();
