/**
 * HKDSE Formal Proctored Mock Exam & Integrity Reporting Engine
 * Integrates tightly with AntiCheatGuard and HKDSE_DATA.
 */
(function (global) {
  'use strict';

  const PRESET_CONFIGS = {
    quick: { count: 5, minutes: 8, difficulty: 'all' },
    standard: { count: 10, minutes: 15, difficulty: 'all' },
    paper2: { count: 15, minutes: 25, difficulty: 'all' }
  };

  function estimateDseLevel(pct) {
    if (pct >= 92) return { level: '5**', color: 'from-amber-400 to-orange-500', text: 'text-amber-500' };
    if (pct >= 84) return { level: '5*', color: 'from-indigo-500 to-purple-600', text: 'text-indigo-500' };
    if (pct >= 75) return { level: '5', color: 'from-blue-500 to-indigo-600', text: 'text-blue-500' };
    if (pct >= 62) return { level: '4', color: 'from-emerald-500 to-teal-600', text: 'text-emerald-500' };
    if (pct >= 48) return { level: '3', color: 'from-cyan-500 to-sky-600', text: 'text-cyan-500' };
    if (pct >= 32) return { level: '2', color: 'from-slate-500 to-slate-600', text: 'text-slate-500' };
    return { level: '1', color: 'from-rose-500 to-red-600', text: 'text-rose-500' };
  }

  function formatMMSS(totalSec) {
    const clamped = Math.max(0, Math.floor(totalSec));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  class ExamEngine {
    constructor(appBridge) {
      this.app = appBridge; // { getLang, getUI, L, renderMath, showToast, onLockChange, saveExamRecord, getExamHistory, openScratchpad, exitToStudy }
      this.phase = 'lobby'; // 'lobby' | 'active' | 'report'

      // Lobby configuration state
      this.config = {
        preset: 'standard',
        count: 10,
        minutes: 15,
        difficulty: 'all',
        tier: 'strict',
        selectedTopicIds: new Set(global.HKDSE_DATA.TOPICS.map((t) => t.id)),
        agreed: true
      };

      // Active exam session state
      this.session = null;
      this.timerInterval = null;
      this.reviewFilter = 'all';
      this.lastReport = null;

      this.guard = new global.AntiCheatGuard({
        getCurrentQuestionNumber: () => (this.session ? this.session.currentIndex + 1 : 1),
        onViolation: (entry, meta) => this._handleViolationEvent(entry, meta),
        onLimitReached: (entry, summary) => this._handleViolationLimit(entry, summary),
        onFullscreenChange: (inFs, supported) => this._updateFullscreenBadge(inFs, supported),
        onShieldChange: (active) => this._togglePrivacyOverlay(active)
      });
    }

    isActive() {
      return this.phase === 'active' && Boolean(this.session);
    }

    getChoiceList(q, lang) {
      if (q.options && q.options.bilingualChoices) {
        return q.options.bilingualChoices[lang] || q.options.bilingualChoices.zh;
      }
      return q.options.choices;
    }

    getCorrectIndex(q) {
      if (typeof q.options.answerIndex === 'number') return q.options.answerIndex;
      return q.options.choices.indexOf(q.options.answer);
    }

    // Launch custom lobby pre-configured for a single topic (from Study or Practice)
    prepareSingleTopicQuiz(topicId) {
      this.phase = 'lobby';
      this.config.preset = 'custom';
      this.config.count = 5;
      this.config.minutes = 8;
      this.config.difficulty = 'all';
      this.config.selectedTopicIds = new Set([topicId]);
      this.render();
    }

    render() {
      const lobbyEl = document.getElementById('examLobby');
      const activeEl = document.getElementById('examActiveArena');
      const reportEl = document.getElementById('examReportView');
      if (!lobbyEl || !activeEl || !reportEl) return;

      lobbyEl.classList.toggle('hidden', this.phase !== 'lobby');
      activeEl.classList.toggle('hidden', this.phase !== 'active');
      reportEl.classList.toggle('hidden', this.phase !== 'report');

      if (this.phase === 'lobby') {
        this._renderLobby();
      } else if (this.phase === 'active') {
        this._renderActiveExam();
      } else if (this.phase === 'report') {
        this._renderReport();
      }

      if (global.lucide) global.lucide.createIcons();
    }

    // =========================================================================
    // 1. LOBBY RENDERING & CONFIGURATION
    // =========================================================================
    _renderLobby() {
      const ui = this.app.getUI();
      const lang = this.app.getLang();
      const { TOPICS } = global.HKDSE_DATA;
      const savedName = localStorage.getItem('hkdse_candidate_name') || '';
      const history = this.app.getExamHistory().slice(0, 5);

      const presetOrder = ['quick', 'standard', 'paper2', 'custom'];
      const tierOrder = ['strict', 'standard', 'monitor'];

      const lobbyEl = document.getElementById('examLobby');
      lobbyEl.innerHTML = `
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 fade-in-up">
          <!-- Left Config Column -->
          <div class="xl:col-span-8 space-y-5">
            <!-- Hero Intro Card -->
            <div class="studio-card rounded-2xl p-6 relative overflow-hidden">
              <div class="absolute top-0 right-0 w-56 h-56 bg-gradient-to-bl from-indigo-500/15 via-purple-500/10 to-transparent rounded-bl-full pointer-events-none"></div>
              <div class="flex flex-wrap items-center gap-2 mb-3">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-extrabold tracking-wider bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                  <i data-lucide="shield-check" class="w-3.5 h-3.5"></i>
                  ${ui.examBannerBadge}
                </span>
                <span class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">${ui.examBannerTag}</span>
              </div>
              <h2 class="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">${ui.examBannerTitle}</h2>
              <p class="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed max-w-2xl">${ui.examBannerSub}</p>

              <!-- Candidate Name Input -->
              <div class="mt-5">
                <label for="examCandidateInput" class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
                  ${ui.candidateNameLabel}
                </label>
                <div class="relative max-w-md">
                  <i data-lucide="user-check" class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
                  <input
                    id="examCandidateInput"
                    type="text"
                    maxlength="40"
                    value="${escapeHtml(savedName)}"
                    placeholder="${escapeHtml(ui.candidateNamePlaceholder)}"
                    class="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700/80 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  />
                </div>
              </div>
            </div>

            <!-- Preset Selection -->
            <div class="studio-card rounded-2xl p-5 sm:p-6">
              <div class="flex items-center justify-between mb-3.5">
                <h3 class="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <i data-lucide="layers" class="w-4 h-4 text-indigo-500"></i>
                  ${ui.presetSectionTitle}
                </h3>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                ${presetOrder.map((key) => {
                  const active = this.config.preset === key;
                  const p = ui.presets[key];
                  return `
                    <button type="button" data-exam-preset="${key}" class="text-left p-3.5 rounded-xl border-2 transition-all ${
                      active
                        ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/15 shadow-sm'
                        : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 hover:border-indigo-300 dark:hover:border-slate-700'
                    }">
                      <div class="flex items-center justify-between gap-1">
                        <span class="text-sm font-extrabold ${active ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-800 dark:text-slate-200'}">${p.name}</span>
                        ${active ? '<i data-lucide="check-circle-2" class="w-4 h-4 text-indigo-500 shrink-0"></i>' : ''}
                      </div>
                      <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">${p.meta}</p>
                    </button>
                  `;
                }).join('')}
              </div>

              <!-- Custom Config Panel -->
              <div id="examCustomPanel" class="${this.config.preset === 'custom' ? '' : 'hidden'} mt-5 pt-5 border-t border-slate-200/80 dark:border-slate-800 space-y-4">
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">${ui.questionCountLabel}</label>
                    <select id="examCountSelect" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                      ${[5, 8, 10, 15, 20, 25, 30].map((n) => `<option value="${n}" ${this.config.count === n ? 'selected' : ''}>${n}</option>`).join('')}
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">${ui.timeLimitLabel}</label>
                    <select id="examMinutesSelect" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                      ${[5, 8, 10, 15, 20, 25, 30, 45, 60].map((m) => `<option value="${m}" ${this.config.minutes === m ? 'selected' : ''}>${m} min</option>`).join('')}
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">${ui.difficultyLabel}</label>
                    <select id="examDifficultySelect" class="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                      <option value="all" ${this.config.difficulty === 'all' ? 'selected' : ''}>${ui.allLevels}</option>
                      <option value="foundation" ${this.config.difficulty === 'foundation' ? 'selected' : ''}>${ui.foundation}</option>
                      <option value="advanced" ${this.config.difficulty === 'advanced' ? 'selected' : ''}>${ui.advanced}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span class="text-xs font-bold text-slate-600 dark:text-slate-300">
                      ${ui.topicScopeLabel}
                      <span class="ml-1.5 px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-mono text-[11px]">${ui.topicsSelectedCount(this.config.selectedTopicIds.size)}</span>
                    </span>
                    <div class="flex items-center gap-1.5">
                      <button type="button" id="btnExamSelectAll" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition">${ui.selectAllTopics}</button>
                      <button type="button" id="btnExamSelectCurrent" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 text-indigo-700 dark:text-indigo-300 transition">${ui.selectCurrentTopicOnly}</button>
                      <button type="button" id="btnExamClearTopics" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-slate-600 dark:text-slate-300 transition">${ui.clearTopics}</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    ${TOPICS.map((t) => {
                      const checked = this.config.selectedTopicIds.has(t.id);
                      return `
                        <button type="button" data-exam-topic="${t.id}" class="flex items-center gap-2 px-3 py-2 rounded-xl border text-left text-xs font-semibold transition ${
                          checked
                            ? 'border-indigo-500/60 bg-indigo-50/70 dark:bg-indigo-500/15 text-indigo-800 dark:text-indigo-200'
                            : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                        }">
                          <span class="w-5 h-5 rounded-md text-[10px] font-mono font-bold flex items-center justify-center shrink-0 ${
                            checked ? 'bg-indigo-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                          }">${t.num}</span>
                          <span class="truncate">${this.app.L(t.title)}</span>
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>
              </div>
            </div>

            <!-- Anti-Cheat Proctoring Tier Selection -->
            <div class="studio-card rounded-2xl p-5 sm:p-6">
              <h3 class="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2 mb-3.5">
                <i data-lucide="shield-alert" class="w-4 h-4 text-rose-500"></i>
                ${ui.proctorLevelTitle}
              </h3>
              <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                ${tierOrder.map((tierId) => {
                  const active = this.config.tier === tierId;
                  const info = ui.proctorLevels[tierId];
                  const accentBorder =
                    tierId === 'strict'
                      ? active ? 'border-rose-500 bg-rose-50/60 dark:bg-rose-500/10' : 'border-slate-200/80 dark:border-slate-800'
                      : tierId === 'standard'
                        ? active ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-500/10' : 'border-slate-200/80 dark:border-slate-800'
                        : active ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-500/10' : 'border-slate-200/80 dark:border-slate-800';
                  const badgeCls =
                    tierId === 'strict'
                      ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                      : tierId === 'standard'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                        : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
                  return `
                    <button type="button" data-proctor-tier="${tierId}" class="text-left p-4 rounded-xl border-2 transition-all flex flex-col justify-between gap-2.5 ${accentBorder} hover:border-slate-400 dark:hover:border-slate-600">
                      <div>
                        <div class="flex items-start justify-between gap-2">
                          <span class="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">${info.name}</span>
                          ${active ? '<i data-lucide="check-circle-2" class="w-4 h-4 text-indigo-500 shrink-0 mt-0.5"></i>' : ''}
                        </div>
                        <span class="inline-block mt-2 px-2 py-0.5 rounded-md text-[11px] font-bold ${badgeCls}">${info.badge}</span>
                      </div>
                      <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">${info.desc}</p>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          <!-- Right Integrity Agreement & Launch Column -->
          <div class="xl:col-span-4 space-y-5">
            <div class="studio-card rounded-2xl p-5 sm:p-6 border-t-4 border-t-indigo-600">
              <div class="flex items-center gap-2.5 mb-3.5">
                <div class="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <i data-lucide="lock" class="w-5 h-5"></i>
                </div>
                <h3 class="text-base font-extrabold text-slate-900 dark:text-white">${ui.rulesTitle}</h3>
              </div>

              <ul class="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                ${ui.rulesList.map((rule, i) => `
                  <li class="flex items-start gap-2.5">
                    <span class="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">${i + 1}</span>
                    <span>${rule}</span>
                  </li>
                `).join('')}
              </ul>

              <label class="mt-5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 flex items-start gap-2.5 cursor-pointer select-none">
                <input id="examAgreeCheckbox" type="checkbox" ${this.config.agreed ? 'checked' : ''} class="mt-0.5 w-4 h-4 rounded accent-indigo-600 shrink-0" />
                <span class="text-xs font-bold text-slate-700 dark:text-slate-200 leading-snug">${ui.agreeRulesLabel}</span>
              </label>

              <div class="mt-4 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-between gap-2 text-xs font-bold text-indigo-800 dark:text-indigo-200">
                <span>${this.config.count} ${lang === 'zh' ? '題選擇題' : 'MC Qs'} · ${this.config.minutes} ${lang === 'zh' ? '分鐘' : 'mins'}</span>
                <span class="px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[11px] font-extrabold">${
                  this.config.tier === 'strict'
                    ? (lang === 'zh' ? '嚴格監考' : 'Strict Proctor')
                    : this.config.tier === 'standard'
                      ? (lang === 'zh' ? '標準監考' : 'Standard Proctor')
                      : (lang === 'zh' ? '誠信記錄' : 'Audit Mode')
                }</span>
              </div>

              <button id="btnStartProctoredExam" type="button" class="mt-4 w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-45 disabled:cursor-not-allowed text-white font-extrabold text-sm shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 transition" ${this.config.agreed ? '' : 'disabled'}>
                <i data-lucide="shield-check" class="w-4 h-4"></i>
                <span>${ui.startExamBtn}</span>
              </button>
            </div>

            <!-- Recent Exams Mini Card -->
            <div class="studio-card rounded-2xl p-5">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-3">
                <i data-lucide="history" class="w-4 h-4 text-indigo-500"></i>
                ${ui.recentExamsTitle}
              </h3>
              ${history.length === 0
                ? `<p class="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">${ui.noExamHistory}</p>`
                : `<div class="space-y-2.5">
                    ${history.map((rec) => {
                      const badgeCls =
                        rec.integrityStatus === 'VERIFIED'
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : rec.integrityStatus === 'CAUTION'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                            : 'bg-rose-500/15 text-rose-600 dark:text-rose-400';
                      return `
                        <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
                          <div class="min-w-0">
                            <div class="flex items-center gap-2">
                              <span class="text-sm font-black text-slate-900 dark:text-white">${rec.correctCount}/${rec.totalQuestions} (${rec.pct}%)</span>
                              <span class="px-1.5 py-0.5 rounded text-[10px] font-black bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">Lv ${rec.dseLevel}</span>
                            </div>
                            <div class="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 truncate">${rec.sessionId} · ${rec.dateShort}</div>
                          </div>
                          <span class="px-2 py-1 rounded-lg text-[10px] font-extrabold shrink-0 ${badgeCls}">
                            ${rec.integrityStatus === 'VERIFIED' ? '✓ 0' : `! ${rec.strikeCount}`}
                          </span>
                        </div>
                      `;
                    }).join('')}
                  </div>`
              }
            </div>
          </div>
        </div>
      `;

      // Bind lobby events
      lobbyEl.querySelectorAll('[data-exam-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-exam-preset');
          this.config.preset = key;
          if (PRESET_CONFIGS[key]) {
            this.config.count = PRESET_CONFIGS[key].count;
            this.config.minutes = PRESET_CONFIGS[key].minutes;
            this.config.difficulty = PRESET_CONFIGS[key].difficulty;
            this.config.selectedTopicIds = new Set(TOPICS.map((t) => t.id));
          }
          this._renderLobby();
          if (global.lucide) global.lucide.createIcons();
        });
      });

      lobbyEl.querySelectorAll('[data-proctor-tier]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.config.tier = btn.getAttribute('data-proctor-tier');
          this._renderLobby();
          if (global.lucide) global.lucide.createIcons();
        });
      });

      lobbyEl.querySelectorAll('[data-exam-topic]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const tid = btn.getAttribute('data-exam-topic');
          if (this.config.selectedTopicIds.has(tid)) {
            this.config.selectedTopicIds.delete(tid);
          } else {
            this.config.selectedTopicIds.add(tid);
          }
          this._renderLobby();
          if (global.lucide) global.lucide.createIcons();
        });
      });

      const countSel = document.getElementById('examCountSelect');
      if (countSel) countSel.addEventListener('change', (e) => { this.config.count = parseInt(e.target.value, 10); this._renderLobby(); if (global.lucide) global.lucide.createIcons(); });

      const minSel = document.getElementById('examMinutesSelect');
      if (minSel) minSel.addEventListener('change', (e) => { this.config.minutes = parseInt(e.target.value, 10); this._renderLobby(); if (global.lucide) global.lucide.createIcons(); });

      const diffSel = document.getElementById('examDifficultySelect');
      if (diffSel) diffSel.addEventListener('change', (e) => { this.config.difficulty = e.target.value; });

      const btnAll = document.getElementById('btnExamSelectAll');
      if (btnAll) btnAll.addEventListener('click', () => {
        this.config.selectedTopicIds = new Set(TOPICS.map((t) => t.id));
        this._renderLobby();
        if (global.lucide) global.lucide.createIcons();
      });

      const btnCurr = document.getElementById('btnExamSelectCurrent');
      if (btnCurr) btnCurr.addEventListener('click', () => {
        const curTopic = this.app.getCurrentTopic();
        if (curTopic) this.config.selectedTopicIds = new Set([curTopic.id]);
        this._renderLobby();
        if (global.lucide) global.lucide.createIcons();
      });

      const btnClear = document.getElementById('btnExamClearTopics');
      if (btnClear) btnClear.addEventListener('click', () => {
        this.config.selectedTopicIds = new Set();
        this._renderLobby();
        if (global.lucide) global.lucide.createIcons();
      });

      const nameInput = document.getElementById('examCandidateInput');
      if (nameInput) {
        nameInput.addEventListener('input', (e) => {
          localStorage.setItem('hkdse_candidate_name', e.target.value);
        });
      }

      const agreeBox = document.getElementById('examAgreeCheckbox');
      const startBtn = document.getElementById('btnStartProctoredExam');
      if (agreeBox && startBtn) {
        agreeBox.addEventListener('change', (e) => {
          this.config.agreed = e.target.checked;
          startBtn.disabled = !this.config.agreed;
        });
        startBtn.addEventListener('click', () => this.startExam());
      }
    }

    // =========================================================================
    // 2. START EXAM & GENERATE QUESTION PAPER
    // =========================================================================
    async startExam() {
      const ui = this.app.getUI();
      const lang = this.app.getLang();
      const { TOPICS, helpers } = global.HKDSE_DATA;

      if (this.config.selectedTopicIds.size === 0) {
        this.app.showToast(ui.needAtLeastOneTopic, 'error');
        return;
      }

      const nameInput = document.getElementById('examCandidateInput');
      const rawName = (nameInput ? nameInput.value : localStorage.getItem('hkdse_candidate_name') || '').trim();
      if (rawName) localStorage.setItem('hkdse_candidate_name', rawName);
      const candidateName = rawName || ui.defaultCandidate;

      const selectedTopics = TOPICS.filter((t) => this.config.selectedTopicIds.has(t.id));
      const questions = [];
      const total = this.config.count;

      // Balanced round-robin topic shuffle so all selected topics get fair representation
      const topicQueue = [];
      while (topicQueue.length < total) {
        const batch = [...selectedTopics];
        for (let i = batch.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [batch[i], batch[j]] = [batch[j], batch[i]];
        }
        topicQueue.push(...batch);
      }

      for (let i = 0; i < total; i++) {
        const topic = topicQueue[i];
        const matching =
          this.config.difficulty === 'all'
            ? topic.archetypes
            : topic.archetypes.filter((a) => a.level === this.config.difficulty);
        const archetype = helpers.pick(matching.length ? matching : topic.archetypes);
        const qData = archetype.gen(lang);
        questions.push({
          index: i,
          topicId: topic.id,
          topicNum: topic.num,
          topicTitle: topic.title,
          level: archetype.level,
          archetypeName: archetype.name,
          prompt: qData.prompt,
          options: qData.options,
          solution: qData.solution,
          selectedChoiceIdx: null,
          flagged: false,
          timeSpentMs: 0,
          fastFlag: false
        });
      }

      const now = Date.now();
      this.session = {
        startedAt: now,
        durationSec: this.config.minutes * 60,
        remainingSec: this.config.minutes * 60,
        candidateName,
        tier: this.config.tier,
        questions,
        currentIndex: 0,
        questionEnteredAt: now
      };

      this.phase = 'active';
      this.app.onLockChange(true);

      const guardInfo = await this.guard.start({
        tier: this.config.tier,
        candidateName
      });
      this.session.sessionId = guardInfo.sessionId;

      this.render();
      this._startTimer();
    }

    _startTimer() {
      this._stopTimer();
      this.timerInterval = setInterval(() => {
        if (!this.session || this.phase !== 'active') {
          this._stopTimer();
          return;
        }
        this.session.remainingSec--;
        this._updateTimerDisplay();
        if (this.session.remainingSec <= 0) {
          this.finishExam('TIMEOUT');
        }
      }, 1000);
    }

    _stopTimer() {
      if (this.timerInterval) {
        clearInterval(this.timerInterval);
        this.timerInterval = null;
      }
    }

    _flushCurrentQuestionTime() {
      if (!this.session) return;
      const now = Date.now();
      const q = this.session.questions[this.session.currentIndex];
      if (q && this.session.questionEnteredAt) {
        q.timeSpentMs += Math.max(0, now - this.session.questionEnteredAt);
      }
      this.session.questionEnteredAt = now;
    }

    // =========================================================================
    // 3. ACTIVE EXAM ARENA RENDERING & INTERACTIONS
    // =========================================================================
    _renderActiveExam() {
      if (!this.session) return;
      const ui = this.app.getUI();
      const lang = this.app.getLang();
      const s = this.session;
      const q = s.questions[s.currentIndex];
      const choices = this.getChoiceList(q, lang);
      const answeredCount = s.questions.filter((item) => item.selectedChoiceIdx !== null).length;
      const maxStrikes = this.guard.config.maxStrikes;
      const strikes = this.guard.strikeCount;
      const inFs = this.guard.isInFullscreen();
      const fsSupported = this.guard.isFullscreenSupported();
      const isUrgent = s.remainingSec <= 120;

      let statusColor = 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
      let statusLabel = ui.proctorActive;
      if (maxStrikes > 0 && strikes >= maxStrikes - 1 && strikes > 0) {
        statusColor = 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/40';
        statusLabel = ui.proctorCritical;
      } else if (strikes > 0) {
        statusColor = 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/40';
        statusLabel = ui.proctorWarning;
      }

      const letters = ['A', 'B', 'C', 'D'];
      const arenaEl = document.getElementById('examActiveArena');
      arenaEl.innerHTML = `
        <!-- Live Proctoring HUD -->
        <div class="studio-card rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 border-l-4 ${
          strikes === 0 ? 'border-l-emerald-500' : strikes >= 2 ? 'border-l-rose-500' : 'border-l-amber-500'
        }">
          <div class="flex flex-wrap items-center gap-2 sm:gap-3">
            <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-extrabold ${statusColor}">
              <span class="w-2 h-2 rounded-full bg-current proctor-beacon"></span>
              <span>${statusLabel}</span>
            </div>

            <span class="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/90 text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300">
              <i data-lucide="fingerprint" class="w-3.5 h-3.5 text-indigo-500"></i>
              ${escapeHtml(s.sessionId)}
            </span>

            <span id="examFsBadge" class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold ${
              inFs
                ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }">
              <i data-lucide="${inFs ? 'maximize-2' : 'minimize-2'}" class="w-3.5 h-3.5"></i>
              <span>${inFs ? ui.fullscreenOn : ui.fullscreenOff}</span>
            </span>

            ${!inFs && fsSupported ? `
              <button type="button" id="btnExamEnterFs" class="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold transition flex items-center gap-1">
                <i data-lucide="expand" class="w-3.5 h-3.5"></i>
                <span>${ui.enterFullscreenBtn}</span>
              </button>
            ` : ''}
          </div>

          <div class="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <!-- Strike Counter -->
            <div id="examStrikeBadge" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-extrabold ${
              strikes === 0
                ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                : 'bg-rose-500/15 border-rose-500/40 text-rose-600 dark:text-rose-400'
            }">
              <i data-lucide="shield-alert" class="w-3.5 h-3.5"></i>
              <span>${ui.strikesLabel}:</span>
              <span class="font-mono">${ui.strikesOf(strikes, maxStrikes)}</span>
            </div>

            <!-- Countdown Timer -->
            <div id="examTimerBadge" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-sm font-black border ${
              isUrgent
                ? 'bg-rose-600 text-white border-rose-500 timer-urgent'
                : 'bg-slate-900 dark:bg-slate-800 text-white border-slate-700'
            }">
              <i data-lucide="timer" class="w-4 h-4"></i>
              <span id="examTimerText">${formatMMSS(s.remainingSec)}</span>
            </div>

            <!-- Built-in Scratchpad Button -->
            <button type="button" id="btnExamScratchpad" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition">
              <i data-lucide="pen-tool" class="w-3.5 h-3.5 text-indigo-500"></i>
              <span class="hidden sm:inline">${ui.practiceScratchBtn}</span>
            </button>

            <!-- Submit Exam Button -->
            <button type="button" id="btnExamSubmitTop" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition">
              <i data-lucide="send" class="w-3.5 h-3.5"></i>
              <span>${ui.submitExamBtn}</span>
            </button>
          </div>
        </div>

        <!-- Exam Body Grid -->
        <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 exam-protected-surface">
          <!-- Main Question Area -->
          <div class="xl:col-span-8 studio-card rounded-2xl p-5 sm:p-7 flex flex-col justify-between min-h-[430px]">
            <div>
              <!-- Question Meta Header -->
              <div class="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="px-3 py-1 rounded-xl bg-indigo-600 text-white font-mono text-xs font-extrabold">
                    ${ui.questionProgress(s.currentIndex + 1, s.questions.length)}
                  </span>
                  <span class="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                    Topic ${q.topicNum} · ${this.app.L(q.topicTitle)}
                  </span>
                  <span class="px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                    q.level === 'advanced'
                      ? 'bg-purple-500/15 text-purple-600 dark:text-purple-400'
                      : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                  }">${q.level === 'advanced' ? ui.advanced : ui.foundation}</span>
                </div>

                <button type="button" id="btnExamFlag" class="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition ${
                  q.flagged
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400'
                }">
                  <i data-lucide="flag" class="w-3.5 h-3.5 ${q.flagged ? 'fill-amber-500 text-amber-500' : ''}"></i>
                  <span>${q.flagged ? ui.unflagQuestion : ui.flagQuestion}</span>
                </button>
              </div>

              <!-- Question Stem -->
              <div id="examQuestionStem" class="py-7 text-lg sm:text-xl font-bold leading-relaxed text-slate-900 dark:text-white">
                ${this.app.L(q.prompt)}
              </div>

              <!-- Options Grid -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                ${choices.map((choice, idx) => {
                  const selected = q.selectedChoiceIdx === idx;
                  return `
                    <button type="button" data-exam-choice="${idx}" class="option-card p-4 rounded-2xl border-2 text-left flex items-center gap-3.5 group ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50/80 dark:bg-indigo-500/15 shadow-sm ring-2 ring-indigo-500/20'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 hover:border-indigo-400 dark:hover:border-indigo-500/70'
                    }">
                      <span class="w-9 h-9 rounded-xl font-extrabold text-sm flex items-center justify-center shrink-0 transition ${
                        selected
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 group-hover:border-indigo-400'
                      }">${letters[idx]}</span>
                      <span class="math-choice-wrap text-base font-bold text-slate-900 dark:text-slate-100">$${choice}$</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Question Navigation Footer -->
            <div class="mt-8 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
              <button type="button" id="btnExamPrev" ${s.currentIndex === 0 ? 'disabled' : ''} class="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition">
                <i data-lucide="chevron-left" class="w-4 h-4"></i>
                <span>${ui.prevQuestion}</span>
              </button>

              <span class="text-xs font-bold text-slate-500 dark:text-slate-400 hidden sm:inline">
                ${ui.answeredProgress(answeredCount, s.questions.length)}
              </span>

              ${s.currentIndex === s.questions.length - 1
                ? `<button type="button" id="btnExamSubmitBottom" class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition">
                    <i data-lucide="check-circle" class="w-4 h-4"></i>
                    <span>${ui.submitExamBtn}</span>
                  </button>`
                : `<button type="button" id="btnExamNext" class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition">
                    <span>${ui.nextQuestion}</span>
                    <i data-lucide="chevron-right" class="w-4 h-4"></i>
                  </button>`
              }
            </div>
          </div>

          <!-- Right Sidebar: Question Navigator & Proctoring Telemetry -->
          <div class="xl:col-span-4 space-y-4">
            <div class="studio-card rounded-2xl p-5">
              <div class="flex items-center justify-between mb-3">
                <h3 class="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <i data-lucide="layout-grid" class="w-4 h-4 text-indigo-500"></i>
                  ${ui.questionPaletteTitle}
                </h3>
                <span class="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">${answeredCount}/${s.questions.length}</span>
              </div>

              <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mb-4">
                <div class="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300" style="width:${(answeredCount / s.questions.length) * 100}%"></div>
              </div>

              <div class="grid grid-cols-5 gap-2">
                ${s.questions.map((item, idx) => {
                  const isCurr = idx === s.currentIndex;
                  const isAns = item.selectedChoiceIdx !== null;
                  let cls = 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700';
                  if (isAns) cls = 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40';
                  if (isCurr) cls = 'bg-indigo-600 text-white border-indigo-500 ring-2 ring-indigo-500/30 shadow-sm';
                  return `
                    <button type="button" data-exam-jump="${idx}" class="relative h-10 rounded-xl border font-mono text-xs font-extrabold flex items-center justify-center transition hover:scale-[1.03] ${cls}">
                      ${idx + 1}
                      ${item.flagged ? '<span class="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-white dark:ring-slate-900"></span>' : ''}
                    </button>
                  `;
                }).join('')}
              </div>

              <div class="mt-4 pt-3.5 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-2 gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded bg-indigo-600"></span>${ui.paletteCurrent}</span>
                <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded bg-emerald-500/40 border border-emerald-500"></span>${ui.paletteAnswered}</span>
                <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span>${ui.paletteFlagged}</span>
                <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded bg-slate-200 dark:bg-slate-700"></span>${ui.paletteUnanswered}</span>
              </div>
            </div>

            <!-- Active Proctoring Monitor Card -->
            <div class="studio-card rounded-2xl p-4 space-y-2.5">
              <div class="flex items-center justify-between">
                <span class="text-xs font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <i data-lucide="shield" class="w-4 h-4 text-emerald-500"></i>
                  ${escapeHtml(s.candidateName)}
                </span>
                <span class="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">${s.tier}</span>
              </div>
              <div class="grid grid-cols-2 gap-2 text-[11px]">
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
                  <div class="text-slate-400">${ui.integrityMetrics.tabSwitches}</div>
                  <div class="font-mono font-extrabold text-sm mt-0.5 ${this.guard.tabSwitchCount > 0 ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'}">${this.guard.tabSwitchCount}</div>
                </div>
                <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
                  <div class="text-slate-400">${ui.integrityMetrics.violations}</div>
                  <div class="font-mono font-extrabold text-sm mt-0.5 ${strikes > 0 ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'}">${ui.strikesOf(strikes, maxStrikes)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      // Bind active exam interactions
      arenaEl.querySelectorAll('[data-exam-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-exam-choice'), 10);
          this.selectAnswer(idx);
        });
      });

      arenaEl.querySelectorAll('[data-exam-jump]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-exam-jump'), 10);
          this.goToQuestion(idx);
        });
      });

      const prevBtn = document.getElementById('btnExamPrev');
      if (prevBtn) prevBtn.addEventListener('click', () => this.goToQuestion(s.currentIndex - 1));

      const nextBtn = document.getElementById('btnExamNext');
      if (nextBtn) nextBtn.addEventListener('click', () => this.goToQuestion(s.currentIndex + 1));

      const flagBtn = document.getElementById('btnExamFlag');
      if (flagBtn) flagBtn.addEventListener('click', () => {
        q.flagged = !q.flagged;
        this._renderActiveExam();
        if (global.lucide) global.lucide.createIcons();
      });

      const fsBtn = document.getElementById('btnExamEnterFs');
      if (fsBtn) fsBtn.addEventListener('click', () => this.guard.requestFullscreen());

      const scratchBtn = document.getElementById('btnExamScratchpad');
      if (scratchBtn) scratchBtn.addEventListener('click', () => this.app.openScratchpad());

      const submitTop = document.getElementById('btnExamSubmitTop');
      const submitBot = document.getElementById('btnExamSubmitBottom');
      if (submitTop) submitTop.addEventListener('click', () => this.openSubmitModal());
      if (submitBot) submitBot.addEventListener('click', () => this.openSubmitModal());

      this.app.renderMath(arenaEl);
    }

    selectAnswer(choiceIdx) {
      if (!this.isActive()) return;
      const q = this.session.questions[this.session.currentIndex];
      const elapsedNow = Date.now() - (this.session.questionEnteredAt || Date.now());
      if (q.selectedChoiceIdx === null && q.timeSpentMs + elapsedNow < 2000) {
        q.fastFlag = true;
      }
      q.selectedChoiceIdx = choiceIdx;
      this._renderActiveExam();
      if (global.lucide) global.lucide.createIcons();
    }

    goToQuestion(index) {
      if (!this.isActive()) return;
      if (index < 0 || index >= this.session.questions.length) return;
      this._flushCurrentQuestionTime();
      this.session.currentIndex = index;
      this._renderActiveExam();
      if (global.lucide) global.lucide.createIcons();
    }

    _updateTimerDisplay() {
      if (!this.session) return;
      const textEl = document.getElementById('examTimerText');
      const badgeEl = document.getElementById('examTimerBadge');
      if (textEl) textEl.textContent = formatMMSS(this.session.remainingSec);
      if (badgeEl && this.session.remainingSec <= 120) {
        badgeEl.className = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-sm font-black border bg-rose-600 text-white border-rose-500 timer-urgent';
      }
    }

    _updateFullscreenBadge(inFs, supported) {
      if (!this.isActive()) return;
      this._renderActiveExam();
      if (global.lucide) global.lucide.createIcons();
    }

    _togglePrivacyOverlay(active) {
      const overlay = document.getElementById('examPrivacyOverlay');
      if (!overlay) return;
      const ui = this.app.getUI();
      if (active && this.isActive()) {
        const titleEl = document.getElementById('privacyShieldTitle');
        const descEl = document.getElementById('privacyShieldDesc');
        if (titleEl) titleEl.textContent = ui.privacyShieldTitle;
        if (descEl) descEl.textContent = ui.privacyShieldDesc;
        overlay.classList.remove('hidden');
      } else {
        overlay.classList.add('hidden');
      }
    }

    // =========================================================================
    // 4. VIOLATION MODAL & SUBMIT MODAL
    // =========================================================================
    _handleViolationEvent(entry, meta) {
      const ui = this.app.getUI();
      const vInfo = ui.violationTypes[entry.type] || { title: entry.type, detail: '' };

      // Update live arena HUD counters immediately
      if (this.phase === 'active') {
        this._renderActiveExam();
        if (global.lucide) global.lucide.createIcons();
      }

      const modal = document.getElementById('violationModal');
      if (!modal) return;

      const titleEl = document.getElementById('violationModalTitle');
      const badgeEl = document.getElementById('violationCountBadge');
      const typeEl = document.getElementById('violationTypeTitle');
      const detailEl = document.getElementById('violationTypeDetail');
      const metaEl = document.getElementById('violationMetaRow');
      const warnEl = document.getElementById('violationAutoSubmitWarn');
      const btnEl = document.getElementById('btnViolationAck');

      titleEl.textContent = meta.limitReached ? ui.violationModalCriticalTitle : ui.violationModalTitle;
      badgeEl.textContent = ui.violationCountBadge(meta.strikeCount, meta.maxStrikes);
      typeEl.textContent = vInfo.title;
      detailEl.textContent = vInfo.detail;

      const metaBits = [`${entry.timeStr}`, `Q${entry.questionNum}`];
      if (entry.meta) metaBits.push(entry.meta);
      metaEl.textContent = metaBits.join('  ·  ');

      if (!meta.limitReached && meta.maxStrikes > 0) {
        const left = Math.max(0, meta.maxStrikes - meta.strikeCount);
        warnEl.textContent = ui.violationAutoSubmitWarn(left);
        warnEl.classList.remove('hidden');
      } else {
        warnEl.classList.add('hidden');
      }

      if (meta.limitReached) {
        btnEl.textContent = ui.violationViewReportBtn;
        btnEl.onclick = () => {
          modal.classList.add('hidden');
        };
      } else if (entry.needsFullscreenRestore && this.guard.isFullscreenSupported()) {
        btnEl.textContent = ui.violationReturnFsBtn;
        btnEl.onclick = async () => {
          modal.classList.add('hidden');
          await this.guard.requestFullscreen();
        };
      } else {
        btnEl.textContent = ui.violationReturnBtn;
        btnEl.onclick = () => {
          modal.classList.add('hidden');
        };
      }

      modal.classList.remove('hidden');
      if (global.lucide) global.lucide.createIcons();
    }

    _handleViolationLimit(entry, summary) {
      this.finishExam('VIOLATION_LIMIT');
    }

    openSubmitModal() {
      if (!this.isActive()) return;
      const ui = this.app.getUI();
      const unanswered = this.session.questions.filter((q) => q.selectedChoiceIdx === null).length;

      const modal = document.getElementById('submitExamModal');
      document.getElementById('submitExamTitle').textContent = ui.confirmSubmitTitle;
      document.getElementById('submitExamDesc').textContent =
        unanswered === 0 ? ui.confirmSubmitAllDone : ui.confirmSubmitUnanswered(unanswered);
      document.getElementById('btnCancelSubmit').textContent = ui.cancelBtn;
      document.getElementById('btnConfirmSubmit').textContent = ui.confirmSubmitAction;

      document.getElementById('btnCancelSubmit').onclick = () => modal.classList.add('hidden');
      document.getElementById('btnConfirmSubmit').onclick = () => {
        modal.classList.add('hidden');
        this.finishExam('MANUAL');
      };

      modal.classList.remove('hidden');
    }

    // =========================================================================
    // 5. FINISH EXAM & BUILD INTEGRITY REPORT
    // =========================================================================
    finishExam(reason = 'MANUAL') {
      if (!this.session) return;
      this._flushCurrentQuestionTime();
      this._stopTimer();

      const proctorSummary = this.guard.getSummary();
      this.guard.stop({ exitFullscreen: true });
      this.app.onLockChange(false);

      const s = this.session;
      const endedAt = Date.now();
      const elapsedSec = Math.max(1, Math.round((endedAt - s.startedAt) / 1000));

      let correctCount = 0;
      let fastCount = 0;
      const topicStatsMap = {};

      const evaluatedQuestions = s.questions.map((q) => {
        const correctIdx = this.getCorrectIndex(q);
        const isCorrect = q.selectedChoiceIdx === correctIdx;
        if (isCorrect) correctCount++;
        if (q.fastFlag) fastCount++;

        if (!topicStatsMap[q.topicId]) {
          topicStatsMap[q.topicId] = {
            topicId: q.topicId,
            topicNum: q.topicNum,
            topicTitle: q.topicTitle,
            correct: 0,
            total: 0
          };
        }
        topicStatsMap[q.topicId].total++;
        if (isCorrect) topicStatsMap[q.topicId].correct++;

        return {
          ...q,
          correctIdx,
          isCorrect,
          timeSpentSec: Math.max(1, Math.round(q.timeSpentMs / 1000))
        };
      });

      const totalQuestions = evaluatedQuestions.length;
      const pct = Math.round((correctCount / totalQuestions) * 100);
      const dse = estimateDseLevel(pct);
      const integrityStatus = reason === 'VIOLATION_LIMIT' ? 'FLAGGED' : proctorSummary.integrityStatus;

      const verificationHash = global.AntiCheatGuard.computeHash({
        sessionId: proctorSummary.sessionId,
        candidate: s.candidateName,
        score: `${correctCount}/${totalQuestions}`,
        violations: proctorSummary.strikeCount,
        reason,
        endedAt
      });

      const nowDate = new Date(endedAt);
      const dateFull = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}-${String(nowDate.getDate()).padStart(2, '0')} ${String(nowDate.getHours()).padStart(2, '0')}:${String(nowDate.getMinutes()).padStart(2, '0')}`;
      const dateShort = `${String(nowDate.getMonth() + 1).padStart(2, '0')}/${String(nowDate.getDate()).padStart(2, '0')} ${String(nowDate.getHours()).padStart(2, '0')}:${String(nowDate.getMinutes()).padStart(2, '0')}`;

      this.lastReport = {
        sessionId: proctorSummary.sessionId,
        candidateName: s.candidateName,
        tier: s.tier,
        reason,
        startedAt: s.startedAt,
        endedAt,
        dateFull,
        dateShort,
        elapsedSec,
        avgSpeedSec: Math.max(1, Math.round(elapsedSec / totalQuestions)),
        correctCount,
        totalQuestions,
        pct,
        dseLevel: dse.level,
        dseStyle: dse,
        fastCount,
        integrityStatus,
        proctor: proctorSummary,
        verificationHash,
        topicBreakdown: Object.values(topicStatsMap).sort((a, b) => a.topicNum.localeCompare(b.topicNum)),
        questions: evaluatedQuestions
      };

      // Persist compact record into app history
      this.app.saveExamRecord({
        sessionId: this.lastReport.sessionId,
        candidateName: this.lastReport.candidateName,
        dateFull: this.lastReport.dateFull,
        dateShort: this.lastReport.dateShort,
        tier: this.lastReport.tier,
        reason: this.lastReport.reason,
        correctCount,
        totalQuestions,
        pct,
        dseLevel: dse.level,
        elapsedSec,
        strikeCount: proctorSummary.strikeCount,
        tabSwitchCount: proctorSummary.tabSwitchCount,
        totalAwaySec: Math.round(proctorSummary.totalAwayMs / 1000),
        integrityStatus,
        verificationHash,
        violations: proctorSummary.violations
      });

      this.session = null;
      this.phase = 'report';
      this.reviewFilter = 'all';
      this.render();
    }

    // =========================================================================
    // 6. REPORT & INTEGRITY CERTIFICATE RENDERING
    // =========================================================================
    _renderReport() {
      const r = this.lastReport;
      if (!r) return;
      const ui = this.app.getUI();
      const lang = this.app.getLang();
      const letters = ['A', 'B', 'C', 'D'];
      const intInfo = ui.integrityStatuses[r.integrityStatus] || ui.integrityStatuses.VERIFIED;

      const intBannerCls =
        r.integrityStatus === 'VERIFIED'
          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-800 dark:text-emerald-200'
          : r.integrityStatus === 'CAUTION'
            ? 'bg-amber-500/15 border-amber-500/40 text-amber-800 dark:text-amber-200'
            : 'bg-rose-500/15 border-rose-500/40 text-rose-800 dark:text-rose-200';
      const intIcon =
        r.integrityStatus === 'VERIFIED'
          ? 'shield-check'
          : r.integrityStatus === 'CAUTION'
            ? 'shield-alert'
            : 'shield-x';

      const filteredQs = r.questions.filter((q) => {
        if (this.reviewFilter === 'wrong') return !q.isCorrect;
        if (this.reviewFilter === 'flagged') return q.flagged;
        return true;
      });

      const reportEl = document.getElementById('examReportView');
      reportEl.innerHTML = `
        <div class="space-y-6 fade-in-up">
          <!-- Score & DSE Grade Hero -->
          <div class="studio-card rounded-2xl p-6 sm:p-7">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-5 border-b border-slate-200/80 dark:border-slate-800">
              <div>
                <div class="flex flex-wrap items-center gap-2 mb-2">
                  <span class="px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-mono text-xs font-bold">${r.sessionId}</span>
                  <span class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold">${escapeHtml(r.candidateName)}</span>
                  <span class="text-xs font-mono text-slate-400">${r.dateFull}</span>
                </div>
                <h2 class="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">${ui.reportTitle}</h2>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  ${ui.reportSubmitReason}：<strong class="text-slate-700 dark:text-slate-200">${ui.submitReasons[r.reason] || r.reason}</strong>
                  · Hash: <span class="font-mono">${r.verificationHash}</span>
                </p>
              </div>

              <div class="flex flex-wrap items-center gap-2">
                <button type="button" id="btnExportReport" class="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition">
                  <i data-lucide="download" class="w-4 h-4"></i>
                  <span>${ui.exportReportBtn}</span>
                </button>
                <button type="button" id="btnCopyReport" class="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition">
                  <i data-lucide="copy" class="w-4 h-4"></i>
                  <span>${ui.copySummaryBtn}</span>
                </button>
                <button type="button" id="btnRetakeExam" class="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition">
                  <i data-lucide="rotate-cw" class="w-4 h-4"></i>
                  <span>${ui.retakeExamBtn}</span>
                </button>
                <button type="button" id="btnBackToStudy" class="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition">
                  ${ui.backToStudyBtn}
                </button>
              </div>
            </div>

            <!-- 4 KPI Metrics -->
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
              <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800">
                <div class="text-xs font-bold text-slate-500 dark:text-slate-400">${ui.reportScore}</div>
                <div class="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
                  ${r.correctCount} <span class="text-base font-bold text-slate-400">/ ${r.totalQuestions}</span>
                </div>
                <div class="text-xs font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">${r.pct}%</div>
              </div>

              <div class="p-4 rounded-2xl bg-gradient-to-br ${r.dseStyle.color} text-white shadow-md">
                <div class="text-xs font-bold text-white/80">${ui.reportDseLevel}</div>
                <div class="text-3xl font-black mt-1 tracking-tight">Level ${r.dseLevel}</div>
                <div class="text-[11px] text-white/80 mt-0.5">Paper 2 MC Reference</div>
              </div>

              <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800">
                <div class="text-xs font-bold text-slate-500 dark:text-slate-400">${ui.reportDuration}</div>
                <div class="text-2xl sm:text-3xl font-black font-mono text-slate-900 dark:text-white mt-1">${formatMMSS(r.elapsedSec)}</div>
                <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">${ui.reportAvgSpeed}: ${r.avgSpeedSec}s</div>
              </div>

              <div class="p-4 rounded-2xl border ${intBannerCls}">
                <div class="text-xs font-bold opacity-80">${ui.integrityMetrics.violations}</div>
                <div class="text-2xl sm:text-3xl font-black font-mono mt-1">${r.proctor.strikeCount}</div>
                <div class="text-[11px] font-bold mt-0.5 truncate">${r.integrityStatus}</div>
              </div>
            </div>
          </div>

          <!-- Anti-Cheat Integrity Audit & Topic Breakdown Grid -->
          <div class="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <!-- Integrity Certificate & Audit Timeline -->
            <div class="xl:col-span-7 studio-card rounded-2xl p-5 sm:p-6 space-y-4">
              <h3 class="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <i data-lucide="shield-check" class="w-4 h-4 text-indigo-500"></i>
                ${ui.integritySectionTitle}
              </h3>

              <div class="p-4 rounded-2xl border flex items-start gap-3.5 ${intBannerCls}">
                <i data-lucide="${intIcon}" class="w-7 h-7 shrink-0 mt-0.5"></i>
                <div>
                  <div class="font-extrabold text-sm sm:text-base">${intInfo.label}</div>
                  <p class="text-xs opacity-90 mt-1 leading-relaxed">${intInfo.desc}</p>
                </div>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
                  <div class="text-slate-500 dark:text-slate-400">${ui.integrityMetrics.tabSwitches}</div>
                  <div class="font-mono font-black text-base mt-0.5 text-slate-900 dark:text-white">${r.proctor.tabSwitchCount}</div>
                </div>
                <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
                  <div class="text-slate-500 dark:text-slate-400">${ui.integrityMetrics.totalAway}</div>
                  <div class="font-mono font-black text-base mt-0.5 text-slate-900 dark:text-white">${Math.round(r.proctor.totalAwayMs / 1000)}s</div>
                </div>
                <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
                  <div class="text-slate-500 dark:text-slate-400">${ui.integrityMetrics.fastAnswers}</div>
                  <div class="font-mono font-black text-base mt-0.5 text-slate-900 dark:text-white">${r.fastCount}</div>
                </div>
                <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
                  <div class="text-slate-500 dark:text-slate-400">${ui.integrityMetrics.proctorMode}</div>
                  <div class="font-mono font-black text-base mt-0.5 uppercase text-indigo-600 dark:text-indigo-400">${r.tier}</div>
                </div>
              </div>

              <div>
                <h4 class="text-xs font-extrabold text-slate-500 dark:text-slate-400 mb-2">${ui.auditLogTitle}</h4>
                ${r.proctor.violations.length === 0
                  ? `<div class="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                      <i data-lucide="sparkles" class="w-4 h-4"></i>
                      <span>${ui.auditLogEmpty}</span>
                    </div>`
                  : `<div class="space-y-2 max-h-56 overflow-y-auto pr-1">
                      ${r.proctor.violations.map((v) => {
                        const vInfo = ui.violationTypes[v.type] || { title: v.type };
                        const awaySec = v.awayMs ? Math.max(1, Math.round(v.awayMs / 1000)) : 0;
                        return `
                          <div class="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-between gap-3 text-xs">
                            <div class="flex items-center gap-2.5 min-w-0">
                              <span class="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-700 dark:text-rose-300 font-mono font-bold shrink-0">#${v.id}</span>
                              <div class="min-w-0">
                                <div class="font-bold text-slate-800 dark:text-slate-100 truncate">${vInfo.title}</div>
                                <div class="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                                  ${v.timeStr} · Q${v.questionNum}${v.meta ? ` · ${escapeHtml(v.meta)}` : ''}${awaySec ? ` · ${ui.violationAwayDuration(awaySec)}` : ''}
                                </div>
                              </div>
                            </div>
                          </div>
                        `;
                      }).join('')}
                    </div>`
                }
              </div>
            </div>

            <!-- Topic Breakdown -->
            <div class="xl:col-span-5 studio-card rounded-2xl p-5 sm:p-6">
              <h3 class="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2 mb-4">
                <i data-lucide="bar-chart-3" class="w-4 h-4 text-indigo-500"></i>
                ${ui.topicBreakdownTitle}
              </h3>
              <div class="space-y-3 max-h-80 overflow-y-auto pr-1">
                ${r.topicBreakdown.map((tb) => {
                  const tpPct = Math.round((tb.correct / tb.total) * 100);
                  const barCls = tpPct >= 80 ? 'bg-emerald-500' : tpPct >= 50 ? 'bg-amber-500' : 'bg-rose-500';
                  return `
                    <div>
                      <div class="flex items-center justify-between text-xs font-bold mb-1">
                        <span class="text-slate-700 dark:text-slate-200 truncate pr-2">
                          <span class="font-mono text-slate-400 mr-1">${tb.topicNum}</span>${this.app.L(tb.topicTitle)}
                        </span>
                        <span class="font-mono shrink-0 text-slate-600 dark:text-slate-300">${tb.correct}/${tb.total} (${tpPct}%)</span>
                      </div>
                      <div class="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div class="h-full ${barCls} rounded-full transition-all" style="width:${tpPct}%"></div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          <!-- Question-by-Question Review -->
          <div class="studio-card rounded-2xl p-5 sm:p-6 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <h3 class="text-sm font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <i data-lucide="file-check-2" class="w-4 h-4 text-indigo-500"></i>
                ${ui.reviewSectionTitle}
              </h3>
              <div class="flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 gap-1 text-xs font-bold">
                ${[
                  { id: 'all', label: `${ui.reviewFilterAll} (${r.questions.length})` },
                  { id: 'wrong', label: `${ui.reviewFilterWrong} (${r.questions.filter((q) => !q.isCorrect).length})` },
                  { id: 'flagged', label: `${ui.reviewFilterFlagged} (${r.questions.filter((q) => q.flagged).length})` }
                ].map((tab) => `
                  <button type="button" data-review-filter="${tab.id}" class="px-3 py-1.5 rounded-lg transition ${
                    this.reviewFilter === tab.id
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }">${tab.label}</button>
                `).join('')}
              </div>
            </div>

            <div class="space-y-4">
              ${filteredQs.map((q) => {
                const choices = this.getChoiceList(q, lang);
                const userAnsStr = q.selectedChoiceIdx !== null ? `${letters[q.selectedChoiceIdx]}. $${choices[q.selectedChoiceIdx]}$` : ui.unanswered;
                const corrAnsStr = `${letters[q.correctIdx]}. $${choices[q.correctIdx]}$`;
                const solLines = q.solution[lang] || q.solution.zh || [];
                return `
                  <div class="rounded-2xl p-4 sm:p-5 border ${
                    q.isCorrect
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : 'border-rose-500/30 bg-rose-500/5'
                  }">
                    <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="w-7 h-7 rounded-lg font-mono text-xs font-black flex items-center justify-center ${
                          q.isCorrect ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                        }">${q.index + 1}</span>
                        <span class="text-xs font-bold text-slate-600 dark:text-slate-300">Topic ${q.topicNum} · ${this.app.L(q.topicTitle)}</span>
                        ${q.flagged ? `<span class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-bold">⚑ ${ui.paletteFlagged}</span>` : ''}
                      </div>
                      <span class="text-[11px] font-mono text-slate-500 dark:text-slate-400">${ui.timeSpentSec(q.timeSpentSec)}</span>
                    </div>

                    <div class="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed mb-3">${this.app.L(q.prompt)}</div>

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm mb-3">
                      <div class="p-3 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800">
                        <span class="text-[11px] font-bold text-slate-400 block mb-0.5">${ui.yourAnswer}</span>
                        <span class="font-bold ${q.isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}">${userAnsStr}</span>
                      </div>
                      <div class="p-3 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-emerald-500/30">
                        <span class="text-[11px] font-bold text-slate-400 block mb-0.5">${ui.correctAnswer}</span>
                        <span class="font-bold text-emerald-700 dark:text-emerald-300">${corrAnsStr}</span>
                      </div>
                    </div>

                    <div class="p-3.5 rounded-xl bg-white/75 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 text-xs sm:text-sm space-y-1.5 text-slate-700 dark:text-slate-200 leading-relaxed">
                      <div class="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">${ui.solutionHeading}</div>
                      ${solLines.map((line) => `<p>${line}</p>`).join('')}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;

      // Bind report buttons
      reportEl.querySelectorAll('[data-review-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.reviewFilter = btn.getAttribute('data-review-filter');
          this._renderReport();
          if (global.lucide) global.lucide.createIcons();
        });
      });

      document.getElementById('btnExportReport').addEventListener('click', () => this._exportReportTxt());
      document.getElementById('btnCopyReport').addEventListener('click', () => this._copyReportSummary());
      document.getElementById('btnRetakeExam').addEventListener('click', () => {
        this.phase = 'lobby';
        this.render();
      });
      document.getElementById('btnBackToStudy').addEventListener('click', () => {
        this.phase = 'lobby';
        this.app.exitToStudy();
      });

      this.app.renderMath(reportEl);
    }

    _buildPlainTextReport() {
      const r = this.lastReport;
      if (!r) return '';
      const ui = this.app.getUI();
      const lines = [
        '============================================================',
        `HKDSE MATH PROCTORED EXAM & INTEGRITY REPORT`,
        '============================================================',
        `Session ID        : ${r.sessionId}`,
        `Verification Hash : ${r.verificationHash}`,
        `Candidate         : ${r.candidateName}`,
        `Completed At      : ${r.dateFull}`,
        `Proctoring Tier   : ${r.tier.toUpperCase()}`,
        `Submission Reason : ${ui.submitReasons[r.reason] || r.reason}`,
        '------------------------------------------------------------',
        `Score             : ${r.correctCount} / ${r.totalQuestions} (${r.pct}%)`,
        `Est. DSE Level    : Level ${r.dseLevel}`,
        `Time Taken        : ${formatMMSS(r.elapsedSec)} (Avg ${r.avgSpeedSec}s / Q)`,
        '------------------------------------------------------------',
        `INTEGRITY STATUS  : ${r.integrityStatus}`,
        `Total Violations  : ${r.proctor.strikeCount}`,
        `Tab / Focus Loss  : ${r.proctor.tabSwitchCount}`,
        `Total Away Time   : ${Math.round(r.proctor.totalAwayMs / 1000)}s`,
        `Ultra-Fast (<2s)  : ${r.fastCount}`,
        '------------------------------------------------------------',
        'PROCTORING AUDIT LOG:'
      ];
      if (r.proctor.violations.length === 0) {
        lines.push('  [CLEAN] No violations detected.');
      } else {
        r.proctor.violations.forEach((v) => {
          const away = v.awayMs ? ` (away ~${Math.max(1, Math.round(v.awayMs / 1000))}s)` : '';
          lines.push(`  #${v.id} [${v.timeStr}] Q${v.questionNum} - ${v.type}${v.meta ? ` (${v.meta})` : ''}${away}`);
        });
      }
      lines.push('------------------------------------------------------------');
      lines.push('TOPIC BREAKDOWN:');
      r.topicBreakdown.forEach((tb) => {
        const tpPct = Math.round((tb.correct / tb.total) * 100);
        lines.push(`  Topic ${tb.topicNum} ${tb.topicTitle.zh} (${tb.topicTitle.en}): ${tb.correct}/${tb.total} (${tpPct}%)`);
      });
      lines.push('============================================================');
      return lines.join('\n');
    }

    _exportReportTxt() {
      const text = this._buildPlainTextReport();
      if (!text) return;
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `HKDSE-Report-${this.lastReport.sessionId}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    async _copyReportSummary() {
      const ui = this.app.getUI();
      const text = this._buildPlainTextReport();
      try {
        await navigator.clipboard.writeText(text);
        this.app.showToast(ui.copiedToast, 'success');
      } catch (e) {
        this._exportReportTxt();
      }
    }
  }

  global.ExamEngine = ExamEngine;
})(window);
