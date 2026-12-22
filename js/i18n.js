/**
 * Bilingual UI Dictionary (Traditional Chinese / English)
 * HKDSE Mathematics Interactive Studio & Proctored Exam Suite
 */
(function (global) {
  'use strict';

  const UI_TEXT = {
    zh: {
      // Brand & Header
      brandTitle: 'HKDSE 數學實戰推導大師',
      brandSubtitle: '15 大核心課題 · 45 動態圖解 · 防作弊模擬考場',
      brandBadge: 'DSE Studio 2.0',
      langShort: '繁中 / EN',
      streak: '連勝',
      mastered: '已掌握',
      accuracy: '準確率',
      formulasBtn: '公式速查',
      analyticsBtn: '學習報告',
      themeAria: '切換淺色或深色主題',

      // Sidebar
      sidebarTitle: 'HKDSE 必修課程核心目錄',
      sidebarSubtitle: '按課程範疇分類 · 點擊切換課題',
      searchPlaceholder: '搜尋課題名稱或編號...',
      noSearchResults: '找不到相符的課題',
      overallProgress: '課程探索進度',
      sidebarExamCtaTitle: '全科防作弊模擬考場',
      sidebarExamCtaSub: '限時卷二 MC · 切屏監控 · 誠信報告',
      sidebarExamCtaBadge: '防作弊',
      topicSolvedShort: (n) => `${n} 題`,

      // Main Tabs
      tabDerivation: '動畫推導演示',
      tabPractice: '本課實戰題庫',
      tabExam: '防作弊模擬測驗',
      tabExamBadge: '監考',

      // Derivation Studio
      exampleType: '精選例題',
      examplePrefix: '例題',
      reset: '重置',
      prev: '上一步',
      next: '下一步',
      autoPlay: '自動播放',
      pausePlay: '暫停播放',
      speedLabel: '速度',
      stepCounter: (curr, total) => `步驟 ${curr} / ${total}`,
      currentStepTag: '當前步驟',
      visualStage: '動態幾何與代數圖解',
      questionHeader: 'DSE 經典題目',
      examTipTitle: 'DSE 評分重點與常犯伏位',
      keyboardHint: '快捷鍵：← / → 切換步驟 · Space 自動播放 · R 重置',
      derivationToPractice: '立即實戰演練本課',
      derivationToTopicQuiz: '本課防作弊小測',

      // Practice Mode
      infiniteBadge: '無限隨機參數題庫',
      foundation: '基礎 Foundation',
      advanced: '進階 Advanced',
      allLevels: '全部難度',
      archetypePrefix: '考點題型',
      topicSolvedStat: (n) => `本課題累計答對：${n} 題`,
      practiceHeader: '本課實戰演練',
      newQuestion: '下一題',
      practiceTopicExamBtn: '本課限時防作弊測驗',
      practiceScratchBtn: '草稿紙',
      practiceKeyboardHint: '快捷鍵：A-D 或 1-4 作答 · Enter 生成下一題',
      correctTitle: '答對了！DSE 穩奪分數',
      correctSub: (s) => `目前連勝紀錄：${s} 題，繼續保持手感！`,
      wrongTitle: '差一點點！檢視解題關鍵步驟',
      wrongSub: '下方已展開完整標準步驟，建議先理解伏位再按「下一題」。',
      toggleSolution: '收起 / 展開步驟詳解',
      solutionHeading: '標準解題步驟',

      // Formula Drawer
      formulaDrawerTitle: 'HKDSE 必考核心公式速查',
      formulaDrawerSub: '溫習與練習模式可用 · 進入防作弊測驗後將自動鎖定隱藏',
      formulaLockedNotice: '測驗進行中已自動鎖定公式表',

      // Scratchpad
      scratchpadTitle: '互動運算草稿紙',
      scratchpadSub: '直接在視窗內手寫計算，無需切換程式觸發防作弊警告',
      scratchPen: '畫筆',
      scratchHighlighter: '螢光筆',
      scratchEraser: '擦膠',
      scratchUndo: '復原',
      scratchClear: '清空',

      // Exam Lobby (Setup)
      examBannerBadge: 'PROCTORED EXAM',
      examBannerTag: '防作弊實時監考考場',
      examBannerTitle: 'HKDSE 模擬測驗中心',
      examBannerSub: '真實計時卷二選擇題環境，內置全螢幕鎖定、切屏偵測、防複製與開發者工具攔截，自動生成成績與誠信審計報告。',
      candidateNameLabel: '考生姓名 / 學號（將顯示於動態防洩漏浮水印）',
      candidateNamePlaceholder: '例如：陳大文 / S6A-12（留空則使用預設編號）',
      defaultCandidate: 'DSE 應考同學',
      presetSectionTitle: '選擇測驗模式',
      presets: {
        quick: { name: '快速熱身小測', meta: '5 題 · 8 分鐘 · 全課題' },
        standard: { name: '標準模擬測驗', meta: '10 題 · 15 分鐘 · 全課題' },
        paper2: { name: '卷二進階全科', meta: '15 題 · 25 分鐘 · 全課題' },
        custom: { name: '自訂測驗設定', meta: '自由選擇課題、題數與時間' }
      },
      customConfigTitle: '自訂測驗參數',
      questionCountLabel: '題目數量',
      timeLimitLabel: '測驗限時（分鐘）',
      difficultyLabel: '題目難度',
      topicScopeLabel: '考核課題範圍',
      selectAllTopics: '全選 15 課',
      clearTopics: '清除',
      selectCurrentTopicOnly: '僅選目前課題',
      topicsSelectedCount: (n) => `已選 ${n} / 15 課`,
      needAtLeastOneTopic: '請至少選擇 1 個課題以開始測驗。',

      // Anti-cheat levels
      proctorLevelTitle: '防作弊監考級別',
      proctorLevels: {
        strict: {
          name: '嚴格監考模式（推薦）',
          badge: '3 次違規自動交卷',
          desc: '強制全螢幕鎖定、偵測切分頁／失焦／分屏縮放、禁止複製與右鍵、攔截 F12／截圖快捷鍵、動態浮水印與失焦自動模糊護盾。'
        },
        standard: {
          name: '標準監考模式',
          badge: '5 次違規自動交卷',
          desc: '不強制全螢幕，持續監測切分頁／視窗失焦、禁止複製與右鍵、攔截開發者快捷鍵與動態防洩漏浮水印。'
        },
        monitor: {
          name: '誠信記錄模式（不強制交卷）',
          badge: '僅記錄於審計報告',
          desc: '記錄所有切屏、複製嘗試與異常行為並完整寫入測驗誠信報告，但不會中斷作答。'
        }
      },
      rulesTitle: '考場防作弊規則確認',
      rulesList: [
        '測驗開始後，側邊欄、動畫推導演示及公式速查表將全面鎖定隱藏。',
        '系統會即時偵測切換瀏覽器分頁、切換應用程式、退出全螢幕及拖動分屏視窗。',
        '測驗畫面禁止選取文字、複製貼上、滑鼠右鍵及開發者工具快捷鍵（F12 / Ctrl+Shift+I 等）。',
        '當視窗失去焦點或偵測到截圖鍵時，試題畫面會立即啟動模糊保護罩；可使用內置草稿紙進行計算。'
      ],
      agreeRulesLabel: '我已閱讀並同意遵守以上考場誠信規則，準備開始測驗',
      startExamBtn: '進入考場並開始防作弊測驗',
      recentExamsTitle: '最近測驗紀錄',
      noExamHistory: '尚無測驗紀錄。完成一次模擬測驗後，成績與誠信報告會自動儲存在本機。',

      // Active Proctored Exam UI
      proctorActive: '防作弊監考運行中',
      proctorWarning: '監考警告',
      proctorCritical: '即將強制交卷',
      fullscreenOn: '全螢幕已鎖定',
      fullscreenOff: '非全螢幕',
      enterFullscreenBtn: '進入全螢幕',
      strikesLabel: '違規紀錄',
      strikesOf: (c, m) => (m > 0 ? `${c} / ${m}` : `${c} 次`),
      timeRemaining: '剩餘時間',
      questionProgress: (curr, total) => `第 ${curr} / ${total} 題`,
      answeredProgress: (done, total) => `已答 ${done} / ${total}`,
      flagQuestion: '標記稍後覆核',
      unflagQuestion: '已標記覆核',
      prevQuestion: '上一題',
      nextQuestion: '下一題',
      submitExamBtn: '提交試卷',
      confirmSubmitTitle: '確認提交模擬試卷？',
      confirmSubmitAllDone: '你已完成所有題目。提交後將立即鎖定答案並生成成績與誠信審計報告。',
      confirmSubmitUnanswered: (n) => `尚有 ${n} 題未作答。確定要立即提交試卷嗎？`,
      cancelBtn: '返回檢查',
      confirmSubmitAction: '確認交卷',
      questionPaletteTitle: '題號導航',
      paletteCurrent: '當前',
      paletteAnswered: '已答',
      paletteFlagged: '已標記',
      paletteUnanswered: '未答',
      privacyShieldTitle: '安全護盾已啟動 — 試題內容已遮蔽',
      privacyShieldDesc: '偵測到視窗失焦或安全事件，請返回考場視窗繼續作答。',

      // Violation Modal & Types
      violationModalTitle: '偵測到考場異常行為',
      violationModalCriticalTitle: '已達違規上限 — 試卷已自動強制提交',
      violationReturnBtn: '知悉並返回考場',
      violationReturnFsBtn: '恢復全螢幕並返回考場',
      violationViewReportBtn: '查看成績與誠信報告',
      violationCountBadge: (c, m) => (m > 0 ? `違規警告 ${c} / ${m}` : `異常記錄 #${c}`),
      violationAutoSubmitWarn: (left) =>
        left === 1
          ? '注意：再發生 1 次違規將立即自動強制交卷並標記異常！'
          : `注意：剩餘 ${left} 次機會，達上限後系統將自動強制交卷。`,
      violationAwayDuration: (sec) => `離開畫面約 ${sec} 秒`,
      violationTypes: {
        TAB_SWITCH: {
          title: '切換瀏覽器分頁或最小化視窗',
          detail: '系統偵測到頁面進入隱藏狀態（Visibility Hidden）。測驗期間請勿切換至其他分頁或程式。'
        },
        WINDOW_BLUR: {
          title: '視窗失去焦點（切換應用程式或分屏操作）',
          detail: '系統偵測到你點擊了考場視窗以外的區域或切換至其他軟件。'
        },
        EXIT_FULLSCREEN: {
          title: '退出全螢幕考場模式',
          detail: '嚴格監考模式要求全程維持全螢幕，請立即點擊下方按鈕恢復全螢幕。'
        },
        SPLIT_SCREEN_RESIZE: {
          title: '視窗尺寸異常縮窄（疑似分屏查閱）',
          detail: '偵測到瀏覽器視窗寬度大幅縮小，請保持最大化視窗作答。'
        },
        COPY_PASTE_ATTEMPT: {
          title: '嘗試複製、剪下或貼上試題內容',
          detail: '考場已禁止任何選取、複製與貼上操作以保障試題安全。'
        },
        CONTEXT_MENU: {
          title: '嘗試開啟滑鼠右鍵選單',
          detail: '測驗期間已停用右鍵選單（防止檢查原始碼或即時搜尋）。'
        },
        FORBIDDEN_SHORTCUT: {
          title: '觸發受限系統快捷鍵',
          detail: '測驗期間禁止使用開發者工具、列印、儲存、頁內搜尋或截圖等快捷鍵。'
        },
        DEVTOOLS_DETECTED: {
          title: '偵測到開發者工具（DevTools）面板開啟',
          detail: '請立即關閉瀏覽器開發者工具以維持考場誠信。'
        },
        SCREENSHOT_ATTEMPT: {
          title: '偵測到截圖按鍵（PrintScreen）',
          detail: '系統已自動啟動畫面模糊保護並記錄本次事件。'
        }
      },

      // Exam Results & Integrity Report
      reportTitle: 'HKDSE 模擬測驗成績與誠信報告',
      reportSessionId: '考場編號',
      reportCandidate: '考生',
      reportScore: '總得分',
      reportDseLevel: '推算 DSE 等級',
      reportDuration: '作答用時',
      reportAvgSpeed: '平均每題用時',
      reportSubmitReason: '交卷狀態',
      submitReasons: {
        MANUAL: '正常手動交卷',
        TIMEOUT: '限時屆滿自動交卷',
        VIOLATION_LIMIT: '達防作弊違規上限，系統強制交卷'
      },
      integritySectionTitle: '考場防作弊誠信認證',
      integrityStatuses: {
        VERIFIED: { label: '高度可信 · 零違規通過', desc: '全程未偵測到切屏、複製或考場異常行為，成績具備完整可信度。' },
        CAUTION: { label: '輕微異常 · 附審計記錄', desc: '測驗期間偵測到少量考場異常事件，已完整記錄時間點供覆核。' },
        FLAGGED: { label: '高風險異常 · 強制終止 / 多次違規', desc: '測驗期間發生多次防作弊違規或觸發強制交卷，建議重新於獨立環境作答。' }
      },
      integrityMetrics: {
        violations: '違規總次數',
        tabSwitches: '切屏 / 失焦次數',
        totalAway: '累計離開考場時間',
        fastAnswers: '極速作答 (<2秒)',
        proctorMode: '監考模式'
      },
      auditLogTitle: '防作弊審計事件時間軸',
      auditLogEmpty: '全程零違規事件 — 完美的考場誠信紀錄！',
      topicBreakdownTitle: '各課題表現診斷',
      reviewSectionTitle: '逐題詳解與覆核',
      reviewFilterAll: '全部題目',
      reviewFilterWrong: '只看錯題',
      reviewFilterFlagged: '已標記題目',
      yourAnswer: '你的答案',
      correctAnswer: '正確答案',
      unanswered: '未作答',
      timeSpentSec: (s) => `用時 ${s} 秒`,
      exportReportBtn: '匯出誠信報告 (.txt)',
      copySummaryBtn: '複製報告摘要',
      copiedToast: '已複製測驗報告摘要！',
      retakeExamBtn: '返回考場再開新卷',
      backToStudyBtn: '返回動畫推導溫習',

      // Analytics Modal
      analyticsTitle: '個人學習進度與測驗檔案',
      analyticsSub: '自動儲存於瀏覽器本機 · 隨時檢視強弱項與歷次誠信紀錄',
      analyticsExplored: '已探索課題',
      analyticsTotalSolved: '累計答對題數',
      analyticsBestStreak: '最佳連勝紀錄',
      analyticsExamsTaken: '已完成模擬測驗',
      analyticsTopicGridTitle: '15 大核心課題掌握分佈',
      analyticsHistoryTitle: '歷史模擬測驗與誠信紀錄',
      resetDataBtn: '重設所有本機紀錄',
      resetDataConfirm: '確定要清除所有練習統計與測驗歷史嗎？此操作無法復原。',
      closeBtn: '關閉'
    },

    en: {
      // Brand & Header
      brandTitle: 'HKDSE Math Mastery Studio',
      brandSubtitle: '15 Core Topics · 45 Animated Visuals · Proctored Exam Arena',
      brandBadge: 'DSE Studio 2.0',
      langShort: 'EN / 繁中',
      streak: 'Streak',
      mastered: 'Mastered',
      accuracy: 'Accuracy',
      formulasBtn: 'Formulas',
      analyticsBtn: 'Analytics',
      themeAria: 'Toggle light or dark theme',

      // Sidebar
      sidebarTitle: 'HKDSE 15 Core Syllabus Topics',
      sidebarSubtitle: 'Grouped by official HKEAA strands',
      searchPlaceholder: 'Search topics or numbers...',
      noSearchResults: 'No matching topics found',
      overallProgress: 'Syllabus Exploration',
      sidebarExamCtaTitle: 'Proctored Mock Exam Arena',
      sidebarExamCtaSub: 'Timed Paper 2 MC · Anti-Cheat · Integrity Report',
      sidebarExamCtaBadge: 'PROCTORED',
      topicSolvedShort: (n) => `${n} solved`,

      // Main Tabs
      tabDerivation: 'Animated Derivation',
      tabPractice: 'Topic Practice',
      tabExam: 'Proctored Mock Exam',
      tabExamBadge: 'GUARD',

      // Derivation Studio
      exampleType: 'Worked Examples',
      examplePrefix: 'Ex',
      reset: 'Reset',
      prev: 'Prev',
      next: 'Next',
      autoPlay: 'Auto Play',
      pausePlay: 'Pause',
      speedLabel: 'Speed',
      stepCounter: (curr, total) => `Step ${curr} / ${total}`,
      currentStepTag: 'Active Step',
      visualStage: 'Dynamic Mathematical Visualizer',
      questionHeader: 'HKDSE Worked Example',
      examTipTitle: 'Exam Trap Alert & Marking Insight',
      keyboardHint: 'Shortcuts: ← / → Step · Space Play/Pause · R Reset',
      derivationToPractice: 'Practice This Topic',
      derivationToTopicQuiz: 'Proctored Topic Quiz',

      // Practice Mode
      infiniteBadge: 'Infinite Parametric Bank',
      foundation: 'Foundation',
      advanced: 'Advanced',
      allLevels: 'All Levels',
      archetypePrefix: 'Archetype',
      topicSolvedStat: (n) => `Mastered in topic: ${n}`,
      practiceHeader: 'Topic Practice Drill',
      newQuestion: 'Next Question',
      practiceTopicExamBtn: 'Timed Proctored Topic Quiz',
      practiceScratchBtn: 'Scratchpad',
      practiceKeyboardHint: 'Shortcuts: A-D or 1-4 to answer · Enter for next question',
      correctTitle: 'Spot On! Full Marks Earned!',
      correctSub: (s) => `Winning streak reached ${s}! Keep the momentum going.`,
      wrongTitle: 'Almost There — Review the Key Steps',
      wrongSub: 'Step-by-step solution unlocked below. Review the trap before moving on.',
      toggleSolution: 'Toggle Step-by-Step Solution',
      solutionHeading: 'Worked Solution',

      // Formula Drawer
      formulaDrawerTitle: 'HKDSE Essential Formula Sheet',
      formulaDrawerSub: 'Available in study & practice modes · Automatically locked during exams',
      formulaLockedNotice: 'Formula reference is locked during active exams',

      // Scratchpad
      scratchpadTitle: 'Built-in Working Scratchpad',
      scratchpadSub: 'Write rough working inside the exam window without triggering focus alerts',
      scratchPen: 'Pen',
      scratchHighlighter: 'Highlight',
      scratchEraser: 'Eraser',
      scratchUndo: 'Undo',
      scratchClear: 'Clear',

      // Exam Lobby
      examBannerBadge: 'PROCTORED EXAM',
      examBannerTag: 'Anti-Cheating Examination Arena',
      examBannerTitle: 'HKDSE Proctored Mock Exam Center',
      examBannerSub: 'Timed Paper 2 MC examination featuring fullscreen lock, tab-switch detection, copy/DevTools blocking, live watermark, and verifiable integrity audit logs.',
      candidateNameLabel: 'Candidate Name / Student ID (Embedded in Dynamic Watermark)',
      candidateNamePlaceholder: 'e.g. Chan Tai Man / S6A-12 (optional)',
      defaultCandidate: 'HKDSE Candidate',
      presetSectionTitle: 'Select Exam Mode',
      presets: {
        quick: { name: 'Quick Diagnostic', meta: '5 Qs · 8 mins · All Topics' },
        standard: { name: 'Standard Mock Test', meta: '10 Qs · 15 mins · All Topics' },
        paper2: { name: 'Paper 2 Mini-Mock', meta: '15 Qs · 25 mins · All Topics' },
        custom: { name: 'Custom Exam Setup', meta: 'Choose topics, count & timer' }
      },
      customConfigTitle: 'Custom Parameters',
      questionCountLabel: 'Number of Questions',
      timeLimitLabel: 'Time Limit (Minutes)',
      difficultyLabel: 'Difficulty Mix',
      topicScopeLabel: 'Selected Topics',
      selectAllTopics: 'Select All 15',
      clearTopics: 'Clear',
      selectCurrentTopicOnly: 'Current Topic Only',
      topicsSelectedCount: (n) => `${n} / 15 selected`,
      needAtLeastOneTopic: 'Please select at least 1 topic to begin the test.',

      // Anti-cheat levels
      proctorLevelTitle: 'Anti-Cheating Proctoring Tier',
      proctorLevels: {
        strict: {
          name: 'Strict Proctoring (Recommended)',
          badge: 'Auto-submit at 3 strikes',
          desc: 'Enforces fullscreen lock, detects tab/app switch & split-screen resize, blocks copy/right-click/F12/PrintScreen, applies privacy blur shield & dynamic watermark.'
        },
        standard: {
          name: 'Standard Proctoring',
          badge: 'Auto-submit at 5 strikes',
          desc: 'Monitors tab switching & window blur, blocks copy/right-click/DevTools shortcuts, and embeds candidate watermark without mandatory fullscreen.'
        },
        monitor: {
          name: 'Audit Log Only (No Forced Submit)',
          badge: 'Recorded in Integrity Report',
          desc: 'Logs focus losses and restricted attempts transparently in the final report without interrupting or terminating the exam.'
        }
      },
      rulesTitle: 'Academic Integrity & Proctoring Agreement',
      rulesList: [
        'Sidebar navigation, animated derivations, and the formula reference sheet are locked throughout the exam.',
        'Switching browser tabs, changing apps, exiting fullscreen, or shrinking into split-screen is detected in real time.',
        'Text selection, copy/paste, right-click menus, and DevTools shortcuts (F12, Ctrl/Cmd+Shift+I, etc.) are blocked.',
        'A privacy blur shield masks exam items whenever focus is lost or PrintScreen is pressed. Use the built-in scratchpad for working.'
      ],
      agreeRulesLabel: 'I understand and agree to abide by the proctoring rules above',
      startExamBtn: 'Enter Proctored Exam Arena',
      recentExamsTitle: 'Recent Exam Records',
      noExamHistory: 'No mock exams completed yet. Finished tests and integrity reports are saved locally.',

      // Active Exam UI
      proctorActive: 'Proctoring Active',
      proctorWarning: 'Integrity Warning',
      proctorCritical: 'Final Strike Warning',
      fullscreenOn: 'Fullscreen Locked',
      fullscreenOff: 'Windowed',
      enterFullscreenBtn: 'Enter Fullscreen',
      strikesLabel: 'Violations',
      strikesOf: (c, m) => (m > 0 ? `${c} / ${m}` : `${c}`),
      timeRemaining: 'Time Left',
      questionProgress: (curr, total) => `Question ${curr} / ${total}`,
      answeredProgress: (done, total) => `${done} / ${total} answered`,
      flagQuestion: 'Flag for Review',
      unflagQuestion: 'Flagged',
      prevQuestion: 'Previous',
      nextQuestion: 'Next',
      submitExamBtn: 'Submit Exam',
      confirmSubmitTitle: 'Submit Your Mock Exam?',
      confirmSubmitAllDone: 'All questions answered. Submitting will lock your answers and generate your score and integrity report.',
      confirmSubmitUnanswered: (n) => `You still have ${n} unanswered question(s). Are you sure you want to submit now?`,
      cancelBtn: 'Continue Checking',
      confirmSubmitAction: 'Submit Paper',
      questionPaletteTitle: 'Question Navigator',
      paletteCurrent: 'Current',
      paletteAnswered: 'Answered',
      paletteFlagged: 'Flagged',
      paletteUnanswered: 'Unanswered',
      privacyShieldTitle: 'Privacy Shield Active — Question Masked',
      privacyShieldDesc: 'Focus loss or security event detected. Return to the exam window to resume.',

      // Violation Modal & Types
      violationModalTitle: 'Proctoring Integrity Violation Detected',
      violationModalCriticalTitle: 'Violation Limit Reached — Exam Auto-Submitted',
      violationReturnBtn: 'Acknowledge & Return to Exam',
      violationReturnFsBtn: 'Restore Fullscreen & Resume',
      violationViewReportBtn: 'View Score & Integrity Report',
      violationCountBadge: (c, m) => (m > 0 ? `Strike ${c} / ${m}` : `Audit Event #${c}`),
      violationAutoSubmitWarn: (left) =>
        left === 1
          ? 'Warning: 1 more violation will immediately terminate and submit your exam!'
          : `Warning: ${left} strike(s) remaining before automatic forced submission.`,
      violationAwayDuration: (sec) => `Away from exam for ~${sec}s`,
      violationTypes: {
        TAB_SWITCH: {
          title: 'Browser Tab Switch or Window Minimized',
          detail: 'The exam tab became hidden. Do not switch tabs or minimize the browser during a test.'
        },
        WINDOW_BLUR: {
          title: 'Exam Window Lost Focus',
          detail: 'You clicked outside the exam browser window or switched to another application.'
        },
        EXIT_FULLSCREEN: {
          title: 'Exited Fullscreen Exam Mode',
          detail: 'Strict proctoring requires fullscreen mode throughout the examination.'
        },
        SPLIT_SCREEN_RESIZE: {
          title: 'Abnormal Window Shrink (Split-Screen Detected)',
          detail: 'The exam window width dropped sharply. Keep the exam window maximized.'
        },
        COPY_PASTE_ATTEMPT: {
          title: 'Copy / Cut / Paste Attempt Blocked',
          detail: 'Copying or pasting exam content is disabled to preserve assessment integrity.'
        },
        CONTEXT_MENU: {
          title: 'Right-Click Context Menu Blocked',
          detail: 'Context menus are disabled during proctored tests.'
        },
        FORBIDDEN_SHORTCUT: {
          title: 'Restricted Keyboard Shortcut Blocked',
          detail: 'Developer tools, find, print, save, and screenshot shortcuts are blocked during tests.'
        },
        DEVTOOLS_DETECTED: {
          title: 'Browser Developer Tools Opened',
          detail: 'Please close DevTools immediately to maintain exam integrity.'
        },
        SCREENSHOT_ATTEMPT: {
          title: 'Screenshot Key (PrintScreen) Detected',
          detail: 'Privacy blur shield activated and this event was logged in your integrity audit.'
        }
      },

      // Results & Integrity Report
      reportTitle: 'HKDSE Mock Exam & Integrity Report',
      reportSessionId: 'Session ID',
      reportCandidate: 'Candidate',
      reportScore: 'Total Score',
      reportDseLevel: 'Est. DSE Level',
      reportDuration: 'Time Taken',
      reportAvgSpeed: 'Avg Time / Q',
      reportSubmitReason: 'Submission',
      submitReasons: {
        MANUAL: 'Submitted Manually',
        TIMEOUT: 'Auto-Submitted (Time Expired)',
        VIOLATION_LIMIT: 'Force-Submitted (Anti-Cheat Limit Exceeded)'
      },
      integritySectionTitle: 'Proctoring Integrity Verification',
      integrityStatuses: {
        VERIFIED: { label: 'Verified Clean · Zero Violations', desc: 'No tab switches, focus loss, copy attempts, or security anomalies detected.' },
        CAUTION: { label: 'Minor Alerts · Audit Attached', desc: 'A small number of proctoring events were recorded. Review timestamps below.' },
        FLAGGED: { label: 'Flagged · High Risk / Terminated', desc: 'Repeated proctoring violations occurred or forced auto-submission was triggered.' }
      },
      integrityMetrics: {
        violations: 'Total Violations',
        tabSwitches: 'Tab / Focus Leaves',
        totalAway: 'Total Away Time',
        fastAnswers: 'Ultra-Fast (<2s)',
        proctorMode: 'Proctoring Tier'
      },
      auditLogTitle: 'Proctoring Audit Timeline',
      auditLogEmpty: 'Zero integrity violations logged — exemplary exam conduct!',
      topicBreakdownTitle: 'Topic-by-Topic Diagnostic Breakdown',
      reviewSectionTitle: 'Full Question & Solution Review',
      reviewFilterAll: 'All Questions',
      reviewFilterWrong: 'Incorrect Only',
      reviewFilterFlagged: 'Flagged Only',
      yourAnswer: 'Your Answer',
      correctAnswer: 'Correct Answer',
      unanswered: 'Unanswered',
      timeSpentSec: (s) => `${s}s spent`,
      exportReportBtn: 'Export Report (.txt)',
      copySummaryBtn: 'Copy Summary',
      copiedToast: 'Exam report summary copied!',
      retakeExamBtn: 'New Mock Exam',
      backToStudyBtn: 'Back to Study Studio',

      // Analytics Modal
      analyticsTitle: 'Learning Progress & Exam Archive',
      analyticsSub: 'Stored locally in your browser · Track strengths and exam integrity history',
      analyticsExplored: 'Topics Explored',
      analyticsTotalSolved: 'Questions Mastered',
      analyticsBestStreak: 'Best Streak',
      analyticsExamsTaken: 'Exams Completed',
      analyticsTopicGridTitle: 'Mastery Across All 15 Core Topics',
      analyticsHistoryTitle: 'Past Mock Exams & Integrity Status',
      resetDataBtn: 'Reset All Local Data',
      resetDataConfirm: 'Clear all practice stats and exam history? This cannot be undone.',
      closeBtn: 'Close'
    }
  };

  global.HKDSE_I18N = { UI_TEXT };
})(window);
