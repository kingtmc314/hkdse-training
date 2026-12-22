/**
 * HKDSE Math Mastery Studio — Main Application Controller
 * Manages persistent state, sidebar search/strand filtering, animated derivation
 * playback, topic practice drills, scratchpad canvas, formulas drawer, analytics,
 * and integration with the Proctored Exam Engine.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'hkdse_math_studio_v2';
  const { TOPICS, STRANDS, FORMULA_SHEET, helpers } = global.HKDSE_DATA;
  const { UI_TEXT } = global.HKDSE_I18N;

  // ===========================================================================
  // 1. PERSISTENT APPLICATION STATE
  // ===========================================================================
  const state = {
    lang: 'zh',
    theme: 'dark',
    currentTopicIndex: 0,
    currentExampleIndex: 0,
    currentStepIndex: 0,
    mode: 'derivation', // 'derivation' | 'practice' | 'exam'
    strandFilter: 'all',
    searchQuery: '',
    practiceDifficulty: 'all',
    playbackSpeed: 1,
    autoPlayTimer: null,
    visitedTopics: new Set([0]),
    solvedPerTopic: {},
    totalSolved: 0,
    totalAttempted: 0,
    streak: 0,
    bestStreak: 0,
    currentPractice: null,
    practiceAnswered: false,
    practiceChosenIdx: null,
    examHistory: [],
    examLocked: false
  };

  function loadPersistedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved.lang === 'zh' || saved.lang === 'en') state.lang = saved.lang;
      if (saved.theme === 'dark' || saved.theme === 'light') state.theme = saved.theme;
      if (Array.isArray(saved.visitedTopics)) {
        state.visitedTopics = new Set(saved.visitedTopics.filter((i) => i >= 0 && i < TOPICS.length));
        if (state.visitedTopics.size === 0) state.visitedTopics.add(0);
      }
      if (saved.solvedPerTopic && typeof saved.solvedPerTopic === 'object') {
        state.solvedPerTopic = saved.solvedPerTopic;
      }
      if (typeof saved.totalSolved === 'number') state.totalSolved = saved.totalSolved;
      if (typeof saved.totalAttempted === 'number') state.totalAttempted = saved.totalAttempted;
      if (typeof saved.streak === 'number') state.streak = saved.streak;
      if (typeof saved.bestStreak === 'number') state.bestStreak = saved.bestStreak;
      if (Array.isArray(saved.examHistory)) state.examHistory = saved.examHistory.slice(0, 30);
    } catch (e) {
      /* ignore corrupted localStorage */
    }
  }

  function savePersistedState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          lang: state.lang,
          theme: state.theme,
          visitedTopics: [...state.visitedTopics],
          solvedPerTopic: state.solvedPerTopic,
          totalSolved: state.totalSolved,
          totalAttempted: state.totalAttempted,
          streak: state.streak,
          bestStreak: state.bestStreak,
          examHistory: state.examHistory.slice(0, 30)
        })
      );
    } catch (e) {
      /* ignore quota errors */
    }
  }

  function L(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[state.lang] || obj.zh || '';
  }

  function getUI() {
    return UI_TEXT[state.lang] || UI_TEXT.zh;
  }

  function renderMath(el = document.body) {
    if (global.renderMathInElement) {
      try {
        global.renderMathInElement(el, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false }
          ],
          throwOnError: false
        });
      } catch (e) {
        /* graceful fallback */
      }
    }
  }

  let toastTimer = null;
  function showToast(msg, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    if (toastTimer) clearTimeout(toastTimer);
    const colors =
      type === 'error'
        ? 'bg-rose-600 text-white'
        : type === 'success'
          ? 'bg-emerald-600 text-white'
          : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900';
    container.innerHTML = `<div class="studio-toast px-4 py-2.5 rounded-xl text-xs font-extrabold shadow-xl ${colors}">${msg}</div>`;
    toastTimer = setTimeout(() => {
      container.innerHTML = '';
    }, 2800);
  }

  // ===========================================================================
  // 2. DOM REFERENCES
  // ===========================================================================
  const dom = {
    appBrandTitle: document.getElementById('appBrandTitle'),
    appBrandSubtitle: document.getElementById('appBrandSubtitle'),
    appBrandBadge: document.getElementById('appBrandBadge'),
    langToggle: document.getElementById('langToggle'),
    langToggleLabel: document.getElementById('langToggleLabel'),
    themeToggle: document.getElementById('themeToggle'),
    streakLabel: document.getElementById('streakLabel'),
    streakCount: document.getElementById('streakCount'),
    masteredLabel: document.getElementById('masteredLabel'),
    totalSolvedCount: document.getElementById('totalSolvedCount'),
    headerStudyTools: document.getElementById('headerStudyTools'),
    headerExamLockPill: document.getElementById('headerExamLockPill'),
    headerExamLockText: document.getElementById('headerExamLockText'),
    btnOpenFormulas: document.getElementById('btnOpenFormulas'),
    formulasBtnText: document.getElementById('formulasBtnText'),
    btnOpenAnalytics: document.getElementById('btnOpenAnalytics'),
    analyticsBtnText: document.getElementById('analyticsBtnText'),

    sidebar: document.getElementById('sidebar'),
    sidebarBackdrop: document.getElementById('sidebarBackdrop'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    closeSidebarBtn: document.getElementById('closeSidebarBtn'),
    sidebarTitle: document.getElementById('sidebarTitle'),
    sidebarSubtitle: document.getElementById('sidebarSubtitle'),
    btnSidebarExamArena: document.getElementById('btnSidebarExamArena'),
    sidebarExamCtaTitle: document.getElementById('sidebarExamCtaTitle'),
    sidebarExamCtaSub: document.getElementById('sidebarExamCtaSub'),
    sidebarExamCtaBadge: document.getElementById('sidebarExamCtaBadge'),
    overallProgressLabel: document.getElementById('overallProgressLabel'),
    overallProgressText: document.getElementById('overallProgressText'),
    overallProgressBar: document.getElementById('overallProgressBar'),
    topicSearchInput: document.getElementById('topicSearchInput'),
    strandFilterRow: document.getElementById('strandFilterRow'),
    topicNavList: document.getElementById('topicNavList'),

    workspaceBanner: document.getElementById('workspaceBanner'),
    topicBadge: document.getElementById('topicBadge'),
    topicStrandBadge: document.getElementById('topicStrandBadge'),
    topicTag: document.getElementById('topicTag'),
    topicTitle: document.getElementById('topicTitle'),
    topicSubtitle: document.getElementById('topicSubtitle'),
    tabDerivation: document.getElementById('tabDerivation'),
    tabDerivationText: document.getElementById('tabDerivationText'),
    tabPractice: document.getElementById('tabPractice'),
    tabPracticeText: document.getElementById('tabPracticeText'),
    tabExam: document.getElementById('tabExam'),
    tabExamText: document.getElementById('tabExamText'),
    tabExamBadge: document.getElementById('tabExamBadge'),

    derivationView: document.getElementById('derivationView'),
    practiceView: document.getElementById('practiceView'),
    examView: document.getElementById('examView'),

    exampleTypeLabel: document.getElementById('exampleTypeLabel'),
    exampleSelector: document.getElementById('exampleSelector'),
    btnReset: document.getElementById('btnReset'),
    btnResetText: document.getElementById('btnResetText'),
    btnPrev: document.getElementById('btnPrev'),
    btnPrevText: document.getElementById('btnPrevText'),
    btnAutoPlay: document.getElementById('btnAutoPlay'),
    autoPlayText: document.getElementById('autoPlayText'),
    btnNext: document.getElementById('btnNext'),
    btnNextText: document.getElementById('btnNextText'),
    stepCounterLabel: document.getElementById('stepCounterLabel'),
    stepActionTitle: document.getElementById('stepActionTitle'),
    stepProgressSegments: document.getElementById('stepProgressSegments'),
    visualStageLabelText: document.getElementById('visualStageLabelText'),
    visualBadge: document.getElementById('visualBadge'),
    visualStage: document.getElementById('visualStage'),
    colorLegend: document.getElementById('colorLegend'),
    questionHeaderText: document.getElementById('questionHeaderText'),
    problemPrompt: document.getElementById('problemPrompt'),
    stepsContainer: document.getElementById('stepsContainer'),
    examTipTitle: document.getElementById('examTipTitle'),
    examTipText: document.getElementById('examTipText'),
    derivationKeyboardHint: document.getElementById('derivationKeyboardHint'),
    btnDerivToPractice: document.getElementById('btnDerivToPractice'),
    derivToPracticeText: document.getElementById('derivToPracticeText'),
    btnDerivToTopicQuiz: document.getElementById('btnDerivToTopicQuiz'),
    derivToTopicQuizText: document.getElementById('derivToTopicQuizText'),

    practiceInfiniteBadge: document.getElementById('practiceInfiniteBadge'),
    practiceDifficultyBadge: document.getElementById('practiceDifficultyBadge'),
    practiceArchetypeTag: document.getElementById('practiceArchetypeTag'),
    practiceTopicStats: document.getElementById('practiceTopicStats'),
    practiceHeaderTitle: document.getElementById('practiceHeaderTitle'),
    practiceDifficultyGroup: document.getElementById('practiceDifficultyGroup'),
    btnPracticeScratchpad: document.getElementById('btnPracticeScratchpad'),
    btnPracticeScratchText: document.getElementById('btnPracticeScratchText'),
    btnPracticeTopicExam: document.getElementById('btnPracticeTopicExam'),
    btnPracticeTopicExamText: document.getElementById('btnPracticeTopicExamText'),
    btnNewQuestion: document.getElementById('btnNewQuestion'),
    btnNewQuestionText: document.getElementById('btnNewQuestionText'),
    practiceQuestionText: document.getElementById('practiceQuestionText'),
    practiceOptionsGrid: document.getElementById('practiceOptionsGrid'),
    practiceFeedback: document.getElementById('practiceFeedback'),
    feedbackIcon: document.getElementById('feedbackIcon'),
    feedbackTitle: document.getElementById('feedbackTitle'),
    feedbackSubtitle: document.getElementById('feedbackSubtitle'),
    btnTogglePracticeSolution: document.getElementById('btnTogglePracticeSolution'),
    toggleSolutionBtnText: document.getElementById('toggleSolutionBtnText'),
    btnFeedbackNext: document.getElementById('btnFeedbackNext'),
    btnFeedbackNextText: document.getElementById('btnFeedbackNextText'),
    practiceSolutionBox: document.getElementById('practiceSolutionBox'),
    practiceKeyboardHint: document.getElementById('practiceKeyboardHint'),

    formulaDrawer: document.getElementById('formulaDrawer'),
    formulaDrawerBackdrop: document.getElementById('formulaDrawerBackdrop'),
    formulaDrawerTitle: document.getElementById('formulaDrawerTitle'),
    formulaDrawerSub: document.getElementById('formulaDrawerSub'),
    formulaDrawerBody: document.getElementById('formulaDrawerBody'),
    btnCloseFormulas: document.getElementById('btnCloseFormulas'),

    scratchpadDrawer: document.getElementById('scratchpadDrawer'),
    scratchpadTitle: document.getElementById('scratchpadTitle'),
    scratchpadSub: document.getElementById('scratchpadSub'),
    btnCloseScratchpad: document.getElementById('btnCloseScratchpad'),
    scratchpadCanvas: document.getElementById('scratchpadCanvas'),
    btnScratchPen: document.getElementById('btnScratchPen'),
    btnScratchHighlight: document.getElementById('btnScratchHighlight'),
    btnScratchEraser: document.getElementById('btnScratchEraser'),
    btnScratchUndo: document.getElementById('btnScratchUndo'),
    btnScratchClear: document.getElementById('btnScratchClear'),

    analyticsModal: document.getElementById('analyticsModal'),
    analyticsModalTitle: document.getElementById('analyticsModalTitle'),
    analyticsModalSub: document.getElementById('analyticsModalSub'),
    analyticsModalBody: document.getElementById('analyticsModalBody'),
    btnCloseAnalytics: document.getElementById('btnCloseAnalytics')
  };

  // ===========================================================================
  // 3. INITIALIZE PROCTORED EXAM ENGINE
  // ===========================================================================
  const examEngine = new global.ExamEngine({
    getLang: () => state.lang,
    getUI,
    L,
    renderMath,
    showToast,
    getCurrentTopic: () => TOPICS[state.currentTopicIndex],
    onLockChange: (locked) => setExamLockState(locked),
    saveExamRecord: (record) => {
      state.examHistory.unshift(record);
      if (state.examHistory.length > 30) state.examHistory = state.examHistory.slice(0, 30);
      savePersistedState();
    },
    getExamHistory: () => state.examHistory,
    openScratchpad: () => toggleScratchpad(true),
    exitToStudy: () => switchMode('derivation')
  });

  function setExamLockState(locked) {
    state.examLocked = locked;
    closeFormulaDrawer();
    closeAnalyticsModal();
    closeMobileSidebar();

    // Hide study navigation & sidebar completely while exam is active
    dom.sidebar.classList.toggle('hidden', locked);
    dom.mobileMenuBtn.classList.toggle('hidden', locked);
    dom.headerStudyTools.classList.toggle('hidden', locked);
    dom.workspaceBanner.classList.toggle('hidden', locked);
    dom.headerExamLockPill.classList.toggle('hidden', !locked);
    dom.headerExamLockPill.classList.toggle('inline-flex', locked);
    dom.headerExamLockText.textContent = state.lang === 'zh' ? '考場鎖定中 · 防作弊保護' : 'Exam Locked · Proctored';

    if (global.lucide) global.lucide.createIcons();
  }

  // ===========================================================================
  // 4. STATIC LANGUAGE & THEME SYNC
  // ===========================================================================
  function applyTheme() {
    document.documentElement.classList.toggle('dark', state.theme === 'dark');
  }

  function syncStaticLanguageLabels() {
    const ui = getUI();
    document.documentElement.lang = state.lang === 'zh' ? 'zh-Hant' : 'en';
    dom.appBrandTitle.textContent = ui.brandTitle;
    dom.appBrandSubtitle.textContent = ui.brandSubtitle;
    dom.appBrandBadge.textContent = ui.brandBadge;
    dom.langToggleLabel.textContent = ui.langShort;
    dom.streakLabel.textContent = ui.streak;
    dom.masteredLabel.textContent = ui.mastered;
    dom.formulasBtnText.textContent = ui.formulasBtn;
    dom.analyticsBtnText.textContent = ui.analyticsBtn;
    dom.streakCount.textContent = state.streak;
    dom.totalSolvedCount.textContent = state.totalSolved;
    dom.headerExamLockText.textContent = state.lang === 'zh' ? '考場鎖定中 · 防作弊保護' : 'Exam Locked · Proctored';

    dom.sidebarTitle.textContent = ui.sidebarTitle;
    dom.sidebarSubtitle.textContent = ui.sidebarSubtitle;
    dom.sidebarExamCtaTitle.textContent = ui.sidebarExamCtaTitle;
    dom.sidebarExamCtaSub.textContent = ui.sidebarExamCtaSub;
    dom.sidebarExamCtaBadge.textContent = ui.sidebarExamCtaBadge;
    dom.overallProgressLabel.textContent = ui.overallProgress;
    dom.topicSearchInput.placeholder = ui.searchPlaceholder;

    dom.tabDerivationText.textContent = ui.tabDerivation;
    dom.tabPracticeText.textContent = ui.tabPractice;
    dom.tabExamText.textContent = ui.tabExam;
    dom.tabExamBadge.textContent = ui.tabExamBadge;

    dom.exampleTypeLabel.textContent = ui.exampleType;
    dom.btnResetText.textContent = ui.reset;
    dom.btnPrevText.textContent = ui.prev;
    dom.btnNextText.textContent = ui.next;
    dom.autoPlayText.textContent = state.autoPlayTimer ? ui.pausePlay : ui.autoPlay;
    dom.visualStageLabelText.textContent = ui.visualStage;
    dom.questionHeaderText.textContent = ui.questionHeader;
    dom.examTipTitle.textContent = ui.examTipTitle;
    dom.derivationKeyboardHint.textContent = ui.keyboardHint;
    dom.derivToPracticeText.textContent = ui.derivationToPractice;
    dom.derivToTopicQuizText.textContent = ui.derivationToTopicQuiz;

    dom.btnPracticeScratchText.textContent = ui.practiceScratchBtn;
    dom.btnPracticeTopicExamText.textContent = ui.practiceTopicExamBtn;
    dom.btnNewQuestionText.textContent = ui.newQuestion;
    dom.btnFeedbackNextText.textContent = ui.newQuestion;
    dom.toggleSolutionBtnText.textContent = ui.toggleSolution;
    dom.practiceKeyboardHint.textContent = ui.practiceKeyboardHint;

    // Practice difficulty pills
    const diffLabels = {
      all: ui.allLevels,
      foundation: state.lang === 'zh' ? '基礎' : 'Foundation',
      advanced: state.lang === 'zh' ? '進階' : 'Advanced'
    };
    dom.practiceDifficultyGroup.querySelectorAll('.diff-btn').forEach((btn) => {
      const val = btn.getAttribute('data-diff');
      btn.textContent = diffLabels[val] || val;
    });

    // Scratchpad labels
    dom.scratchpadTitle.querySelector('span').textContent = ui.scratchpadTitle;
    dom.scratchpadSub.textContent = ui.scratchpadSub;
    dom.btnScratchPen.textContent = ui.scratchPen;
    dom.btnScratchHighlight.textContent = ui.scratchHighlighter;
    dom.btnScratchEraser.textContent = ui.scratchEraser;
    dom.btnScratchUndo.textContent = ui.scratchUndo;
    dom.btnScratchClear.textContent = ui.scratchClear;

    // Formula drawer labels
    dom.formulaDrawerTitle.querySelector('span').textContent = ui.formulaDrawerTitle;
    dom.formulaDrawerSub.textContent = ui.formulaDrawerSub;
  }

  // ===========================================================================
  // 5. SIDEBAR & TOPIC BANNER
  // ===========================================================================
  function renderStrandFilters() {
    dom.strandFilterRow.innerHTML = STRANDS.map((s) => {
      const active = state.strandFilter === s.id;
      return `
        <button type="button" data-strand="${s.id}" class="px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition shrink-0 ${
          active
            ? 'bg-indigo-600 text-white shadow-sm'
            : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
        }">${L(s.short)}</button>
      `;
    }).join('');

    dom.strandFilterRow.querySelectorAll('[data-strand]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.strandFilter = btn.getAttribute('data-strand');
        renderStrandFilters();
        renderSidebar();
      });
    });
  }

  function renderSidebar() {
    const ui = getUI();
    const query = state.searchQuery.trim().toLowerCase();

    const filtered = TOPICS.map((t, idx) => ({ topic: t, idx })).filter(({ topic }) => {
      if (state.strandFilter !== 'all' && topic.strand !== state.strandFilter) return false;
      if (!query) return true;
      return (
        topic.num.includes(query) ||
        topic.id.toLowerCase().includes(query) ||
        topic.title.zh.toLowerCase().includes(query) ||
        topic.title.en.toLowerCase().includes(query)
      );
    });

    if (filtered.length === 0) {
      dom.topicNavList.innerHTML = `<div class="py-10 text-center text-xs font-semibold text-slate-400">${ui.noSearchResults}</div>`;
    } else {
      const strandColors = {
        algebra: 'bg-indigo-500',
        geometry: 'bg-emerald-500',
        data: 'bg-amber-500'
      };

      dom.topicNavList.innerHTML = filtered
        .map(({ topic: t, idx }) => {
          const active = idx === state.currentTopicIndex && state.mode !== 'exam';
          const solved = state.solvedPerTopic[t.id] || 0;
          const visited = state.visitedTopics.has(idx);
          const primaryTitle = L(t.title);
          const secondaryTitle = state.lang === 'zh' ? t.title.en : t.title.zh;
          const dotColor = strandColors[t.strand] || 'bg-indigo-500';
          return `
            <button type="button" data-topic-idx="${idx}" class="w-full text-left px-3 py-2.5 rounded-xl transition-all flex items-center justify-between gap-2 group ${
              active
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                : 'hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-300'
            }">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="relative w-7 h-7 rounded-lg font-mono text-xs font-extrabold flex items-center justify-center shrink-0 ${
                  active
                    ? 'bg-white/20 text-white'
                    : visited
                      ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
                      : 'bg-slate-200/80 dark:bg-slate-800 text-slate-500'
                }">
                  ${t.num}
                  <span class="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full ring-2 ${active ? 'ring-indigo-600 bg-white' : `ring-white dark:ring-[#0a1020] ${dotColor}`}"></span>
                </span>
                <div class="truncate">
                  <div class="text-xs sm:text-sm font-bold truncate">${primaryTitle}</div>
                  <div class="text-[11px] truncate ${active ? 'text-indigo-100/90' : 'text-slate-400'}">${secondaryTitle}</div>
                </div>
              </div>
              ${
                solved > 0
                  ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                      active ? 'bg-white text-indigo-600' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    }">✓ ${solved}</span>`
                  : ''
              }
            </button>
          `;
        })
        .join('');

      dom.topicNavList.querySelectorAll('[data-topic-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectTopic(parseInt(btn.getAttribute('data-topic-idx'), 10));
        });
      });
    }

    dom.overallProgressText.textContent = `${state.visitedTopics.size} / ${TOPICS.length}`;
    dom.overallProgressBar.style.width = `${(state.visitedTopics.size / TOPICS.length) * 100}%`;
  }

  function renderTopicBanner() {
    const ui = getUI();
    if (state.mode === 'exam') {
      dom.topicBadge.textContent = ui.examBannerBadge;
      dom.topicStrandBadge.textContent = state.lang === 'zh' ? '全 15 課可選' : '15 Core Topics';
      dom.topicTag.textContent = ui.examBannerTag;
      dom.topicTitle.textContent = ui.examBannerTitle;
      dom.topicSubtitle.textContent = ui.examBannerSub;
      return;
    }

    const topic = TOPICS[state.currentTopicIndex];
    const strandObj = STRANDS.find((s) => s.id === topic.strand);
    const primaryTitle = L(topic.title);
    const secondaryTitle = state.lang === 'zh' ? topic.title.en : topic.title.zh;
    dom.topicBadge.textContent = `TOPIC ${topic.num}`;
    dom.topicStrandBadge.textContent = strandObj ? L(strandObj.label) : '';
    dom.topicTag.textContent = L(topic.tag);
    dom.topicTitle.innerHTML = `<span>${primaryTitle}</span> <span class="inline-block text-sm sm:text-base font-bold text-slate-400 dark:text-slate-400 ml-1">(${secondaryTitle})</span>`;
    dom.topicSubtitle.textContent = L(topic.subtitle);
  }

  // ===========================================================================
  // 6. VIEW 1: ANIMATED DERIVATION STUDIO
  // ===========================================================================
  function renderDerivation() {
    const ui = getUI();
    const topic = TOPICS[state.currentTopicIndex];
    const example = topic.examples[state.currentExampleIndex];
    const totalSteps = example.steps.length;
    const step = example.steps[state.currentStepIndex];

    renderTopicBanner();

    const colon = state.lang === 'zh' ? '：' : ': ';
    dom.exampleSelector.innerHTML = topic.examples
      .map(
        (ex, i) => `
      <button type="button" data-ex-idx="${i}" class="px-3 py-1.5 rounded-xl text-xs font-bold transition ${
        i === state.currentExampleIndex
          ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20'
          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
      }">
        ${ui.examplePrefix} ${i + 1}${colon}${L(ex.name)}
      </button>
    `
      )
      .join('');

    dom.exampleSelector.querySelectorAll('[data-ex-idx]').forEach((btn) => {
      btn.addEventListener('click', () => selectExample(parseInt(btn.getAttribute('data-ex-idx'), 10)));
    });

    dom.btnPrev.disabled = state.currentStepIndex === 0;
    dom.btnNext.disabled = state.currentStepIndex === totalSteps - 1;
    dom.stepCounterLabel.textContent = ui.stepCounter(state.currentStepIndex + 1, totalSteps);
    dom.stepActionTitle.textContent = L(step.title);

    dom.stepProgressSegments.style.gridTemplateColumns = `repeat(${totalSteps}, minmax(0, 1fr))`;
    dom.stepProgressSegments.innerHTML = example.steps
      .map(
        (_, idx) => `
      <button type="button" data-step-idx="${idx}" aria-label="Step ${idx + 1}" class="h-2.5 rounded-full transition-all duration-300 ${
        idx <= state.currentStepIndex
          ? 'bg-gradient-to-r from-indigo-500 to-violet-500 shadow-sm shadow-indigo-500/40'
          : 'bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700'
      }"></button>
    `
      )
      .join('');

    dom.stepProgressSegments.querySelectorAll('[data-step-idx]').forEach((btn) => {
      btn.addEventListener('click', () => jumpToStep(parseInt(btn.getAttribute('data-step-idx'), 10)));
    });

    dom.visualBadge.textContent = `STEP ${state.currentStepIndex + 1}`;
    const svgMarkup = typeof step.visual === 'function' ? step.visual(state.lang) : step.visual;
    dom.visualStage.innerHTML = `<div class="step-card w-full flex justify-center">${svgMarkup}</div>`;
    dom.colorLegend.innerHTML = (step.legend || [])
      .map(
        (item) => `
      <div class="flex items-center gap-1.5">
        <span class="w-2.5 h-2.5 rounded-full inline-block shrink-0" style="background:${item.color}"></span>
        <span>${L(item.label)}</span>
      </div>
    `
      )
      .join('');

    dom.problemPrompt.innerHTML = L(example.prompt);

    dom.stepsContainer.innerHTML = example.steps
      .slice(0, state.currentStepIndex + 1)
      .map((s, idx) => {
        const isCurrent = idx === state.currentStepIndex;
        return `
          <div class="rounded-2xl p-4 sm:p-5 border transition-all ${
            isCurrent
              ? 'step-card studio-card border-indigo-500 ring-2 ring-indigo-500/20'
              : 'bg-white/70 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800/80 opacity-85'
          }">
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="text-xs font-extrabold ${isCurrent ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}">${L(s.title)}</span>
              ${isCurrent ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 shrink-0">${ui.currentStepTag}</span>` : ''}
            </div>
            <div class="text-base sm:text-lg overflow-x-auto">${s.math}</div>
          </div>
        `;
      })
      .join('');

    dom.examTipText.innerHTML = L(step.tip);
    renderMath(dom.derivationView);
  }

  function selectTopic(idx) {
    if (state.examLocked) return;
    stopAutoPlay();
    state.currentTopicIndex = idx;
    state.currentExampleIndex = 0;
    state.currentStepIndex = 0;
    state.visitedTopics.add(idx);
    savePersistedState();

    if (state.mode === 'exam') {
      switchMode('derivation');
    } else {
      renderSidebar();
      renderDerivation();
      if (state.mode === 'practice') generateNewPracticeQuestion();
    }
    closeMobileSidebar();
  }

  function selectExample(exIdx) {
    stopAutoPlay();
    state.currentExampleIndex = exIdx;
    state.currentStepIndex = 0;
    renderDerivation();
  }

  function jumpToStep(stepIdx) {
    stopAutoPlay();
    state.currentStepIndex = stepIdx;
    renderDerivation();
  }

  function nextStep() {
    const total = TOPICS[state.currentTopicIndex].examples[state.currentExampleIndex].steps.length;
    if (state.currentStepIndex < total - 1) {
      state.currentStepIndex++;
      renderDerivation();
    } else {
      stopAutoPlay();
    }
  }

  function prevStep() {
    stopAutoPlay();
    if (state.currentStepIndex > 0) {
      state.currentStepIndex--;
      renderDerivation();
    }
  }

  function resetSteps() {
    stopAutoPlay();
    state.currentStepIndex = 0;
    renderDerivation();
  }

  function getAutoPlayDelayMs() {
    return Math.round(2400 / state.playbackSpeed);
  }

  function toggleAutoPlay() {
    const ui = getUI();
    if (state.autoPlayTimer) {
      stopAutoPlay();
    } else {
      const total = TOPICS[state.currentTopicIndex].examples[state.currentExampleIndex].steps.length;
      if (state.currentStepIndex >= total - 1) {
        state.currentStepIndex = 0;
        renderDerivation();
      }
      dom.autoPlayText.textContent = ui.pausePlay;
      dom.btnAutoPlay.classList.remove('bg-emerald-600', 'hover:bg-emerald-500');
      dom.btnAutoPlay.classList.add('bg-amber-600', 'hover:bg-amber-500');
      state.autoPlayTimer = setInterval(() => {
        const maxSteps = TOPICS[state.currentTopicIndex].examples[state.currentExampleIndex].steps.length;
        if (state.currentStepIndex < maxSteps - 1) {
          state.currentStepIndex++;
          renderDerivation();
        } else {
          stopAutoPlay();
        }
      }, getAutoPlayDelayMs());
    }
  }

  function stopAutoPlay() {
    const ui = getUI();
    if (state.autoPlayTimer) {
      clearInterval(state.autoPlayTimer);
      state.autoPlayTimer = null;
    }
    dom.autoPlayText.textContent = ui.autoPlay;
    dom.btnAutoPlay.classList.remove('bg-amber-600', 'hover:bg-amber-500');
    dom.btnAutoPlay.classList.add('bg-emerald-600', 'hover:bg-emerald-500');
  }

  // ===========================================================================
  // 7. VIEW 2: TOPIC PRACTICE DRILLS
  // ===========================================================================
  function getPracticeChoices(p) {
    if (p.options && p.options.bilingualChoices) {
      return p.options.bilingualChoices[state.lang] || p.options.bilingualChoices.zh;
    }
    return p.options.choices;
  }

  function getPracticeCorrectIndex(p) {
    if (typeof p.options.answerIndex === 'number') return p.options.answerIndex;
    return p.options.choices.indexOf(p.options.answer);
  }

  function generateNewPracticeQuestion() {
    const topic = TOPICS[state.currentTopicIndex];
    const matching =
      state.practiceDifficulty === 'all'
        ? topic.archetypes
        : topic.archetypes.filter((a) => a.level === state.practiceDifficulty);
    const chosen = helpers.pick(matching.length ? matching : topic.archetypes);
    const qData = chosen.gen(state.lang);

    state.currentPractice = {
      ...qData,
      topicId: topic.id,
      topicTitle: topic.title,
      topicNum: topic.num,
      level: chosen.level,
      archetypeName: chosen.name
    };
    state.practiceAnswered = false;
    state.practiceChosenIdx = null;

    renderTopicBanner();
    renderCurrentPracticeUI();
  }

  function renderCurrentPracticeUI() {
    if (!state.currentPractice) return;
    const ui = getUI();
    const p = state.currentPractice;
    const choices = getPracticeChoices(p);
    const correctIdx = getPracticeCorrectIndex(p);

    dom.practiceInfiniteBadge.textContent = ui.infiniteBadge;
    dom.practiceHeaderTitle.textContent = `${ui.practiceHeader} — ${L(p.topicTitle)}`;
    dom.practiceTopicStats.textContent = ui.topicSolvedStat(state.solvedPerTopic[p.topicId] || 0);

    if (p.level === 'advanced') {
      dom.practiceDifficultyBadge.textContent = ui.advanced;
      dom.practiceDifficultyBadge.className = 'px-2.5 py-0.5 rounded-md text-xs font-extrabold bg-purple-500/15 text-purple-600 dark:text-purple-400';
    } else {
      dom.practiceDifficultyBadge.textContent = ui.foundation;
      dom.practiceDifficultyBadge.className = 'px-2.5 py-0.5 rounded-md text-xs font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-400';
    }

    dom.practiceArchetypeTag.textContent = `${ui.archetypePrefix}${state.lang === 'zh' ? '：' : ': '}${L(p.archetypeName)}`;
    dom.practiceQuestionText.innerHTML = L(p.prompt);

    const letters = ['A', 'B', 'C', 'D'];
    dom.practiceOptionsGrid.innerHTML = choices
      .map((choice, idx) => {
        let btnCls =
          'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 hover:border-indigo-500 dark:hover:border-indigo-400';
        let letterCls =
          'bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600';
        if (state.practiceAnswered) {
          if (idx === correctIdx) {
            btnCls = 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200';
            letterCls = 'bg-emerald-500 text-white border-emerald-500';
          } else if (idx === state.practiceChosenIdx && idx !== correctIdx) {
            btnCls = 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200';
            letterCls = 'bg-rose-500 text-white border-rose-500';
          }
        }
        return `
          <button type="button" data-practice-choice="${idx}" ${state.practiceAnswered ? 'disabled' : ''} class="option-card p-4 rounded-2xl border-2 text-left flex items-center gap-3.5 group ${btnCls}">
            <span class="w-9 h-9 rounded-xl font-extrabold text-sm flex items-center justify-center shrink-0 transition ${letterCls}">${letters[idx]}</span>
            <span class="math-choice-wrap text-base font-bold">$${choice}$</span>
          </button>
        `;
      })
      .join('');

    dom.practiceOptionsGrid.querySelectorAll('[data-practice-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        submitPracticeAnswer(parseInt(btn.getAttribute('data-practice-choice'), 10));
      });
    });

    if (!state.practiceAnswered) {
      dom.practiceFeedback.classList.add('hidden');
    } else {
      const isCorrect = state.practiceChosenIdx === correctIdx;
      dom.feedbackTitle.textContent = isCorrect ? ui.correctTitle : ui.wrongTitle;
      dom.feedbackSubtitle.textContent = isCorrect ? ui.correctSub(state.streak) : ui.wrongSub;
      const solLines = p.solution[state.lang] || p.solution.zh || [];
      dom.practiceSolutionBox.innerHTML = solLines.map((line) => `<p>${line}</p>`).join('');
    }

    renderMath(dom.practiceView);
  }

  function submitPracticeAnswer(choiceIdx) {
    if (state.practiceAnswered || !state.currentPractice) return;
    state.practiceAnswered = true;
    state.practiceChosenIdx = choiceIdx;
    state.totalAttempted++;

    const ui = getUI();
    const p = state.currentPractice;
    const correctIdx = getPracticeCorrectIndex(p);
    const isCorrect = choiceIdx === correctIdx;

    if (isCorrect) {
      state.streak++;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;
      state.totalSolved++;
      state.solvedPerTopic[p.topicId] = (state.solvedPerTopic[p.topicId] || 0) + 1;
      dom.feedbackIcon.textContent = '✓';
      dom.feedbackIcon.className = 'w-9 h-9 rounded-full flex items-center justify-center font-black bg-emerald-500 text-white shrink-0';
      dom.practiceFeedback.className = 'mt-6 rounded-2xl p-5 border border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100 fade-in-up';
    } else {
      state.streak = 0;
      dom.feedbackIcon.textContent = '✕';
      dom.feedbackIcon.className = 'w-9 h-9 rounded-full flex items-center justify-center font-black bg-rose-500 text-white shrink-0';
      dom.practiceFeedback.className = 'mt-6 rounded-2xl p-5 border border-rose-500/40 bg-rose-500/10 text-rose-900 dark:text-rose-100 fade-in-up';
    }

    dom.streakCount.textContent = state.streak;
    dom.totalSolvedCount.textContent = state.totalSolved;
    dom.practiceSolutionBox.classList.remove('hidden');
    dom.practiceFeedback.classList.remove('hidden');

    savePersistedState();
    renderSidebar();
    renderCurrentPracticeUI();
  }

  // ===========================================================================
  // 8. MODE SWITCHING & LANGUAGE SWITCHING
  // ===========================================================================
  function switchMode(newMode) {
    if (state.examLocked && newMode !== 'exam') return;
    state.mode = newMode;
    stopAutoPlay();

    const activeTabCls =
      'flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm';
    const inactiveTabCls =
      'flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white';

    dom.tabDerivation.className = newMode === 'derivation' ? activeTabCls : inactiveTabCls;
    dom.tabPractice.className = newMode === 'practice' ? activeTabCls : inactiveTabCls;
    dom.tabExam.className = newMode === 'exam' ? activeTabCls : inactiveTabCls;

    dom.derivationView.classList.toggle('hidden', newMode !== 'derivation');
    dom.practiceView.classList.toggle('hidden', newMode !== 'practice');
    dom.examView.classList.toggle('hidden', newMode !== 'exam');

    renderSidebar();
    renderTopicBanner();

    if (newMode === 'derivation') {
      renderDerivation();
    } else if (newMode === 'practice') {
      if (!state.currentPractice || state.currentPractice.topicId !== TOPICS[state.currentTopicIndex].id) {
        generateNewPracticeQuestion();
      } else {
        renderCurrentPracticeUI();
      }
    } else if (newMode === 'exam') {
      examEngine.render();
    }

    if (global.lucide) global.lucide.createIcons();
  }

  function launchTopicProctoredQuiz() {
    const topic = TOPICS[state.currentTopicIndex];
    if (!topic) return;
    switchMode('exam');
    examEngine.prepareSingleTopicQuiz(topic.id);
  }

  function toggleLanguage() {
    state.lang = state.lang === 'zh' ? 'en' : 'zh';
    savePersistedState();
    syncStaticLanguageLabels();
    renderStrandFilters();
    renderSidebar();
    renderTopicBanner();
    renderFormulaDrawerBody();

    if (state.mode === 'derivation') {
      renderDerivation();
    } else if (state.mode === 'practice') {
      renderCurrentPracticeUI();
    } else if (state.mode === 'exam') {
      examEngine.render();
    }
    if (!dom.analyticsModal.classList.contains('hidden')) {
      renderAnalyticsModalBody();
    }
  }

  // ===========================================================================
  // 9. FORMULA SHEET DRAWER
  // ===========================================================================
  function renderFormulaDrawerBody() {
    dom.formulaDrawerBody.innerHTML = FORMULA_SHEET.map(
      (group) => `
      <div class="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-3">
        <h4 class="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">${L(group.title)}</h4>
        <div class="space-y-2.5">
          ${group.items
            .map(
              (item) => `
            <div class="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
              <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">${L(item.name)}</div>
              <div class="text-sm overflow-x-auto">$$${item.tex}$$</div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `
    ).join('');
    renderMath(dom.formulaDrawerBody);
  }

  function openFormulaDrawer() {
    if (state.examLocked) {
      showToast(getUI().formulaLockedNotice, 'error');
      return;
    }
    renderFormulaDrawerBody();
    dom.formulaDrawerBackdrop.classList.remove('hidden');
    dom.formulaDrawer.classList.remove('translate-x-full');
  }

  function closeFormulaDrawer() {
    dom.formulaDrawerBackdrop.classList.add('hidden');
    dom.formulaDrawer.classList.add('translate-x-full');
  }

  // ===========================================================================
  // 10. INTERACTIVE BUILT-IN SCRATCHPAD CANVAS
  // ===========================================================================
  const scratch = {
    ctx: null,
    drawing: false,
    tool: 'pen',
    history: [],
    initialized: false
  };

  function initScratchpadCanvas() {
    const canvas = dom.scratchpadCanvas;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(220, Math.round(rect.height));

    // Preserve previous bitmap if resizing
    let prev = null;
    if (scratch.initialized && canvas.width > 0 && canvas.height > 0) {
      prev = canvas.toDataURL();
    }

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    scratch.ctx = canvas.getContext('2d');
    scratch.ctx.scale(dpr, dpr);
    scratch.ctx.lineCap = 'round';
    scratch.ctx.lineJoin = 'round';
    scratch.initialized = true;

    if (prev) {
      const img = new Image();
      img.onload = () => scratch.ctx.drawImage(img, 0, 0, w, h);
      img.src = prev;
    }
  }

  function toggleScratchpad(forceOpen) {
    const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : dom.scratchpadDrawer.classList.contains('hidden');
    dom.scratchpadDrawer.classList.toggle('hidden', !shouldOpen);
    if (shouldOpen) {
      requestAnimationFrame(() => initScratchpadCanvas());
      if (global.lucide) global.lucide.createIcons();
    }
  }

  function setScratchTool(tool) {
    scratch.tool = tool;
    dom.scratchpadDrawer.querySelectorAll('.scratch-tool-btn').forEach((btn) => {
      const active = btn.getAttribute('data-scratch-tool') === tool;
      btn.className = active
        ? 'scratch-tool-btn px-2.5 py-1 rounded-lg bg-indigo-600 text-white transition'
        : 'scratch-tool-btn px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 transition';
    });
  }

  function bindScratchpadEvents() {
    const canvas = dom.scratchpadCanvas;
    if (!canvas) return;

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function snapshot() {
      scratch.history.push(canvas.toDataURL());
      if (scratch.history.length > 20) scratch.history.shift();
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (!scratch.ctx) initScratchpadCanvas();
      canvas.setPointerCapture(e.pointerId);
      snapshot();
      scratch.drawing = true;
      const p = getPos(e);
      scratch.ctx.beginPath();
      scratch.ctx.moveTo(p.x, p.y);
      if (scratch.tool === 'eraser') {
        scratch.ctx.globalCompositeOperation = 'destination-out';
        scratch.ctx.lineWidth = 18;
      } else if (scratch.tool === 'highlighter') {
        scratch.ctx.globalCompositeOperation = 'source-over';
        scratch.ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
        scratch.ctx.lineWidth = 14;
      } else {
        scratch.ctx.globalCompositeOperation = 'source-over';
        scratch.ctx.strokeStyle = state.theme === 'dark' ? '#e2e8f0' : '#1e293b';
        scratch.ctx.lineWidth = 2.4;
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!scratch.drawing || !scratch.ctx) return;
      const p = getPos(e);
      scratch.ctx.lineTo(p.x, p.y);
      scratch.ctx.stroke();
    });

    const stopDraw = () => {
      if (!scratch.drawing) return;
      scratch.drawing = false;
      scratch.ctx.closePath();
    };
    canvas.addEventListener('pointerup', stopDraw);
    canvas.addEventListener('pointercancel', stopDraw);

    dom.scratchpadDrawer.querySelectorAll('.scratch-tool-btn').forEach((btn) => {
      btn.addEventListener('click', () => setScratchTool(btn.getAttribute('data-scratch-tool')));
    });

    dom.btnScratchUndo.addEventListener('click', () => {
      if (!scratch.history.length || !scratch.ctx) return;
      const last = scratch.history.pop();
      const rect = canvas.getBoundingClientRect();
      const img = new Image();
      img.onload = () => {
        scratch.ctx.globalCompositeOperation = 'source-over';
        scratch.ctx.clearRect(0, 0, rect.width, rect.height);
        scratch.ctx.drawImage(img, 0, 0, rect.width, rect.height);
      };
      img.src = last;
    });

    dom.btnScratchClear.addEventListener('click', () => {
      if (!scratch.ctx) return;
      snapshot();
      const rect = canvas.getBoundingClientRect();
      scratch.ctx.globalCompositeOperation = 'source-over';
      scratch.ctx.clearRect(0, 0, rect.width, rect.height);
    });
  }

  // ===========================================================================
  // 11. LEARNING ANALYTICS & EXAM ARCHIVE MODAL
  // ===========================================================================
  function renderAnalyticsModalBody() {
    const ui = getUI();
    dom.analyticsModalTitle.querySelector('span').textContent = ui.analyticsTitle;
    dom.analyticsModalSub.textContent = ui.analyticsSub;

    const acc = state.totalAttempted > 0 ? Math.round((state.totalSolved / state.totalAttempted) * 100) : 0;

    dom.analyticsModalBody.innerHTML = `
      <!-- 4 Summary KPIs -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
          <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400">${ui.analyticsExplored}</div>
          <div class="text-2xl font-black font-mono text-indigo-600 dark:text-indigo-400 mt-1">${state.visitedTopics.size}/${TOPICS.length}</div>
        </div>
        <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
          <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400">${ui.analyticsTotalSolved}</div>
          <div class="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400 mt-1">${state.totalSolved}</div>
          <div class="text-[11px] text-slate-400 mt-0.5">${ui.accuracy}: ${acc}%</div>
        </div>
        <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
          <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400">${ui.analyticsBestStreak}</div>
          <div class="text-2xl font-black font-mono text-amber-500 mt-1">${state.bestStreak}</div>
        </div>
        <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
          <div class="text-[11px] font-bold text-slate-500 dark:text-slate-400">${ui.analyticsExamsTaken}</div>
          <div class="text-2xl font-black font-mono text-violet-600 dark:text-violet-400 mt-1">${state.examHistory.length}</div>
        </div>
      </div>

      <!-- 15 Topics Mastery Grid -->
      <div>
        <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">${ui.analyticsTopicGridTitle}</h4>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          ${TOPICS.map((t, idx) => {
            const solved = state.solvedPerTopic[t.id] || 0;
            const visited = state.visitedTopics.has(idx);
            const barW = Math.min(100, solved * 20);
            return `
              <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800">
                <div class="flex items-center justify-between gap-2 text-xs font-bold mb-1.5">
                  <span class="truncate text-slate-800 dark:text-slate-100"><span class="font-mono text-slate-400 mr-1">${t.num}</span>${L(t.title)}</span>
                  <span class="font-mono text-[11px] shrink-0 ${solved > 0 ? 'text-emerald-600 dark:text-emerald-400' : visited ? 'text-indigo-500' : 'text-slate-400'}">${solved > 0 ? `✓ ${solved}` : visited ? '•' : '0'}</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div class="h-full bg-emerald-500 rounded-full" style="width:${barW}%"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Exam History Archive -->
      <div>
        <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">${ui.analyticsHistoryTitle}</h4>
        ${
          state.examHistory.length === 0
            ? `<p class="text-xs text-slate-500 dark:text-slate-400">${ui.noExamHistory}</p>`
            : `<div class="space-y-2.5">
                ${state.examHistory
                  .map((rec) => {
                    const badgeCls =
                      rec.integrityStatus === 'VERIFIED'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                        : rec.integrityStatus === 'CAUTION'
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30'
                          : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30';
                    return `
                      <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div class="flex flex-wrap items-center gap-2">
                            <span class="text-sm font-black text-slate-900 dark:text-white">${rec.correctCount}/${rec.totalQuestions} (${rec.pct}%)</span>
                            <span class="px-2 py-0.5 rounded-md text-[10px] font-black bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">Level ${rec.dseLevel}</span>
                            <span class="font-mono text-[11px] text-slate-400">${rec.sessionId}</span>
                          </div>
                          <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            ${rec.dateFull} · ${rec.candidateName || ''} · ${rec.tier.toUpperCase()}
                          </div>
                        </div>
                        <span class="px-2.5 py-1 rounded-xl border text-[11px] font-extrabold ${badgeCls}">
                          ${rec.integrityStatus} (${rec.strikeCount})
                        </span>
                      </div>
                    `;
                  })
                  .join('')}
              </div>`
        }
      </div>

      <!-- Reset Local Storage -->
      <div class="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex justify-between items-center">
        <button id="btnResetLocalData" type="button" class="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold transition">
          ${ui.resetDataBtn}
        </button>
        <button id="btnAnalyticsDone" type="button" class="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-extrabold transition">
          ${ui.closeBtn}
        </button>
      </div>
    `;

    document.getElementById('btnAnalyticsDone').addEventListener('click', closeAnalyticsModal);
    document.getElementById('btnResetLocalData').addEventListener('click', () => {
      if (window.confirm(ui.resetDataConfirm)) {
        state.visitedTopics = new Set([state.currentTopicIndex]);
        state.solvedPerTopic = {};
        state.totalSolved = 0;
        state.totalAttempted = 0;
        state.streak = 0;
        state.bestStreak = 0;
        state.examHistory = [];
        savePersistedState();
        syncStaticLanguageLabels();
        renderSidebar();
        renderAnalyticsModalBody();
      }
    });
  }

  function openAnalyticsModal() {
    if (state.examLocked) return;
    renderAnalyticsModalBody();
    dom.analyticsModal.classList.remove('hidden');
    if (global.lucide) global.lucide.createIcons();
  }

  function closeAnalyticsModal() {
    dom.analyticsModal.classList.add('hidden');
  }

  // ===========================================================================
  // 12. MOBILE SIDEBAR & GLOBAL EVENT BINDING
  // ===========================================================================
  function openMobileSidebar() {
    if (state.examLocked) return;
    dom.sidebar.classList.remove('-translate-x-full');
    dom.sidebarBackdrop.classList.remove('hidden');
  }

  function closeMobileSidebar() {
    dom.sidebar.classList.add('-translate-x-full');
    dom.sidebarBackdrop.classList.add('hidden');
  }

  function bindEvents() {
    dom.langToggle.addEventListener('click', toggleLanguage);
    dom.themeToggle.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      savePersistedState();
    });

    dom.tabDerivation.addEventListener('click', () => switchMode('derivation'));
    dom.tabPractice.addEventListener('click', () => switchMode('practice'));
    dom.tabExam.addEventListener('click', () => switchMode('exam'));
    dom.btnSidebarExamArena.addEventListener('click', () => {
      switchMode('exam');
      closeMobileSidebar();
    });

    dom.topicSearchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderSidebar();
    });

    // Derivation controls
    dom.btnNext.addEventListener('click', nextStep);
    dom.btnPrev.addEventListener('click', prevStep);
    dom.btnReset.addEventListener('click', resetSteps);
    dom.btnAutoPlay.addEventListener('click', toggleAutoPlay);
    dom.btnDerivToPractice.addEventListener('click', () => switchMode('practice'));
    dom.btnDerivToTopicQuiz.addEventListener('click', launchTopicProctoredQuiz);

    document.querySelectorAll('.speed-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.playbackSpeed = parseFloat(btn.getAttribute('data-speed')) || 1;
        document.querySelectorAll('.speed-btn').forEach((b) => {
          const active = parseFloat(b.getAttribute('data-speed')) === state.playbackSpeed;
          b.className = active
            ? 'speed-btn px-2 py-1 rounded-lg bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm transition'
            : 'speed-btn px-2 py-1 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition';
        });
        if (state.autoPlayTimer) {
          stopAutoPlay();
          toggleAutoPlay();
        }
      });
    });

    // Practice controls
    dom.btnNewQuestion.addEventListener('click', generateNewPracticeQuestion);
    dom.btnFeedbackNext.addEventListener('click', generateNewPracticeQuestion);
    dom.btnTogglePracticeSolution.addEventListener('click', () => dom.practiceSolutionBox.classList.toggle('hidden'));
    dom.btnPracticeScratchpad.addEventListener('click', () => toggleScratchpad());
    dom.btnPracticeTopicExam.addEventListener('click', launchTopicProctoredQuiz);

    dom.practiceDifficultyGroup.querySelectorAll('.diff-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.practiceDifficulty = btn.getAttribute('data-diff');
        dom.practiceDifficultyGroup.querySelectorAll('.diff-btn').forEach((b) => {
          const active = b.getAttribute('data-diff') === state.practiceDifficulty;
          b.className = active
            ? 'diff-btn px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm transition'
            : 'diff-btn px-2.5 py-1.5 rounded-lg text-slate-600 dark:text-slate-400 transition';
        });
        generateNewPracticeQuestion();
      });
    });

    // Drawers & modals
    dom.btnOpenFormulas.addEventListener('click', openFormulaDrawer);
    dom.btnCloseFormulas.addEventListener('click', closeFormulaDrawer);
    dom.formulaDrawerBackdrop.addEventListener('click', closeFormulaDrawer);

    dom.btnCloseScratchpad.addEventListener('click', () => toggleScratchpad(false));
    bindScratchpadEvents();

    dom.btnOpenAnalytics.addEventListener('click', openAnalyticsModal);
    dom.btnCloseAnalytics.addEventListener('click', closeAnalyticsModal);
    dom.analyticsModal.addEventListener('click', (e) => {
      if (e.target === dom.analyticsModal) closeAnalyticsModal();
    });

    // Mobile sidebar
    dom.mobileMenuBtn.addEventListener('click', openMobileSidebar);
    dom.closeSidebarBtn.addEventListener('click', closeMobileSidebar);
    dom.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (state.mode === 'derivation') {
        if (e.key === 'ArrowRight') nextStep();
        else if (e.key === 'ArrowLeft') prevStep();
        else if (e.code === 'Space') {
          e.preventDefault();
          toggleAutoPlay();
        } else if (e.key.toLowerCase() === 'r') {
          resetSteps();
        }
        return;
      }

      if (state.mode === 'practice') {
        const keyMap = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
        const k = e.key.toLowerCase();
        if (!state.practiceAnswered && k in keyMap) {
          submitPracticeAnswer(keyMap[k]);
        } else if (state.practiceAnswered && e.key === 'Enter') {
          generateNewPracticeQuestion();
        }
        return;
      }

      if (state.mode === 'exam' && examEngine.isActive()) {
        // Ignore if violation or submit modal is open
        if (!document.getElementById('violationModal').classList.contains('hidden')) return;
        if (!document.getElementById('submitExamModal').classList.contains('hidden')) return;
        const keyMap = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
        const k = e.key.toLowerCase();
        if (k in keyMap) {
          examEngine.selectAnswer(keyMap[k]);
        } else if (e.key === 'ArrowRight') {
          examEngine.goToQuestion(examEngine.session.currentIndex + 1);
        } else if (e.key === 'ArrowLeft') {
          examEngine.goToQuestion(examEngine.session.currentIndex - 1);
        }
      }
    });
  }

  // ===========================================================================
  // 13. BOOTSTRAP
  // ===========================================================================
  function init() {
    loadPersistedState();
    applyTheme();
    syncStaticLanguageLabels();
    renderStrandFilters();
    renderSidebar();
    renderDerivation();
    bindEvents();
    if (global.lucide) global.lucide.createIcons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.addEventListener('load', () => {
    renderMath(document.body);
    if (global.lucide) global.lucide.createIcons();
  });

  // Expose debug handle for automated verification
  global.HKDSE_APP = { state, examEngine, switchMode };
})(window);
