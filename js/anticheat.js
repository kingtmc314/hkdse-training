/**
 * HKDSE Exam Anti-Cheating & Proctoring Engine (AntiCheatGuard)
 *
 * Multi-layered client-side exam integrity monitor:
 *  1. Fullscreen enforcement & exit detection (with graceful fallback)
 *  2. Tab switching (visibilitychange) & window blur detection with away-time tracking
 *  3. Split-screen / abnormal viewport shrink detection
 *  4. Copy / cut / paste / selection / drag / right-click blocking
 *  5. Forbidden shortcut interception (F12, DevTools, Print, Save, Find, PrintScreen)
 *  6. Docked DevTools heuristic detection (baseline-calibrated)
 *  7. Instant privacy blur shield on focus loss or PrintScreen
 *  8. Dynamic candidate + session + timestamp watermark overlay
 *  9. Deduplicated progressive strike system, audit log & integrity digest
 */
(function (global) {
  'use strict';

  const TIER_PRESETS = {
    strict: {
      id: 'strict',
      maxStrikes: 3,
      requireFullscreen: true,
      autoSubmitOnLimit: true,
      blurShield: true,
      watermark: true
    },
    standard: {
      id: 'standard',
      maxStrikes: 5,
      requireFullscreen: false,
      autoSubmitOnLimit: true,
      blurShield: true,
      watermark: true
    },
    monitor: {
      id: 'monitor',
      maxStrikes: 0, // unlimited (log-only)
      requireFullscreen: false,
      autoSubmitOnLimit: false,
      blurShield: false,
      watermark: true
    }
  };

  function generateSessionId() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'DSE-';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }

  function computeIntegrityHash(payload) {
    const str = JSON.stringify(payload);
    let h1 = 0xdeadbeef ^ str.length;
    let h2 = 0x41c6ce57 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    const hex = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).toUpperCase().padStart(12, '0');
    return `VER-${hex.slice(0, 4)}-${hex.slice(4, 8)}-${hex.slice(8, 12)}`;
  }

  class AntiCheatGuard {
    constructor(options = {}) {
      this.active = false;
      this.config = { ...TIER_PRESETS.strict };
      this.sessionId = '';
      this.candidateName = '';
      this.getCurrentQuestionNumber = options.getCurrentQuestionNumber || (() => 1);
      this.onViolation = options.onViolation || (() => {});
      this.onLimitReached = options.onLimitReached || (() => {});
      this.onFullscreenChange = options.onFullscreenChange || (() => {});
      this.onShieldChange = options.onShieldChange || (() => {});

      this.violations = [];
      this.strikeCount = 0;
      this.totalAwayMs = 0;
      this.tabSwitchCount = 0;

      // Internal timing & anti-false-positive state
      this._startedAt = 0;
      this._graceUntil = 0;
      this._awayStart = null;
      this._pendingBlurTimer = null;
      this._lastEventAt = {};
      this._devtoolsInterval = null;
      this._watermarkInterval = null;
      this._shieldFlashTimer = null;
      this._baselineWidth = 0;
      this._baselineOuterDeltaW = 0;
      this._baselineOuterDeltaH = 0;
      this._fullscreenSupported = false;
      this._enteredFullscreenOnce = false;
      this._limitTriggered = false;

      // Bound listeners
      this._boundVisibility = this._handleVisibilityChange.bind(this);
      this._boundBlur = this._handleWindowBlur.bind(this);
      this._boundFocus = this._handleWindowFocus.bind(this);
      this._boundFullscreen = this._handleFullscreenChange.bind(this);
      this._boundKeydown = this._handleKeydown.bind(this);
      this._boundKeyup = this._handleKeyup.bind(this);
      this._boundContextMenu = this._handleContextMenu.bind(this);
      this._boundClipboard = this._handleClipboard.bind(this);
      this._boundDragSelect = this._handleDragSelect.bind(this);
      this._boundResize = this._handleResize.bind(this);
      this._boundBeforeUnload = this._handleBeforeUnload.bind(this);
    }

    static getTiers() {
      return TIER_PRESETS;
    }

    static computeHash(payload) {
      return computeIntegrityHash(payload);
    }

    isFullscreenSupported() {
      const el = document.documentElement;
      return Boolean(
        document.fullscreenEnabled ||
        document.webkitFullscreenEnabled ||
        el.requestFullscreen ||
        el.webkitRequestFullscreen
      );
    }

    isInFullscreen() {
      return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    }

    async requestFullscreen() {
      this._graceUntil = Date.now() + 900;
      const el = document.documentElement;
      try {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
          this._enteredFullscreenOnce = true;
          return true;
        }
        if (el.webkitRequestFullscreen) {
          el.webkitRequestFullscreen();
          this._enteredFullscreenOnce = true;
          return true;
        }
      } catch (err) {
        return false;
      }
      return false;
    }

    async exitFullscreenSafely() {
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      } catch (err) {
        /* ignore */
      }
    }

    async start({ tier = 'strict', candidateName = '', sessionId = '' } = {}) {
      this.stop({ exitFullscreen: false });

      this.config = { ...(TIER_PRESETS[tier] || TIER_PRESETS.strict) };
      this.sessionId = sessionId || generateSessionId();
      this.candidateName = candidateName || 'HKDSE Candidate';
      this.violations = [];
      this.strikeCount = 0;
      this.totalAwayMs = 0;
      this.tabSwitchCount = 0;
      this._awayStart = null;
      this._lastEventAt = {};
      this._limitTriggered = false;
      this._enteredFullscreenOnce = false;
      this._startedAt = Date.now();
      this._graceUntil = Date.now() + 1600;
      this._fullscreenSupported = this.isFullscreenSupported();
      this.active = true;

      document.body.classList.add('exam-locked');

      if (this.config.requireFullscreen && this._fullscreenSupported) {
        await this.requestFullscreen();
      }

      // Calibrate baseline dimensions after fullscreen settles
      setTimeout(() => {
        if (!this.active) return;
        this._baselineWidth = window.innerWidth;
        this._baselineOuterDeltaW = Math.max(0, window.outerWidth - window.innerWidth);
        this._baselineOuterDeltaH = Math.max(0, window.outerHeight - window.innerHeight);
      }, 600);

      // Attach listeners
      document.addEventListener('visibilitychange', this._boundVisibility);
      window.addEventListener('blur', this._boundBlur);
      window.addEventListener('focus', this._boundFocus);
      document.addEventListener('fullscreenchange', this._boundFullscreen);
      document.addEventListener('webkitfullscreenchange', this._boundFullscreen);
      document.addEventListener('keydown', this._boundKeydown, true);
      document.addEventListener('keyup', this._boundKeyup, true);
      document.addEventListener('contextmenu', this._boundContextMenu, true);
      document.addEventListener('copy', this._boundClipboard, true);
      document.addEventListener('cut', this._boundClipboard, true);
      document.addEventListener('paste', this._boundClipboard, true);
      document.addEventListener('dragstart', this._boundDragSelect, true);
      document.addEventListener('selectstart', this._boundDragSelect, true);
      window.addEventListener('resize', this._boundResize);
      window.addEventListener('beforeunload', this._boundBeforeUnload);

      // DevTools docked panel check (every 1.5s)
      this._devtoolsInterval = setInterval(() => this._checkDevTools(), 1500);

      // Dynamic Watermark
      if (this.config.watermark) {
        this._renderWatermark();
        this._watermarkInterval = setInterval(() => this._renderWatermark(), 30000);
      }

      this.onFullscreenChange(this.isInFullscreen(), this._fullscreenSupported);
      return {
        sessionId: this.sessionId,
        fullscreenActive: this.isInFullscreen(),
        fullscreenSupported: this._fullscreenSupported
      };
    }

    stop({ exitFullscreen = true } = {}) {
      this.active = false;
      this._clearAwayDuration();

      if (this._pendingBlurTimer) {
        clearTimeout(this._pendingBlurTimer);
        this._pendingBlurTimer = null;
      }
      if (this._devtoolsInterval) {
        clearInterval(this._devtoolsInterval);
        this._devtoolsInterval = null;
      }
      if (this._watermarkInterval) {
        clearInterval(this._watermarkInterval);
        this._watermarkInterval = null;
      }
      if (this._shieldFlashTimer) {
        clearTimeout(this._shieldFlashTimer);
        this._shieldFlashTimer = null;
      }

      document.removeEventListener('visibilitychange', this._boundVisibility);
      window.removeEventListener('blur', this._boundBlur);
      window.removeEventListener('focus', this._boundFocus);
      document.removeEventListener('fullscreenchange', this._boundFullscreen);
      document.removeEventListener('webkitfullscreenchange', this._boundFullscreen);
      document.removeEventListener('keydown', this._boundKeydown, true);
      document.removeEventListener('keyup', this._boundKeyup, true);
      document.removeEventListener('contextmenu', this._boundContextMenu, true);
      document.removeEventListener('copy', this._boundClipboard, true);
      document.removeEventListener('cut', this._boundClipboard, true);
      document.removeEventListener('paste', this._boundClipboard, true);
      document.removeEventListener('dragstart', this._boundDragSelect, true);
      document.removeEventListener('selectstart', this._boundDragSelect, true);
      window.removeEventListener('resize', this._boundResize);
      window.removeEventListener('beforeunload', this._boundBeforeUnload);

      document.body.classList.remove('exam-locked', 'exam-shield-blur');
      this.onShieldChange(false);

      const wm = document.getElementById('examWatermarkLayer');
      if (wm) wm.innerHTML = '';

      if (exitFullscreen) {
        this.exitFullscreenSafely();
      }
    }

    getSummary() {
      let status = 'VERIFIED';
      if (this._limitTriggered || this.strikeCount >= 3) {
        status = 'FLAGGED';
      } else if (this.strikeCount > 0) {
        status = 'CAUTION';
      }
      return {
        sessionId: this.sessionId,
        candidateName: this.candidateName,
        tier: this.config.id,
        maxStrikes: this.config.maxStrikes,
        strikeCount: this.strikeCount,
        tabSwitchCount: this.tabSwitchCount,
        totalAwayMs: this.totalAwayMs,
        limitTriggered: this._limitTriggered,
        integrityStatus: status,
        violations: this.violations.map((v) => ({ ...v }))
      };
    }

    // -----------------------------------------------------------------------
    // INTERNAL EVENT HANDLERS
    // -----------------------------------------------------------------------
    _isInGracePeriod() {
      return Date.now() < this._graceUntil;
    }

    _setPrivacyShield(enabled, autoReleaseMs = 0) {
      if (!this.config.blurShield) return;
      if (this._shieldFlashTimer) {
        clearTimeout(this._shieldFlashTimer);
        this._shieldFlashTimer = null;
      }
      document.body.classList.toggle('exam-shield-blur', enabled);
      this.onShieldChange(enabled);
      if (enabled && autoReleaseMs > 0) {
        this._shieldFlashTimer = setTimeout(() => {
          if (document.hasFocus() && !document.hidden) {
            document.body.classList.remove('exam-shield-blur');
            this.onShieldChange(false);
          }
        }, autoReleaseMs);
      }
    }

    _clearAwayDuration() {
      if (this._awayStart) {
        const delta = Math.max(0, Date.now() - this._awayStart);
        this.totalAwayMs += delta;
        // Attach away duration to the most recent focus/tab violation
        for (let i = this.violations.length - 1; i >= 0; i--) {
          const v = this.violations[i];
          if ((v.type === 'TAB_SWITCH' || v.type === 'WINDOW_BLUR') && !v.awayMs) {
            v.awayMs = delta;
            break;
          }
        }
        this._awayStart = null;
        return delta;
      }
      return 0;
    }

    _handleVisibilityChange() {
      if (!this.active) return;
      if (document.hidden) {
        if (this._pendingBlurTimer) {
          clearTimeout(this._pendingBlurTimer);
          this._pendingBlurTimer = null;
        }
        this._setPrivacyShield(true);
        if (!this._awayStart) this._awayStart = Date.now();
        this.tabSwitchCount++;
        this._recordViolation('TAB_SWITCH', { cooldownMs: 800 });
      } else {
        this._clearAwayDuration();
        this._setPrivacyShield(false);
      }
    }

    _handleWindowBlur() {
      if (!this.active || this._isInGracePeriod()) return;
      this._setPrivacyShield(true);
      if (!this._awayStart) this._awayStart = Date.now();

      // Debounce briefly so TAB_SWITCH doesn't double-count with WINDOW_BLUR
      if (this._pendingBlurTimer) clearTimeout(this._pendingBlurTimer);
      this._pendingBlurTimer = setTimeout(() => {
        this._pendingBlurTimer = null;
        if (!this.active || document.hidden || this._isInGracePeriod()) return;
        const lastTab = this._lastEventAt.TAB_SWITCH || 0;
        if (Date.now() - lastTab < 1200) return;
        this.tabSwitchCount++;
        this._recordViolation('WINDOW_BLUR', { cooldownMs: 1800 });
      }, 240);
    }

    _handleWindowFocus() {
      if (!this.active) return;
      if (this._pendingBlurTimer) {
        clearTimeout(this._pendingBlurTimer);
        this._pendingBlurTimer = null;
      }
      this._clearAwayDuration();
      if (!document.hidden) {
        this._setPrivacyShield(false);
      }
    }

    _handleFullscreenChange() {
      if (!this.active) return;
      const inFs = this.isInFullscreen();
      if (inFs) this._enteredFullscreenOnce = true;
      this.onFullscreenChange(inFs, this._fullscreenSupported);

      if (!inFs && this.config.requireFullscreen && this._enteredFullscreenOnce && !this._isInGracePeriod()) {
        this._recordViolation('EXIT_FULLSCREEN', { cooldownMs: 1200, needsFullscreenRestore: true });
      }
    }

    _handleResize() {
      if (!this.active || this._isInGracePeriod() || this.isInFullscreen()) return;
      // Only check split-screen shrink on desktop-sized screens
      if (window.screen && window.screen.width >= 1024 && this._baselineWidth >= 900) {
        const ratio = window.innerWidth / this._baselineWidth;
        if (ratio < 0.65 && window.innerWidth < 740) {
          this._recordViolation('SPLIT_SCREEN_RESIZE', {
            cooldownMs: 5000,
            meta: `${window.innerWidth}px`
          });
        }
      }
    }

    _handleContextMenu(e) {
      if (!this.active) return;
      e.preventDefault();
      e.stopPropagation();
      this._recordViolation('CONTEXT_MENU', { cooldownMs: 1800 });
    }

    _handleClipboard(e) {
      if (!this.active) return;
      e.preventDefault();
      e.stopPropagation();
      this._recordViolation('COPY_PASTE_ATTEMPT', {
        cooldownMs: 1800,
        meta: e.type.toUpperCase()
      });
    }

    _handleDragSelect(e) {
      if (!this.active) return;
      // Allow canvas drawing inside scratchpad
      if (e.target && e.target.closest && e.target.closest('#scratchpadDrawer')) return;
      e.preventDefault();
    }

    _handleKeydown(e) {
      if (!this.active) return;
      const key = (e.key || '').toLowerCase();
      const mod = e.ctrlKey || e.metaKey;

      // PrintScreen
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        this._setPrivacyShield(true, 2600);
        this._recordViolation('SCREENSHOT_ATTEMPT', { cooldownMs: 2000, meta: 'PrintScreen' });
        return;
      }

      // F12
      if (e.key === 'F12') {
        e.preventDefault();
        e.stopPropagation();
        this._recordViolation('FORBIDDEN_SHORTCUT', { cooldownMs: 1800, meta: 'F12' });
        return;
      }

      // Ctrl/Cmd + Shift + I / J / C / K / S
      if (mod && e.shiftKey && ['i', 'j', 'c', 'k', 's'].includes(key)) {
        e.preventDefault();
        e.stopPropagation();
        this._recordViolation('FORBIDDEN_SHORTCUT', {
          cooldownMs: 1800,
          meta: `Ctrl/Cmd+Shift+${key.toUpperCase()}`
        });
        return;
      }

      // Ctrl/Cmd + U / C / V / X / A / P / S / F
      if (mod && ['u', 'c', 'v', 'x', 'a', 'p', 's', 'f'].includes(key)) {
        e.preventDefault();
        e.stopPropagation();
        const type = ['c', 'v', 'x'].includes(key) ? 'COPY_PASTE_ATTEMPT' : 'FORBIDDEN_SHORTCUT';
        this._recordViolation(type, {
          cooldownMs: 1800,
          meta: `Ctrl/Cmd+${key.toUpperCase()}`
        });
      }
    }

    _handleKeyup(e) {
      if (!this.active) return;
      if (e.key === 'PrintScreen') {
        this._setPrivacyShield(true, 2600);
        this._recordViolation('SCREENSHOT_ATTEMPT', { cooldownMs: 2000, meta: 'PrintScreen' });
      }
    }

    _checkDevTools() {
      if (!this.active || this._isInGracePeriod()) return;
      if (window.outerWidth === 0 || window.outerHeight === 0) return;
      const dw = window.outerWidth - window.innerWidth;
      const dh = window.outerHeight - window.innerHeight;
      const extraW = dw - this._baselineOuterDeltaW;
      const extraH = dh - this._baselineOuterDeltaH;
      if (extraW > 180 || extraH > 180) {
        this._recordViolation('DEVTOOLS_DETECTED', { cooldownMs: 7000 });
      }
    }

    _handleBeforeUnload(e) {
      if (!this.active) return;
      e.preventDefault();
      e.returnValue = '';
    }

    _recordViolation(type, { cooldownMs = 1500, meta = '', needsFullscreenRestore = false } = {}) {
      if (!this.active || this._limitTriggered) return;

      const now = Date.now();
      const last = this._lastEventAt[type] || 0;
      if (now - last < cooldownMs) return;
      this._lastEventAt[type] = now;

      this.strikeCount++;
      const entry = {
        id: this.strikeCount,
        type,
        timestamp: now,
        timeStr: new Date(now).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        questionNum: this.getCurrentQuestionNumber(),
        meta,
        awayMs: 0,
        needsFullscreenRestore: Boolean(needsFullscreenRestore || (this.config.requireFullscreen && !this.isInFullscreen() && this._fullscreenSupported))
      };

      this.violations.push(entry);

      const hitLimit =
        this.config.autoSubmitOnLimit &&
        this.config.maxStrikes > 0 &&
        this.strikeCount >= this.config.maxStrikes;

      if (hitLimit) {
        this._limitTriggered = true;
        this.onViolation(entry, {
          strikeCount: this.strikeCount,
          maxStrikes: this.config.maxStrikes,
          limitReached: true
        });
        this.onLimitReached(entry, this.getSummary());
      } else {
        this.onViolation(entry, {
          strikeCount: this.strikeCount,
          maxStrikes: this.config.maxStrikes,
          limitReached: false
        });
      }
    }

    _renderWatermark() {
      const layer = document.getElementById('examWatermarkLayer');
      if (!layer) return;
      const now = new Date();
      const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const label = `${this.sessionId} · ${this.candidateName} · ${stamp}`;
      const safeLabel = label.replace(/[<>&"]/g, '');
      let cells = '';
      for (let i = 0; i < 24; i++) {
        cells += `<span class="watermark-cell">${safeLabel}</span>`;
      }
      layer.innerHTML = `<div class="watermark-grid">${cells}</div>`;
    }
  }

  global.AntiCheatGuard = AntiCheatGuard;
})(window);
