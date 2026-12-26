/* NLE Studio Engine: interactive portfolio runtime */
(() => {
  const D = window.PORTFOLIO_DATA;
  if (!D) return;
  const I18N = window.PORTFOLIO_I18N;
  const T = (key, ...args) => (I18N ? I18N.t(key, ...args) : key);
  const trackEvent = (name, params) => {
    try {
      if (I18N && typeof I18N.trackEvent === 'function') I18N.trackEvent(name, params);
      else if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
    } catch {}
  };
  const onLangRefresh = [];
  addEventListener('portfolio:langchange', (e) => {
    onLangRefresh.forEach(fn => { try { fn(); } catch {} });
    trackEvent('language_switch', { language: e?.detail?.lang || document.documentElement.lang || '' });
  });

  const IS_MOBILE = matchMedia('(pointer: coarse)').matches || innerWidth < 860;
  document.body.classList.add(IS_MOBILE ? 'exp-mobile' : 'exp-desktop');

  const ASSET_BASE = window.PORTFOLIO_BASE || '';
  const resPath = p => (!p || /^(?:https?:|data:|\/|\.\.\/)/i.test(p)) ? p : (ASSET_BASE + p);
  const pad = n => String(n).padStart(2, '0');
  const isAR = s => /[\u0600-\u06FF]/.test(String(s || ''));
  const esc = s => String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  const isMotionOff = () => document.body.classList.contains('anim-off');
  // Off-screen CSS animations should not consume the rendering budget for the hero.
  // Keep every animation and resume it before its section enters the viewport.
  if ('IntersectionObserver' in window) {
    const motionSections = [...document.querySelectorAll('main > section:not(#hero), footer')];
    const motionObserver = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('perf-offscreen', !entry.isIntersecting);
    }, { rootMargin: '120px 0px' });
    for (const section of motionSections) {
      section.classList.add('perf-offscreen');
      motionObserver.observe(section);
    }
  }
  (() => {
    const motBtn = document.getElementById('motion-toggle');
    const motLbl = document.getElementById('motion-state');
    let motionOn = true;
    const syncMotion = () => {
      document.body.classList.toggle('anim-off', !motionOn);
      document.body.classList.toggle('anim-user-on', motionOn);
      if (motBtn) {
        motBtn.classList.toggle('on', motionOn);
        motBtn.setAttribute('aria-pressed', String(motionOn));
      }
      if (motLbl) motLbl.textContent = motionOn ? T('on') : T('off');
    };
    syncMotion();
    onLangRefresh.push(syncMotion);
    motBtn?.addEventListener('click', () => {
      motionOn = !motionOn;
      syncMotion();
    });
  })();

  /* WebAudio SFX engine (desktop, tablet, and mobile) */
  const SFX = (() => {
    let ctx = null;
    let master = null;
    let noiseBuf = null;
    let bed = null;
    let bedGain = null;
    let bedFilt = null;
    let silentUnlocked = false;
    let enabled = true;
    let probing = false;
    let pendingScroll = null;
    let voices = 0;
    const MAX_VOICES = 14;
    const SCALE = [440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
    const lastPlayed = new Map();
    const btn = document.getElementById('sfx-toggle');
    const lbl = document.getElementById('sfx-state');
    /* Exclude wheel & touchstart so scrolling never poisons AudioContext outside activation */
    const UNLOCK_EVENTS = [
      'touchend', 'pointerup', 'pointerdown', 'mousedown', 'click', 'keydown'
    ];

    const initGraph = (audioCtx) => {
      ctx = audioCtx;
      master = ctx.createGain();
      master.gain.value = 0.35;
      const limit = ctx.createDynamicsCompressor();
      limit.threshold.value = -12;
      limit.knee.value = 6;
      limit.ratio.value = 12;
      limit.attack.value = 0.002;
      limit.release.value = 0.12;
      master.connect(limit).connect(ctx.destination);

      const n = Math.floor(ctx.sampleRate * 0.12);
      noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      return true;
    };

    const build = () => {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        return initGraph(new AC());
      } catch {
        return false;
      }
    };

    /* 1-sample silent pulse inside touch/click gesture unlocks iOS Safari & Android WebAudio */
    const unlockSilent = () => {
      if (silentUnlocked || !ctx) return;
      try {
        const b = ctx.createBuffer(1, 1, 22050);
        const s = ctx.createBufferSource();
        s.buffer = b;
        s.connect(ctx.destination);
        s.start(0);
      } catch {}
    };

    /* Seamless 2s filtered brown-noise loop modulated by scroll velocity + direction */
    const bedUp = () => {
      if (bed) return true;
      if (!ctx || !master) return false;
      const sr = ctx.sampleRate;
      const n = Math.floor(sr * 2);
      const buf = ctx.createBuffer(1, n, sr);
      const d = buf.getChannelData(0);
      let v = 0;
      for (let i = 0; i < n; i++) {
        v = v * 0.86 + (Math.random() * 2 - 1) * 0.14;
        d[i] = v * 3.2;
      }
      const x = Math.floor(sr * 0.05);
      for (let i = 0; i < x; i++) {
        const a = i / x;
        d[i] = d[i] * a + d[n - x + i] * (1 - a);
      }
      bed = ctx.createBufferSource();
      bed.buffer = buf;
      bed.loop = true;
      bed.loopStart = 0;
      bed.loopEnd = (n - x) / sr;
      bedFilt = ctx.createBiquadFilter();
      bedFilt.type = 'bandpass';
      bedFilt.frequency.value = 950;
      bedFilt.Q.value = 0.7;
      bedGain = ctx.createGain();
      bedGain.gain.value = 0;
      bed.connect(bedFilt).connect(bedGain).connect(master);
      bed.start();
      return true;
    };

    const applyScroll = (v, dir) => {
      if (!enabled || !ctx || ctx.state !== 'running' || !bedUp()) return;
      const t = ctx.currentTime;
      const lvl = Math.min(0.036, 0.006 + Math.max(0, Math.min(1, v)) * 0.03);
      bedGain.gain.cancelScheduledValues(t);
      bedGain.gain.setTargetAtTime(lvl, t, 0.045);
      bedGain.gain.setTargetAtTime(0, t + 0.13, 0.09);
      bedFilt.frequency.setTargetAtTime(dir < 0 ? 1450 : 720, t, 0.11);
    };

    const onContextRunning = () => {
      if (!ctx || ctx.state !== 'running') return;
      silentUnlocked = true;
      bedUp();
      if (pendingScroll && performance.now() - pendingScroll.at < 450) {
        const { v, dir } = pendingScroll;
        pendingScroll = null;
        applyScroll(v, dir);
      }
    };

    const wake = (fromGesture = false) => {
      if (!ctx) return;
      if (ctx.state === 'running') {
        onContextRunning();
        return;
      }
      if (fromGesture) unlockSilent();
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
        try {
          ctx.resume().then(onContextRunning).catch(() => {});
        } catch {}
      }
    };

    function arm(e) {
      if (!enabled) return;
      if (ctx && ctx.state === 'running') return;
      /* Wait for touchend/click on touchscreens so touch-scroll doesn't lock a pre-gesture context */
      if (e && e.type === 'pointerdown' && e.pointerType === 'touch') return;
      if (e && e.type === 'touchend' && navigator.userActivation && !navigator.userActivation.isActive) return;
      if (build()) wake(true);
    }

    UNLOCK_EVENTS.forEach(ev => {
      addEventListener(ev, arm, { capture: true, passive: true });
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && enabled && ctx) wake(false);
    });

    /* Only auto-probe audio context when user activation already exists (e.g. intra-site nav) */
    const tryAutoUnlock = () => {
      if (!(navigator.userActivation && navigator.userActivation.hasBeenActive)) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC || ctx || probing || !enabled) return;
      probing = true;
      try {
        const p = new AC();
        const finishProbe = () => {
          probing = false;
          if (ctx) { p.close().catch(() => {}); return; }
          if (p.state === 'running') {
            initGraph(p);
            onContextRunning();
          } else {
            p.close().catch(() => {});
          }
        };
        if (p.state === 'running') {
          finishProbe();
        } else {
          p.resume().catch(() => {});
          setTimeout(finishProbe, 120);
        }
      } catch {
        probing = false;
      }
    };

    const scroll = (v, dir) => {
      if (!enabled) return;
      if (!ctx) {
        if (navigator.userActivation && navigator.userActivation.hasBeenActive) {
          if (!build()) return;
        } else {
          pendingScroll = { v, dir, at: performance.now() };
          return;
        }
      }
      if (ctx.state !== 'running') {
        pendingScroll = { v, dir, at: performance.now() };
        wake(false);
        return;
      }
      applyScroll(v, dir);
    };

    const env = (g, level, t, dur, attack = 0.004) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    };

    const tone = (o) => {
      if (!ctx || !master || voices >= MAX_VOICES) return;
      const t = ctx.currentTime + (o.delay || 0);
      const dur = o.dur || 0.08;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = o.type || 'sine';
      osc.frequency.setValueAtTime(o.freq, t);
      if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
      env(g, o.gain == null ? 0.06 : o.gain, t, dur, o.attack);
      let last = g;
      if (o.filter) {
        const f = ctx.createBiquadFilter();
        f.type = o.filter;
        f.frequency.value = o.cut || 1200;
        f.Q.value = o.q || 1;
        g.connect(f);
        last = f;
      }
      last.connect(master);
      osc.connect(g);
      osc.start(t);
      osc.stop(t + dur + 0.03);
      voices++;
      osc.onended = () => {
        voices = Math.max(0, voices - 1);
        osc.disconnect();
        g.disconnect();
        if (last !== g) last.disconnect();
      };
    };

    const noiseTick = (o) => {
      if (!ctx || !master || !noiseBuf || voices >= MAX_VOICES) return;
      const t = ctx.currentTime + (o.delay || 0);
      const dur = o.dur || 0.05;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = o.cut || 2600;
      f.Q.value = o.q || 1.2;
      const g = ctx.createGain();
      env(g, o.gain == null ? 0.05 : o.gain, t, dur, 0.001);
      src.connect(f).connect(g).connect(master);
      src.start(t);
      src.stop(t + dur + 0.02);
      voices++;
      src.onended = () => {
        voices = Math.max(0, voices - 1);
        src.disconnect();
        f.disconnect();
        g.disconnect();
      };
    };

    const SOUNDS = {
      'hover.menu': () => {
        noiseTick({ cut: 6000, dur: 0.014, gain: 0.038, q: 1.8 });
        tone({ freq: 2637, to: 1975.53, dur: 0.055, gain: 0.052, type: 'triangle' });
      },
      'hover.card': (v = 0.5) => {
        const f = SCALE[Math.min(SCALE.length - 1, Math.round(v * (SCALE.length - 1)))];
        noiseTick({ cut: 4800, dur: 0.008, gain: 0.018, q: 2.2 });
        tone({ freq: f * 2, dur: 0.055, gain: 0.052, type: 'sine' });
      },
      'hover.chip': () => tone({ freq: 2093, dur: 0.04, gain: 0.046, type: 'triangle' }),
      'hover.cta': () => tone({ freq: 1760, to: 2637, dur: 0.06, gain: 0.05, type: 'triangle' }),
      'hover.panel': () => tone({ freq: 880, dur: 0.06, gain: 0.05, type: 'sine' }),
      'hover.link': () => tone({ freq: 1318.51, dur: 0.05, gain: 0.046, type: 'sine' }),
      'hover.ui': () => tone({ freq: 2637, dur: 0.045, gain: 0.044, type: 'sine' }),

      'tap.menu': () => {
        noiseTick({ cut: 4000, dur: 0.022, gain: 0.034 });
        tone({ freq: 880, to: 659.25, dur: 0.06, gain: 0.042, type: 'triangle' });
      },
      'tap.card': () => {
        noiseTick({ cut: 1800, dur: 0.04, gain: 0.046 });
        tone({ freq: 329.63, to: 659.25, dur: 0.16, gain: 0.055, type: 'sawtooth', filter: 'lowpass', cut: 2200, q: 4 });
        tone({ freq: 880, dur: 0.1, gain: 0.032, type: 'sine', delay: 0.05 });
      },
      'tap.chip': () => {
        noiseTick({ cut: 4200, dur: 0.025, gain: 0.036 });
        tone({ freq: 880, dur: 0.05, gain: 0.042 });
        tone({ freq: 1318.51, dur: 0.06, gain: 0.032, delay: 0.045 });
      },
      'tap.cta': () => {
        noiseTick({ cut: 3400, dur: 0.03, gain: 0.05 });
        tone({ freq: 587.33, to: 880, dur: 0.11, gain: 0.05, type: 'triangle' });
        tone({ freq: 1760, dur: 0.09, gain: 0.03, delay: 0.055, type: 'sine' });
      },
      'tap.panel': () => {
        noiseTick({ cut: 900, dur: 0.045, gain: 0.042, q: 0.7 });
        tone({ freq: 220, dur: 0.09, gain: 0.042, type: 'sine' });
      },
      'tap.link': () => {
        noiseTick({ cut: 3000, dur: 0.028, gain: 0.04 });
        tone({ freq: 1046.5, dur: 0.07, gain: 0.04, type: 'triangle' });
      },
      'tap.ui': () => {
        noiseTick({ cut: 3200, dur: 0.035, gain: 0.05 });
        tone({ freq: 587.33, to: 440, dur: 0.075, gain: 0.05, type: 'triangle' });
      },
      'tap.void': () => noiseTick({ cut: 2400, dur: 0.018, gain: 0.024, q: 0.9 }),

      away: () => {
        noiseTick({ cut: 3600, dur: 0.025, gain: 0.036 });
        tone({ freq: 880, to: 1760, dur: 0.13, gain: 0.042, type: 'triangle' });
      },
      open: () => {
        tone({ freq: 293.66, to: 880, dur: 0.19, gain: 0.05, type: 'triangle' });
        tone({ freq: 1174.66, dur: 0.12, gain: 0.024, delay: 0.08 });
      },
      close: () => {
        tone({ freq: 783.99, to: 246.94, dur: 0.15, gain: 0.046, type: 'triangle' });
      },
      nav: () => {
        tone({ freq: 659.25, dur: 0.07, gain: 0.035, type: 'triangle' });
        tone({ freq: 987.77, dur: 0.08, gain: 0.025, delay: 0.04 });
      },
      more: () => {
        [0, 2, 4].forEach((s, i) =>
          tone({ freq: SCALE[s + 2], dur: 0.09, gain: 0.04, delay: i * 0.055, type: 'triangle' }));
      },
      edge: () => tone({ freq: 174.61, dur: 0.12, gain: 0.032, type: 'sine', filter: 'lowpass', cut: 600 }),
    };
    SOUNDS.tick = SOUNDS['hover.ui'];
    SOUNDS.click = SOUNDS['tap.ui'];

    const FAMILY = { hover: 42, tap: 40 };
    const GAPS = { nav: 90, more: 200, edge: 900, open: 120, close: 120 };
    const play = (type, arg) => {
      const fn = SOUNDS[type];
      if (!enabled || !fn) return;
      if (!ctx) {
        if (type.startsWith('hover') && !(navigator.userActivation && navigator.userActivation.hasBeenActive)) return;
        if (!build()) return;
      }
      const now = performance.now();
      const prefix = type.split('.')[0];
      const fam = FAMILY[prefix];
      const key = fam ? prefix : type;
      const gap = fam || GAPS[type] || 0;
      if (ctx.state !== 'running') {
        if (prefix === 'hover') {
          wake(false);
          return;
        }
        wake(true);
        if (ctx.state === 'suspended') {
          if (gap && now - (lastPlayed.get(key) || -1e9) < gap) return;
          lastPlayed.set(key, now);
          try {
            ctx.resume().then(() => {
              onContextRunning();
              if (enabled) try { fn(arg); } catch {}
            }).catch(() => {});
          } catch {}
        }
        return;
      }
      if (gap && now - (lastPlayed.get(key) || -1e9) < gap) return;
      lastPlayed.set(key, now);
      try { fn(arg); } catch {}
    };

    const syncUi = () => {
      if (!btn) return;
      btn.classList.toggle('on', enabled);
      btn.setAttribute('aria-pressed', String(enabled));
      if (lbl) lbl.textContent = enabled ? T('on') : T('off');
    };
    onLangRefresh.push(syncUi);

    if (btn) {
      btn.__sfx = 1;
      syncUi();
      btn.addEventListener('mouseenter', () => {
        const cEl = document.getElementById('cur');
        if (cEl && !IS_MOBILE) cEl.classList.add('h');
        play('hover.ui');
      });
      btn.addEventListener('mouseleave', () => {
        const cEl = document.getElementById('cur');
        if (cEl && !IS_MOBILE) cEl.classList.remove('h', 'p');
      });
      btn.addEventListener('click', () => {
        const alreadyRunning = !!(ctx && ctx.state === 'running');
        if (enabled && !alreadyRunning) {
          /* First click on SFX: ON while browser audio was still suspended unlocks audio instead of turning OFF */
          if (build()) wake(true);
          play('tap.ui');
          syncUi();
          return;
        }
        enabled = !enabled;
        if (enabled) {
          if (build()) wake(true);
          play('tap.ui');
        } else if (bedGain && ctx) {
          const t = ctx.currentTime;
          bedGain.gain.cancelScheduledValues(t);
          bedGain.gain.setTargetAtTime(0, t, 0.02);
        }
        syncUi();
      });
    }

    tryAutoUnlock();

    const api = { play, scroll, get enabled() { return enabled; } };
    window.SFX = api;
    return api;
  })();

  /* Unified hover, pointer, and tap SFX */
  const kindOf = (el) => {
    if (!el) return 'ui';
    if (el.closest('nav[aria-label="Main"], #dock') || el.classList.contains('n-logo')) return 'menu';
    if (el.classList.contains('wc') || el.classList.contains('ai-card') || el.classList.contains('sh-stage')) return 'card';
    if (el.classList.contains('wf-btn')) return 'chip';
    if (el.classList.contains('btn-y') || el.classList.contains('btn-o') || el.classList.contains('n-cta') || el.id === 'sr-open' || el.type === 'submit') return 'cta';
    if (el.classList.contains('sc-card') || el.classList.contains('pl-dot') || el.classList.contains('cc')) return 'panel';
    if (el.classList.contains('cs2') || el.closest('.ft-links')) return 'link';
    return 'ui';
  };

  const goesAway = (el) =>
    !!(el && el.tagName === 'A' && el.getAttribute('target') === '_blank');

  const addH = (el, isPlay = false, hoverOnly = false) => {
    if (!el || el.__sfx) return;
    el.__sfx = 1;
    const kind = isPlay ? 'card' : kindOf(el);
    const away = goesAway(el);

    const playCursorCue = () => {
      if (kind === 'card') {
        const r = el.getBoundingClientRect();
        const y = r.top / Math.max(1, innerHeight);
        const x = r.left / Math.max(1, innerWidth);
        SFX.play('hover.card', Math.min(1, Math.max(0, y * 0.7 + x * 0.3)));
      } else {
        SFX.play('hover.' + kind);
      }
    };

    el.addEventListener('mouseenter', playCursorCue);
    if (!hoverOnly) {
      el.addEventListener('click', () => {
        SFX.play(el.dataset.sfx || (away ? 'away' : 'tap.' + kind));
      });
    } else {
      el.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch' || e.pointerType === 'pen') playCursorCue();
      }, { passive: true });
    }
  };

  /* Void click / tap on empty space works across Desktop, Tablet & HP */
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!t || typeof t.closest !== 'function') return;
    if (t.closest('video, iframe, #sfx-toggle, #modal')) return;
    let node = t;
    while (node && node !== document) {
      if (node.__sfx) return;
      node = node.parentNode;
    }
    if (t.closest('a[href], button, input, select, textarea, label, [role="button"]')) {
      SFX.play('tap.ui');
    } else {
      SFX.play('tap.void');
    }
  }, { passive: true });

  /* Hydrate profile and text */
  const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  const setHtml = (id, val) => { const el = document.getElementById(id); if (el) el.innerHTML = val; };

  const renderProfile = () => {
    setText('h-role', D.roleBadge);
    setText('h-l1', D.heroLine1);
    setText('h-l2', D.heroLine2);
    setHtml('h-sub', D.heroSub);
    setText('hud-city', D.cityLabel);
    setText('nc-zone', T('zoneLabel'));
    setText('c-city', T('contactCity') || D.cityLabel);
    setText('c-brand', `${D.brandFirst} ${D.brandLast}`);
    const ftBigText = D.footerBig || D.brandLast;
    setText('ft-big', ftBigText);
    document.getElementById('ft-big')?.setAttribute('data-txt', ftBigText);
    setText('ft-owner', D.fullName);
    setText('ft-studio', 'POST-PRODUCTION');
    setText('ft-city', D.cityLabel);

    const statsEl = document.getElementById('h-stats');
    if (statsEl && D.stats) {
      statsEl.innerHTML = D.stats.map(s =>
        `<div class="h-stat"><div class="n">${esc(s.num)}</div><div class="k">${esc(s.label)}</div></div>`
      ).join('');
    }
  };
  renderProfile();

  /* Live clock and timecodes */
  const updateClock = () => {
    const now = new Date();
    const clockLocale = I18N?.getLang?.() === 'ar' ? 'ar-SA-u-nu-latn' : 'en-GB';
    try {
      const fmt = new Intl.DateTimeFormat(clockLocale, {
        timeZone: D.timezone || 'Asia/Jakarta',
        weekday: 'short', day: '2-digit', month: 'short',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
      });
      const parts = Object.fromEntries(fmt.formatToParts(now).map(p => [p.type, p.value]));
      setText('nc-day', (parts.weekday || '').toUpperCase());
      setText('nc-date', `${parts.day} ${(parts.month || '').toUpperCase()}`);
      const tEl = document.getElementById('nc-time');
      if (tEl) tEl.innerHTML = `${parts.hour}<i>:</i>${parts.minute}<i>:</i>${parts.second}`;
      const hr = parseInt(parts.hour, 10);
      document.getElementById('nc-orb')?.classList.toggle('night', hr < 6 || hr >= 18);
    } catch {
      const h = pad(now.getHours()), m = pad(now.getMinutes()), s = pad(now.getSeconds());
      const tEl = document.getElementById('nc-time');
      if (tEl) tEl.innerHTML = `${h}<i>:</i>${m}<i>:</i>${s}`;
    }
  };
  updateClock();
  setInterval(updateClock, 1000);
  onLangRefresh.push(() => {
    renderProfile();
    updateClock();
  });

  const tcStart = performance.now();
  const tcNodes = [document.getElementById('hero-tc'), document.getElementById('ft-tc')];
  const visibleTc = new Set(tcNodes.filter(Boolean));
  if ('IntersectionObserver' in window) {
    const tcObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visibleTc.add(entry.target);
        else visibleTc.delete(entry.target);
      }
    });
    tcNodes.filter(Boolean).forEach(el => tcObserver.observe(el));
  }
  let lastTcFrame = -1;
  setInterval(() => {
    if (document.hidden || !visibleTc.size || isMotionOff()) return;
    const tcFrames = Math.floor((performance.now() - tcStart) * 24 / 1000);
    if (tcFrames === lastTcFrame) return;
    lastTcFrame = tcFrames;
    const f = tcFrames % 24;
    const sec = Math.floor(tcFrames / 24) % 60;
    const min = Math.floor(tcFrames / 1440) % 60;
    const hr = Math.floor(tcFrames / 86400) % 24;
    const tc = `${pad(hr)}:${pad(min)}:${pad(sec)}:${pad(f)}`;
    for (const el of visibleTc) el.textContent = el === tcNodes[1] ? 'TC ' + tc : tc;
  }, 1000 / 24);

  /* Preloader */
  (() => {
    const ldr = document.getElementById('ldr');
    const wv = document.getElementById('l-wave');
    const fill = document.getElementById('l-fill');
    const pct = document.getElementById('l-pct');
    const ltc = document.getElementById('l-tc');
    const say = document.getElementById('l-say');

    if (wv) {
      for (let i = 0; i < 34; i++) {
        const s = document.createElement('span');
        s.style.cssText = `transform:scaleY(${((Math.random() * 17 + 3) / 17).toFixed(3)});animation-delay:${(Math.random() * .9).toFixed(2)}s;animation-duration:${(Math.random() * .5 + .55).toFixed(2)}s`;
        wv.appendChild(s);
      }
    }

    let p = 0;
    const hideLoader = () => {
      if (!ldr) return;
      ldr.classList.add('out');
      setTimeout(() => { ldr.style.display = 'none'; }, 700);
    };
    const hasHashTarget = Boolean(location.hash && location.hash.length > 1 && document.querySelector(location.hash));
    if (hasHashTarget) {
      hideLoader();
    } else {
      const stages = T('preloaderStages');
      const tick = setInterval(() => {
        p = Math.min(100, p + (IS_MOBILE ? 14 : 9));
        if (fill) fill.style.width = p + '%';
        if (pct) pct.textContent = p + '%';
        if (ltc) {
          const f2 = Math.floor(p * 0.24);
          ltc.textContent = `00:00:${pad(Math.floor(f2 / 24) % 60)}:${pad(f2 % 24)}`;
        }
        if (say) {
          if (p < 35) say.textContent = stages[0];
          else if (p < 70) say.textContent = stages[1];
          else if (p < 99) say.textContent = stages[2];
          else say.textContent = stages[3];
        }
        if (p >= 100) {
          clearInterval(tick);
          setTimeout(hideLoader, 220);
        }
      }, 40);
    }
  })();

  let cinemaOpen = false;
  let syncHeroEmbed = () => {};

  /* Procedural hero background canvas and optional video */
  (() => {
    let backgroundReady = false;
    const cv = document.getElementById('hero-canvas');
    if (cv) {
      const ctx = cv.getContext('2d');
      let w = 0, h = 0;
      const orbs = Array.from({ length: 14 }, (_, i) => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.08 + Math.random() * 0.2,
        vx: (Math.random() - 0.5) * 0.0007,
        vy: (Math.random() - 0.5) * 0.0005,
        c: i % 3 === 0 ? 'rgba(255,46,151,0.16)' : i % 3 === 1 ? 'rgba(47,240,255,0.12)' : 'rgba(185,255,46,0.09)',
      }));
      // Rasterize the soft glow once, then animate the existing canvas layer
      // with its compositor transform rather than recreating 14 gradients
      // and repainting the whole viewport every animation frame.
      const paintFallback = () => {
        if (backgroundReady) return;
        w = cv.width = Math.max(1, Math.round(innerWidth * 0.5));
        h = cv.height = Math.max(1, Math.round(innerHeight * 0.5));
        ctx.fillStyle = '#060509';
        ctx.fillRect(0, 0, w, h);
        for (const o of orbs) {
          const gx = o.x * w, gy = o.y * h, rad = o.r * Math.max(w, h);
          const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, rad);
          g.addColorStop(0, o.c);
          g.addColorStop(1, 'transparent');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
        const sg = ctx.createLinearGradient(0, h * 0.45, w, h * 0.45);
        sg.addColorStop(0, 'transparent');
        sg.addColorStop(0.5, 'rgba(47, 240, 255, 0.14)');
        sg.addColorStop(1, 'transparent');
        ctx.fillStyle = sg;
        ctx.fillRect(0, h * 0.45 - 1, w, 2);
      };
      paintFallback();
      let resizePending = 0;
      addEventListener('resize', () => {
        clearTimeout(resizePending);
        resizePending = setTimeout(paintFallback, 120);
      }, { passive: true });
      let canvasVisible = true;
      const syncCanvasMotion = () => cv.classList.toggle('perf-idle', !canvasVisible || document.hidden || backgroundReady);
      new IntersectionObserver(([entry]) => { canvasVisible = entry.isIntersecting; syncCanvasMotion(); }).observe(cv);
      document.addEventListener('visibilitychange', syncCanvasMotion);
      addEventListener('portfolio:heroready', () => cv.classList.add('perf-idle'));
    }

    // Optional real background GIF / MP4 / Showreel embed
    const bgWrap = document.getElementById('h-vbg');
    const bg = D.heroBg || {};
    const source = bg.mp4Url || bg.vimeoId ? bg : (D.showreel || {});
    if (bgWrap) {
      const markReady = element => {
        backgroundReady = true;
        element.classList.add('rdy');
        dispatchEvent(new CustomEvent('portfolio:heroready'));
      };
      if (bg.opacity != null) bgWrap.style.setProperty('--hero-bg-op', String(bg.opacity));
      if (bg.gifUrl) {
        const img = document.createElement('img');
        img.className = 'h-bg-img';
        img.alt = '';
        img.setAttribute('aria-hidden', 'true');
        img.src = bg.gifUrl;
        if (img.complete) markReady(img);
        else img.addEventListener('load', () => markReady(img), { once: true });
        bgWrap.appendChild(img);
      } else if (source.mp4Url) {
        const v = document.createElement('video');
        v.src = source.mp4Url;
        v.muted = true; v.autoplay = true; v.loop = true; v.playsInline = true;
        v.addEventListener('canplay', () => markReady(v), { once: true });
        bgWrap.appendChild(v);
      } else if (source.vimeoId || source.youtubeId) {
        const f = document.createElement('iframe');
        f.allow = 'autoplay; fullscreen';
        f.title = 'Hero background showreel';
        f.style.background = '#060509';
        f.style.backgroundColor = '#060509';
        f.src = source.vimeoId
          ? `https://player.vimeo.com/video/${encodeURIComponent(source.vimeoId)}?background=1&autoplay=1&loop=1&muted=1&playsinline=1&quality=720p&api=1&dnt=1`
          : `https://www.youtube-nocookie.com/embed/${encodeURIComponent(source.youtubeId)}?autoplay=1&mute=1&loop=1&playlist=${encodeURIComponent(source.youtubeId)}&controls=0&modestbranding=1&rel=0`;
        let heroShown = false;
        let cover;
        let showFallback = 0;
        // A loaded iframe can still contain an error page. Keep a real cover
        // until playback starts, without competing with a fast video load.
        const showCover = () => {
          if (heroShown || cover || !heroVisible || cinemaOpen) return;
          const item = D.projects?.find(p => p.vimeoId === source.vimeoId);
          if (!item?.poster) return;
          const image = new Image();
          cover = image;
          cover.className = 'h-bg-img';
          cover.alt = '';
          cover.onload = () => {
            if (heroShown || cover !== image) return;
            bgWrap.prepend(cover);
            markReady(cover);
          };
          if (item.posterSrcset) {
            cover.sizes = '100vw';
            cover.srcset = item.posterSrcset;
          }
          cover.src = item.poster;
        };
        const showHero = () => {
          if (heroShown) return;
          heroShown = true;
          clearTimeout(showFallback);
          cover?.remove();
          markReady(f);
        };
        const postHero = (method, value) => {
          try {
            const payload = value !== undefined ? { method, value } : { method };
            f.contentWindow?.postMessage(JSON.stringify(payload), '*');
          } catch {}
        };
        if (source.vimeoId) {
          addEventListener('message', (ev) => {
            if (ev.origin !== 'https://player.vimeo.com' || ev.source !== f.contentWindow) return;
            try {
              const msg = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
              if (!msg) return;
              if (msg.event === 'ready') {
                postHero('addEventListener', 'play');
                postHero('addEventListener', 'timeupdate');
                postHero(heroVisible && !document.hidden ? 'play' : 'pause');
              } else if (msg.event === 'play' || (msg.event === 'timeupdate' && (!msg.data || msg.data.seconds >= 0))) {
                showHero();
              }
            } catch {}
          });
          f.addEventListener('load', () => {
            postHero('addEventListener', 'play');
            postHero('addEventListener', 'timeupdate');
            postHero(heroVisible && !document.hidden ? 'play' : 'pause');
          });
        } else {
          f.addEventListener('load', showHero);
        }
        let heroVisible = false;
        syncHeroEmbed = () => {
          clearTimeout(showFallback);
          if (cinemaOpen) {
            if (f.isConnected) f.remove();
            f.classList.remove('rdy');
            heroShown = false;
            if (cover && !cover.isConnected) cover = null;
            return;
          }
          if (!heroVisible || document.hidden) {
            if (f.isConnected) postHero('pause');
            return;
          }
          if (!f.isConnected) bgWrap.appendChild(f);
          if (!heroShown && source.vimeoId) showFallback = setTimeout(showCover, 3000);
          postHero('play');
        };
        document.addEventListener('visibilitychange', syncHeroEmbed);
        new IntersectionObserver(([entry]) => {
          heroVisible = entry.isIntersecting;
          if (!document.body.classList.contains('is-sliding')) syncHeroEmbed();
        }).observe(bgWrap);
      }
    }
  })();

  /* Ticker and filmstrips */
  (() => {
    const renderTicker = () => {
      const items = T('ticker');
      const t = document.getElementById('t-track');
      if (t && Array.isArray(items)) {
        t.innerHTML = [...items, ...items].map(x => `<div class="t-item">${esc(x)}<div class="t-gem"></div></div>`).join('');
      }
    };
    renderTicker();
    onLangRefresh.push(renderTicker);
    ['fs1', 'fs2', 'fs4'].forEach(id => {
      const f = document.getElementById(id);
      if (!f) return;
      for (let i = 0; i < 110; i++) {
        const h = document.createElement('div');
        h.className = 'fs-hole';
        f.appendChild(h);
      }
    });
  })();

  /* About section hydration */
  (() => {
    const renderAboutText = (initial = false) => {
      const ab = D.about;
      if (!ab) return;
      const name = ab.name || D.fullName;
      const parts = name.split(' ');
      setHtml('ab-title', `${esc(parts[0] || name)}<br /><b>${esc(parts.slice(1).join(' ') || D.brandLast)}</b>`);
      setHtml('ab-tag', ab.tag);
      setHtml('ab-bio', ab.bio);
      setHtml('ab-quote', `<span class="ab-q-mark">&ldquo;</span>${ab.quote}<span class="ab-q-mark">&rdquo;</span>`);
      setText('ab-edu-t', ab.educationTitle);
      setText('ab-edu-y', ab.educationSub);
      setText('ab-face-tc', ab.subjectCode);
      setText('ab-exp-n', ab.expYears);
      setText('ab-exp-k', ab.expTitle);
      setText('ab-exp-tc', ab.expSince);

      if (initial) {
        const ldrFace = document.getElementById('l-face-img');
        if (ldrFace && ab.portraitUrl) {
          ldrFace.src = resPath(ab.portraitUrl);
          ldrFace.alt = name;
        }
        const pWrap = document.getElementById('ab-portrait');
        if (pWrap) {
          if (ab.portraitUrl) {
            pWrap.innerHTML = `<img src="${esc(resPath(ab.portraitUrl))}" alt="${esc(name)}" width="180" height="240" loading="lazy" />`;
          } else {
            pWrap.innerHTML = `
              <svg viewBox="0 0 220 220" fill="none" aria-label="${esc(name)}">
                <rect width="220" height="220" fill="#080711"/>
                <circle cx="110" cy="84" r="38" stroke="#ff2e97" stroke-width="1.5"/>
                <path d="M44 198c8-40 32-58 66-58s58 18 66 58" stroke="#b9ff2e" stroke-width="1.5"/>
                <rect x="82" y="74" width="56" height="16" stroke="#2ff0ff" stroke-width="1.3" fill="rgba(47,240,255,0.12)"/>
                <line x1="16" y1="110" x2="204" y2="110" stroke="rgba(255,46,151,0.25)" stroke-dasharray="4 4"/>
                <circle cx="110" cy="110" r="88" stroke="rgba(47,240,255,0.15)" stroke-dasharray="2 6"/>
              </svg>`;
          }
        }
        const ch = document.getElementById('ab-channels');
        if (ch && ab.toolkit) {
          ch.innerHTML = ab.toolkit.map(t => `
            <div class="ab-ch">
              <span class="ab-ch-chip ${esc(t.color)}">${esc(t.chip)}</span>
              <span class="ab-ch-n">${esc(t.name)}</span>
              <div class="ab-m"><div class="ab-m-f ${esc(t.meterClass)}"></div></div>
            </div>`).join('');
        }
      }

      const rule = document.getElementById('ab-rule');
      if (rule && ab.timelineYears) {
        const len = ab.timelineYears.length - 1;
        rule.innerHTML = ab.timelineYears.map((y, i) => {
          const pct = parseFloat(ab.timelineRoles?.find(r => r.range.startsWith(y))?.left ?? (i / len) * 100);
          const cls = i === len ? ' class="end"' : '';
          return `<span style="left:${pct.toFixed(1)}%"${cls}>${esc(y)}</span>`;
        }).join('');
      }

      const rows = document.getElementById('ab-rows');
      if (rows && ab.timelineRoles) {
        rows.innerHTML = ab.timelineRoles.map(r => `
          <div class="ab-row">
            <div class="ab-rl">${esc(r.role)}</div>
            <div class="ab-bd">
              <div class="ab-clip${r.hi ? ' hi' : ''}${r.live ? ' live' : ''}" style="left:${esc(r.left)};width:${esc(r.width)}">
                <i>${esc(r.range)}</i>${r.live ? '<span class="ab-live" aria-label="Active">&#9679;</span>' : ''}
              </div>
              ${r.kf ? `<div class="ab-kf" style="left:${esc(r.kf)}"></div>` : ''}
            </div>
          </div>`).join('');
      }
    };
    renderAboutText(true);
    const ab = D.about;
    if (!ab) return;
    onLangRefresh.push(() => renderAboutText(false));

  })();

  /* Before and after VFX sliders */
  (() => {
    const grid = document.getElementById('sh-grid');
    if (!grid || !D.shots) return;

    const ICONS = {
      play: '<svg viewBox="0 0 24 24" width="12" height="12"><polygon points="6,4 20,12 6,20" fill="currentColor"/></svg>',
      pause: '<svg viewBox="0 0 24 24" width="12" height="12"><rect x="6" y="4" width="4.5" height="16" fill="currentColor"/><rect x="13.5" y="4" width="4.5" height="16" fill="currentColor"/></svg>',
    };

    const drawScene = (ctx, w, h, mode, isAfter, time, stageStep = 2) => {
      ctx.clearRect(0, 0, w, h);
      if (mode === 'procedural-studio') {
        if (isAfter && stageStep === 1) {
          // Depth map & chroma key matte preview (placeholder until Step 2 video embed is added)
          const depth = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.65);
          depth.addColorStop(0, '#464f63');
          depth.addColorStop(0.55, '#191d28');
          depth.addColorStop(1, '#060509');
          ctx.fillStyle = depth;
          ctx.fillRect(0, 0, w, h);

          ctx.strokeStyle = 'rgba(47, 240, 255, 0.25)';
          ctx.lineWidth = 1;
          for (let i = -5; i <= 5; i++) {
            ctx.beginPath();
            ctx.moveTo(w / 2 + i * (w * 0.06), h * 0.68);
            ctx.lineTo(w / 2 + i * (w * 0.18), h);
            ctx.stroke();
          }
          const bob = Math.sin(time * 2.2) * 3;
          const sx = w * 0.5;
          const sy = h * 0.68 + bob;
          ctx.fillStyle = '#d6e3f0';
          ctx.beginPath();
          ctx.arc(sx, sy - h * 0.28, h * 0.085, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.roundRect(sx - h * 0.12, sy - h * 0.18, h * 0.24, h * 0.24, 16);
          ctx.fill();
          ctx.strokeStyle = '#2ff0ff';
          ctx.lineWidth = 2;
          ctx.strokeRect(sx - h * 0.16, sy - h * 0.4, h * 0.32, h * 0.52);

          ctx.fillStyle = 'rgba(6, 5, 9, 0.85)';
          ctx.fillRect(28, 26, 360, 44);
          ctx.strokeStyle = 'rgba(47, 240, 255, 0.45)';
          ctx.strokeRect(28, 26, 360, 44);
          ctx.fillStyle = '#2ff0ff';
          ctx.font = '600 12px "JetBrains Mono", monospace';
          ctx.fillText('STEP 02 // DEPTH MAP & CHROMA KEY', 44, 48);
          ctx.fillStyle = '#b9ff2e';
          ctx.font = '400 10px "JetBrains Mono", monospace';
          ctx.fillText('READY FOR VIMEO EMBED IN JS/DATA.JS', 44, 63);
          return;
        }
        // Background wall
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        if (!isAfter) {
          bg.addColorStop(0, '#3a3b40');
          bg.addColorStop(1, '#26272b');
        } else {
          bg.addColorStop(0, '#0a0714');
          bg.addColorStop(1, '#1a0a24');
        }
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        // Floor perspective grid
        ctx.strokeStyle = isAfter ? 'rgba(47,240,255,0.22)' : 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        for (let i = -5; i <= 5; i++) {
          ctx.beginPath();
          ctx.moveTo(w / 2 + i * (w * 0.06), h * 0.68);
          ctx.lineTo(w / 2 + i * (w * 0.18), h);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(0, h * 0.68);
        ctx.lineTo(w, h * 0.68);
        ctx.stroke();

        // Set extension window / neon arch
        if (isAfter) {
          const glow = ctx.createRadialGradient(w * 0.5, h * 0.42, 10, w * 0.5, h * 0.42, w * 0.35);
          glow.addColorStop(0, 'rgba(255,46,151,0.38)');
          glow.addColorStop(0.5, 'rgba(47,240,255,0.16)');
          glow.addColorStop(1, 'transparent');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, w, h);

          ctx.strokeStyle = '#ff2e97';
          ctx.lineWidth = 3;
          ctx.strokeRect(w * 0.28, h * 0.14, w * 0.44, h * 0.54);
          ctx.strokeStyle = '#b9ff2e';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(w * 0.31, h * 0.18, w * 0.38, h * 0.46);
        } else {
          // Tracking markers on raw plate
          ctx.strokeStyle = 'rgba(255,255,255,0.3)';
          ctx.lineWidth = 1.5;
          [[0.25, 0.25], [0.75, 0.25], [0.25, 0.55], [0.75, 0.55]].forEach(([rx, ry]) => {
            const x = w * rx, y = h * ry;
            ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y);
            ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8); ctx.stroke();
          });
        }

        // Animated subject silhouette + camera dolly bob
        const bob = Math.sin(time * 2.2) * 4;
        const sx = w * 0.5 + Math.sin(time * 0.9) * 14;
        const sy = h * 0.68 + bob;
        ctx.fillStyle = isAfter ? '#060509' : '#1b1c20';
        ctx.beginPath();
        ctx.arc(sx, sy - h * 0.28, h * 0.085, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(sx - h * 0.12, sy - h * 0.18, h * 0.24, h * 0.24, 16);
        ctx.fill();

        if (isAfter) {
          ctx.strokeStyle = '#2ff0ff';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(sx, sy - h * 0.28, h * 0.085, -0.5, 1.4);
          ctx.stroke();
          // Floating particles
          ctx.fillStyle = 'rgba(185,255,46,0.7)';
          for (let p = 0; p < 14; p++) {
            const px = ((p * 97 + time * 35) % w);
            const py = ((p * 61 + Math.sin(time + p) * 20) % (h * 0.7));
            ctx.fillRect(px, py, 2.5, 2.5);
          }
        }
      } else {
        // Procedural Sky & Horizon
        const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
        if (!isAfter || stageStep === 0) {
          sky.addColorStop(0, '#d8dbe2');
          sky.addColorStop(1, '#eef0f5');
        } else if (stageStep === 1) {
          sky.addColorStop(0, '#141b33');
          sky.addColorStop(1, '#3b2454');
        } else {
          sky.addColorStop(0, '#09061a');
          sky.addColorStop(0.55, '#3d1042');
          sky.addColorStop(1, '#ff2e97');
        }
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, h);

        // Moving volumetric clouds when After or step >= 1
        if (isAfter && stageStep >= 1) {
          for (let c = 0; c < 6; c++) {
            const cx = ((c * 0.24 + time * 0.03) % 1.3 - 0.15) * w;
            const cy = h * (0.18 + (c % 3) * 0.11);
            const cg = ctx.createRadialGradient(cx, cy, 8, cx, cy, w * 0.22);
            cg.addColorStop(0, stageStep === 2 ? 'rgba(47,240,255,0.28)' : 'rgba(200,210,235,0.25)');
            cg.addColorStop(1, 'transparent');
            ctx.fillStyle = cg;
            ctx.fillRect(0, 0, w, h * 0.75);
          }
        }

        // Anamorphic sun flare on final step
        if (isAfter && stageStep === 2) {
          const sunX = w * 0.68, sunY = h * 0.36;
          const sg = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, w * 0.28);
          sg.addColorStop(0, 'rgba(255,255,255,0.95)');
          sg.addColorStop(0.2, 'rgba(185,255,46,0.45)');
          sg.addColorStop(1, 'transparent');
          ctx.fillStyle = sg;
          ctx.fillRect(0, 0, w, h);
          // Horizontal anamorphic streak
          const fl = ctx.createLinearGradient(0, sunY, w, sunY);
          fl.addColorStop(0, 'transparent');
          fl.addColorStop(0.68, 'rgba(47,240,255,0.65)');
          fl.addColorStop(1, 'transparent');
          ctx.fillStyle = fl;
          ctx.fillRect(0, sunY - 2, w, 4);
        }

        // Horizon silhouette mountains & pitch
        ctx.fillStyle = isAfter ? '#0b0814' : '#4a4e57';
        ctx.beginPath();
        ctx.moveTo(0, h * 0.72);
        ctx.lineTo(w * 0.18, h * 0.58);
        ctx.lineTo(w * 0.38, h * 0.68);
        ctx.lineTo(w * 0.62, h * 0.56);
        ctx.lineTo(w * 0.84, h * 0.66);
        ctx.lineTo(w, h * 0.6);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();

        // Foreground turf / pitch lines
        ctx.fillStyle = isAfter ? '#0e1a12' : '#3a423c';
        ctx.fillRect(0, h * 0.72, w, h * 0.28);
      }
    };

    const runners = [];
    const visibleShots = new Set();
    const hydrateShotLayer = (el) => {
      if (el?.tagName === 'IFRAME' && !el.getAttribute('src') && el.dataset.src) {
        el.setAttribute('src', el.dataset.src);
      }
    };
    // Loading every comparison on first touch competes with the opening reel.
    // Let the existing proximity observer request only the approaching pair.
    let shotFrame = 0;
    const shotObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const fig = entry.target;
        if (entry.isIntersecting) {
          visibleShots.add(fig);
          if (fig.__onShotEnter) fig.__onShotEnter();
          if (!shotFrame) shotFrame = requestAnimationFrame(loop);
        } else {
          visibleShots.delete(fig);
          if (fig.__onShotLeave) fig.__onShotLeave();
        }
      }
    }, { rootMargin: '500px 0px' });

    const picks = D.homeShotIds || D.shots.map(shot => shot.id);
    const featured = picks.slice(0, 3).map(id => D.shots.find(shot => shot.id === id)).filter(Boolean);
    const allLink = document.querySelector('#shots .project-link');
    const updateLink = () => {
      const count = D.shots.filter(s => s.slug && !s.vimeoHash).length;
      if (!allLink || count <= featured.length) return;
      allLink.textContent = document.documentElement.lang === 'ar'
        ? `كل مشاريع المؤثرات البصرية (${count}) ↗` : `View all VFX breakdowns (${count}) ↗`;
    };
    updateLink();
    onLangRefresh.push(updateLink);
    featured.forEach(shot => {
      const curShot = () => D.shots.find(s => s.id === shot.id) || shot;
      const renderLayer = (side, vimeoId, mp4Url, label, cropTb = false) => {
        const cls = `sh-v sh-${side}${cropTb ? ' crop-tb' : ''}`;
        if (vimeoId) {
          const vSrc = `https://player.vimeo.com/video/${encodeURIComponent(vimeoId)}?background=1&autoplay=1&loop=1&muted=1&playsinline=1&quality=720p&autopause=0&transparent=0&api=1&dnt=1`;
          return `<iframe class="${cls}" data-src="${vSrc}" style="background:#060509" allow="autoplay; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" title="${esc(shot.name)}: ${label}"></iframe>`;
        }
        if (mp4Url) {
          return `<video class="${cls}" src="${esc(mp4Url)}" muted autoplay loop playsinline preload="metadata"></video>`;
        }
        return `<canvas class="${cls}" width="960" height="540"></canvas>`;
      };

      const steps = Array.isArray(shot.steps) ? shot.steps : [];
      const hasStages = !!(shot.hasStages && steps.length);
      const customStepLayers = hasStages ? steps.map((st, idx) => {
        if (st.vimeoId) {
          const sSrc = `https://player.vimeo.com/video/${encodeURIComponent(st.vimeoId)}?background=1&autoplay=1&loop=1&muted=1&playsinline=1&quality=720p&autopause=0&transparent=0&api=1&dnt=1`;
          return `<iframe class="sh-v sh-stage-layer" data-stage-idx="${idx}" data-src="${sSrc}" style="background:#060509" allow="autoplay; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" title="${esc(shot.name)}: ${esc(st.title)}"></iframe>`;
        }
        if (st.mp4Url) {
          return `<video class="sh-v sh-stage-layer" data-stage-idx="${idx}" src="${esc(st.mp4Url)}" muted autoplay loop playsinline preload="metadata"></video>`;
        }
        return '';
      }).join('') : '';

      const fig = document.createElement('figure');
      fig.className = 'sh';
      fig.innerHTML = `
        <div class="sh-media">
          <div class="sh-stage"${shot.aspectRatio ? ` style="aspect-ratio:${esc(shot.aspectRatio)}"` : ''}>
            ${renderLayer('after', shot.afterVimeoId, shot.afterMp4Url, 'AFTER', shot.afterCrop43)}
            ${renderLayer('before', shot.beforeVimeoId, shot.beforeMp4Url, 'BEFORE', shot.beforeCrop43)}
            ${customStepLayers}
            <div class="sh-seam" aria-hidden="true"><span class="sh-grip"></span></div>
            <span class="sh-lab sh-lab-b">${esc(T('before'))}</span>
            <span class="sh-lab sh-lab-a">${esc(T('after'))}</span>
            <input class="sh-range" type="range" min="0" max="100" value="50" step="0.5" aria-label="${esc(shot.name)} comparison slider" />
            <button class="sh-play" type="button" aria-label="${esc(T('pauseComp'))}">${ICONS.pause}</button>
            ${hasStages ? `
              <canvas class="sh-v sh-stagesv" width="960" height="540"></canvas>
              <i class="sh-stageline" aria-hidden="true"></i>` : ''}
          </div>
          ${hasStages ? `
            <ol class="sh-steps" aria-label="${esc(shot.name)} breakdown stages">
              ${steps.map((st, idx) => `<li><button type="button" class="sh-step-btn" data-step="${idx}"><b>${esc(st.num)}</b><span>${esc(st.title)}</span><small>${esc(st.desc)}</small></button></li>`).join('')}
            </ol>` : ''}
        </div>
        <figcaption class="sh-cap">
          <p class="sh-craft">${esc(shot.craft)}</p>
          <h3 class="sh-name">${esc(shot.name)}</h3>
          <p class="sh-lead">${esc(shot.lead)}</p>
          <ul class="sh-does">${shot.does.map(d => `<li>${esc(d)}</li>`).join('')}</ul>
          ${hasStages ? `<button class="sh-stages-btn" type="button" aria-pressed="false">${ICONS.play} ${esc(T('watchStages'))} <small>${esc(T('stepsCount', steps.length))}</small></button>` : ''}
        </figcaption>`;
      grid.appendChild(fig);

      const stage = fig.querySelector('.sh-stage');
      if (stage) addH(stage, true, true);
      const range = fig.querySelector('.sh-range');
      const playBtn = fig.querySelector('.sh-play');
      const labB = fig.querySelector('.sh-lab-b');
      const labA = fig.querySelector('.sh-lab-a');
      const elBefore = fig.querySelector('.sh-before');
      const elAfter = fig.querySelector('.sh-after');
      const ctxB = elBefore && elBefore.getContext ? elBefore.getContext('2d') : null;
      const ctxA = elAfter && elAfter.getContext ? elAfter.getContext('2d') : null;

      const paintSlider = () => {
        const v = +range.value;
        stage.style.setProperty('--x', v + '%');
        if (labB) labB.style.opacity = v < 14 ? '0' : '1';
        if (labA) labA.style.opacity = v > 86 ? '0' : '1';
      };
      range.addEventListener('input', paintSlider);
      paintSlider();

      let playing = true;
      let staging = false;
      let stageClock = 0;

      const syncLayerPlayback = (layer, play) => {
        if (!layer) return;
        if (layer.tagName === 'VIDEO') {
          if (play) layer.play().catch(() => {});
          else layer.pause();
        } else if (layer.tagName === 'IFRAME') {
          try {
            layer.contentWindow?.postMessage(JSON.stringify({ method: play ? 'play' : 'pause' }), 'https://player.vimeo.com');
          } catch {}
        }
      };

      /* Keep dual Vimeo Before/After iframes aligned from frame 0 once both load */
      if (elBefore?.tagName === 'IFRAME' && elAfter?.tagName === 'IFRAME') {
        let readyCount = 0;
        const syncBoth = () => {
          readyCount++;
          if (readyCount < 2) return;
          setTimeout(() => {
            const shouldPlay = playing && visibleShots.has(fig);
            [elBefore, elAfter].forEach(f => {
              try {
                f.contentWindow?.postMessage(JSON.stringify({ method: 'setCurrentTime', value: 0 }), 'https://player.vimeo.com');
                f.contentWindow?.postMessage(JSON.stringify({ method: shouldPlay ? 'play' : 'pause' }), 'https://player.vimeo.com');
              } catch {}
            });
          }, 250);
        };
        elBefore.addEventListener('load', syncBoth, { once: true });
        elAfter.addEventListener('load', syncBoth, { once: true });
      }
      playBtn.addEventListener('click', () => {
        playing = !playing;
        playBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
        playBtn.setAttribute('aria-label', playing ? T('pauseComp') : T('playComp'));
        syncLayerPlayback(elBefore, playing);
        syncLayerPlayback(elAfter, playing);
      });

      const stagesBtn = fig.querySelector('.sh-stages-btn');
      const stagesCv = fig.querySelector('.sh-stagesv');
      const stagesCtx = stagesCv ? stagesCv.getContext('2d') : null;
      const stepEls = [...fig.querySelectorAll('.sh-steps li')];
      const stepBtns = [...fig.querySelectorAll('.sh-step-btn')];
      const customLayers = [...fig.querySelectorAll('.sh-stage-layer')];
      let activeStageIdx = 0;
      let manualStageLock = false;

      const applyStageStep = (idx, normProgress) => {
        activeStageIdx = idx;
        stage.dataset.stage = String(idx);
        stage.style.setProperty('--sp', normProgress.toFixed(3));
        stepEls.forEach((li, i) => {
          li.classList.toggle('on', i === idx);
          li.classList.toggle('done', i < idx);
        });
        [elBefore, elAfter, stagesCv, ...customLayers].forEach(el => el?.classList.remove('sh-layer-on'));
        const st = steps[idx];
        const customEl = customLayers.find(el => Number(el.dataset.stageIdx) === idx);
        if (st?.source === 'before' && elBefore) {
          hydrateShotLayer(elBefore);
          elBefore.classList.add('sh-layer-on');
        } else if (st?.source === 'after' && elAfter) {
          hydrateShotLayer(elAfter);
          elAfter.classList.add('sh-layer-on');
        } else if (customEl) {
          hydrateShotLayer(customEl);
          customEl.classList.add('sh-layer-on');
        } else if (stagesCv) {
          stagesCv.classList.add('sh-layer-on');
          if (stagesCtx) drawScene(stagesCtx, 960, 540, shot.mode, true, performance.now() / 1000, idx);
        }
      };

      const setStagingState = (next) => {
        staging = next;
        stageClock = 0;
        manualStageLock = false;
        fig.classList.toggle('sh-staging', staging);
        if (stagesBtn) {
          stagesBtn.setAttribute('aria-pressed', String(staging));
          const curStepsLen = (curShot().steps || steps).length;
          stagesBtn.innerHTML = staging
            ? `${ICONS.pause} ${esc(T('exitStages'))} <small>${esc(T('stepsCount', curStepsLen))}</small>`
            : `${ICONS.play} ${esc(T('watchStages'))} <small>${esc(T('stepsCount', curStepsLen))}</small>`;
        }
        if (staging) {
          applyStageStep(0, 0);
        } else {
          delete stage.dataset.stage;
          [elBefore, elAfter, stagesCv, ...customLayers].forEach(el => el?.classList.remove('sh-layer-on'));
        }
      };

      if (stagesBtn && hasStages) {
        stagesBtn.addEventListener('click', () => setStagingState(!staging));
        stepBtns.forEach((btn, idx) => {
          addH(btn);
          btn.addEventListener('click', () => {
            if (!staging) setStagingState(true);
            manualStageLock = true;
            const norm = steps.length > 1 ? idx / (steps.length - 1) : 1;
            applyStageStep(idx, norm);
          });
        });
      }

      onLangRefresh.push(() => {
        const s = curShot();
        const cEl = fig.querySelector('.sh-craft');
        const nEl = fig.querySelector('.sh-name');
        const lEl = fig.querySelector('.sh-lead');
        const dEl = fig.querySelector('.sh-does');
        if (cEl) cEl.textContent = s.craft;
        if (nEl) nEl.textContent = s.name;
        if (lEl) lEl.textContent = s.lead;
        if (dEl) dEl.innerHTML = (s.does || []).map(d => `<li>${esc(d)}</li>`).join('');
        if (labB) labB.textContent = T('before');
        if (labA) labA.textContent = T('after');
        if (playBtn) playBtn.setAttribute('aria-label', playing ? T('pauseComp') : T('playComp'));
        const curSteps = Array.isArray(s.steps) ? s.steps : steps;
        stepBtns.forEach((btn, idx) => {
          const st = curSteps[idx];
          if (!st) return;
          const sp = btn.querySelector('span');
          const sm = btn.querySelector('small');
          if (sp) sp.textContent = st.title;
          if (sm) sm.textContent = st.desc;
        });
        if (stagesBtn && hasStages) {
          stagesBtn.innerHTML = staging
            ? `${ICONS.pause} ${esc(T('exitStages'))} <small>${esc(T('stepsCount', curSteps.length))}</small>`
            : `${ICONS.play} ${esc(T('watchStages'))} <small>${esc(T('stepsCount', curSteps.length))}</small>`;
        }
      });

      fig.__onShotEnter = () => {
        hydrateShotLayer(elBefore);
        hydrateShotLayer(elAfter);
        if (playing) {
          syncLayerPlayback(elBefore, true);
          syncLayerPlayback(elAfter, true);
        }
        if (staging) {
          const activeCustom = customLayers.find(el => el.classList.contains('sh-layer-on'));
          if (activeCustom) syncLayerPlayback(activeCustom, true);
        }
      };
      fig.__onShotLeave = () => {
        syncLayerPlayback(elBefore, false);
        syncLayerPlayback(elAfter, false);
        customLayers.forEach(layer => syncLayerPlayback(layer, false));
      };
      shotObserver.observe(fig);
      runners.push((dt, t) => {
        if (!visibleShots.has(fig)) return;
        if (staging && hasStages) {
          if (!manualStageLock && !isMotionOff()) {
            const perStep = 4.0;
            const total = perStep * steps.length;
            stageClock = (stageClock + dt) % total;
            const stepIdx = Math.min(steps.length - 1, Math.floor(stageClock / perStep));
            applyStageStep(stepIdx, stageClock / total);
          }
          if (stagesCtx && stagesCv?.classList.contains('sh-layer-on')) {
            drawScene(stagesCtx, 960, 540, shot.mode, true, t, activeStageIdx);
          }
          return;
        }
        if (playing) {
          if (ctxB) drawScene(ctxB, 960, 540, shot.mode, false, t, 0);
          if (ctxA) drawScene(ctxA, 960, 540, shot.mode, true, t, 2);
        }
      });
    });

    // Stop scheduling canvas work while the entire section is off screen.
    let last = performance.now();
    let elapsed = 0;
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;
      if (!cinemaOpen && visibleShots.size) runners.forEach(fn => fn(dt, elapsed));
      shotFrame = visibleShots.size ? requestAnimationFrame(loop) : 0;
    };
  })();

  /* Cinema modal player */
  const modal = document.getElementById('modal');
  const mWrap = document.getElementById('m-wrap');
  const mTitle = document.getElementById('m-title');
  const mTc = document.getElementById('m-tc');
  const mClose = document.getElementById('m-close');
  let modalRaf = 0;
  let lastFocusedEl = null;

  const cleanupModal = () => {
    if (!modal) return;
    const wasOpen = modal.dataset.active === '1';
    modal.dataset.active = '0';
    modal.classList.remove('open', 'ig');
    if (mWrap) mWrap.innerHTML = '';
    cinemaOpen = false;
    syncHeroEmbed();
    cancelAnimationFrame(modalRaf);
    if (wasOpen) SFX.play('close');
    if (wasOpen && lastFocusedEl && typeof lastFocusedEl.focus === 'function') lastFocusedEl.focus();
    lastFocusedEl = null;
  };

  const closeModal = () => {
    if (!modal) return;
    if (typeof modal.close === 'function' && modal.open) {
      modal.close();
    } else {
      modal.removeAttribute('open');
      cleanupModal();
    }
  };

  const projectPath = item => item.slug && !item.vimeoHash
    ? (document.documentElement.lang === 'ar' ? '/ar/work/' : '/work/') + item.slug + '/'
    : null;

  const openModal = (item, isVertical = false) => {
    if (!modal || !mWrap) return;
    trackEvent(item?.cat === 'showreel' ? 'play_showreel' : 'open_project', {
      project_title: item?.title || '',
      category: item?.cat || '',
      aspect: isVertical ? '9:16' : '16:9',
    });
    lastFocusedEl = document.activeElement;
    cinemaOpen = true;
    syncHeroEmbed();
    cancelAnimationFrame(modalRaf);
    mWrap.innerHTML = '';
    mWrap.style.aspectRatio = item.aspectRatio || '';
    modal.classList.toggle('ig', !!isVertical);
    if (mTitle) {
      mTitle.textContent = item.title || T('defaultProject');
      mTitle.classList.toggle('ar', isAR(item.title));
    }
    const catKey = item.cat || 'showreel';
    const category = D.categories?.[catKey] || (catKey === 'SHORT-FORM ADS' ? T('shortFormCat') || (I18N?.getLang?.() === 'ar' ? 'إعلانات قصيرة' : catKey) : catKey);
    setText('m-category', [category, item.year].filter(Boolean).join(' / '));
    const description = document.getElementById('m-description');
    if (description) {
      description.textContent = item.description || '';
      description.hidden = !item.description;
    }
    const projectLink = document.getElementById('m-project');
    if (projectLink) {
      const path = projectPath(item);
      projectLink.hidden = !path;
      if (path) projectLink.href = path;
      else projectLink.removeAttribute('href');
    }
    const roleRow = document.getElementById('m-role');
    const roleVal = document.getElementById('m-role-val');
    if (roleRow && roleVal) {
      roleVal.textContent = item.role || '';
      roleRow.hidden = !item.role;
    }
    const toolsRow = document.getElementById('m-software');
    if (toolsRow) {
      toolsRow.querySelectorAll('.m-chip').forEach(chip => chip.remove());
      const software = item.software || [];
      toolsRow.hidden = !software.length;
      for (const name of software) {
        const chip = document.createElement('span');
        chip.className = 'm-chip';
        chip.textContent = name;
        toolsRow.appendChild(chip);
      }
    }
    if (mTc) mTc.textContent = T('modalTcFmt', item.duration || '01:00');

    if (item.mp4Url) {
      const v = document.createElement('video');
      v.src = item.mp4Url;
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      mWrap.appendChild(v);
    } else if (item.vimeoId) {
      const f = document.createElement('iframe');
      const hParam = item.vimeoHash ? `h=${encodeURIComponent(item.vimeoHash)}&` : '';
      f.src = `https://player.vimeo.com/video/${encodeURIComponent(item.vimeoId)}?${hParam}autoplay=1&title=0&byline=0&dnt=1`;
      f.allow = 'autoplay; fullscreen; picture-in-picture';
      f.allowFullscreen = true;
      mWrap.appendChild(f);
    } else if (item.youtubeId) {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.youtubeId)}?autoplay=1&rel=0&modestbranding=1`;
      f.allow = 'autoplay; fullscreen; encrypted-media';
      f.allowFullscreen = true;
      mWrap.appendChild(f);
    } else {
      // Built-in interactive Cinema Demo Reel Canvas
      const cv = document.createElement('canvas');
      cv.width = isVertical ? 540 : 960;
      cv.height = isVertical ? 960 : 540;
      mWrap.appendChild(cv);
      const ctx = cv.getContext('2d');
      const [c1, c2] = item.palette || ['#ff2e97', '#2ff0ff'];
      let t = 0;

      const renderDemo = () => {
        t += 0.02;
        const w = cv.width, h = cv.height;
        ctx.fillStyle = '#060509';
        ctx.fillRect(0, 0, w, h);

        // Moving cyber gradient aura
        const gx = w * (0.5 + Math.cos(t * 0.7) * 0.25);
        const gy = h * (0.48 + Math.sin(t * 0.9) * 0.2);
        const g = ctx.createRadialGradient(gx, gy, 10, gx, gy, w * 0.65);
        g.addColorStop(0, c1 + '55');
        g.addColorStop(0.5, c2 + '22');
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);

        // Waveform spectrum
        ctx.fillStyle = '#b9ff2e';
        const bars = 42;
        const bw = (w * 0.64) / bars;
        for (let i = 0; i < bars; i++) {
          const amp = (Math.sin(t * 4 + i * 0.45) * 0.5 + 0.5) * 44 + 6;
          ctx.globalAlpha = 0.55;
          ctx.fillRect(w * 0.18 + i * bw, h * 0.72 - amp / 2, bw * 0.6, amp);
        }
        ctx.globalAlpha = 1;

        // Viewfinder reticle
        ctx.strokeStyle = 'rgba(255,46,151,0.45)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(24, 24, w - 48, h - 48);

        // Title & Demo HUD
        ctx.fillStyle = '#2ff0ff';
        ctx.font = '600 14px "JetBrains Mono", monospace';
        ctx.fillText(`PREVIEW STREAM // ${(item.cat || 'AI REEL').toUpperCase()}`, 44, 60);

        ctx.fillStyle = '#f2eefc';
        ctx.font = `700 ${isVertical ? 26 : 38}px "Oswald", sans-serif`;
        ctx.fillText((item.title || 'DEMO REEL').toUpperCase().slice(0, 32), 44, h * 0.46);

        ctx.fillStyle = '#8a82a4';
        ctx.font = '13px "JetBrains Mono", monospace';
        ctx.fillText('TIP: Set youtubeId / vimeoId / mp4Url in js/data.js to play your own video.', 44, h * 0.46 + 34);

        // Live progress line
        const prog = (t * 0.15) % 1;
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fillRect(44, h - 48, w - 88, 3);
        ctx.fillStyle = '#b9ff2e';
        ctx.fillRect(44, h - 48, (w - 88) * prog, 3);

        modalRaf = requestAnimationFrame(renderDemo);
      };
      renderDemo();
    }

    modal.dataset.active = '1';
    modal.classList.add('open');
    if (typeof modal.showModal === 'function') {
      if (!modal.open) modal.showModal();
    } else {
      modal.setAttribute('open', '');
    }
    SFX.play('open');
    mClose?.focus({ preventScroll: true });
    requestAnimationFrame(() => { if (modal.open || modal.classList.contains('open')) mClose?.focus({ preventScroll: true }); });
  };

  if (mClose) mClose.dataset.sfx = 'close';
  mClose?.addEventListener('click', closeModal);
  modal?.addEventListener('close', cleanupModal);
  modal?.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  addEventListener('keydown', e => {
    if (!(modal?.open || modal?.classList.contains('open'))) return;
    if (e.key === 'Escape' && typeof modal.showModal !== 'function') closeModal();
  });

  document.getElementById('sr-open')?.addEventListener('click', () => {
    const reel = D.showreel;
    const project = D.projects.find(p => reel?.vimeoId && p.vimeoId === reel.vimeoId);
    openModal({ cat: 'showreel', ...project, ...reel });
  });

  /* Selected work grid */

  const thumbGradFor = (item, idx) => {
    const [c1, c2] = item.palette || (idx % 2 === 0 ? ['#ff2e97', '#2ff0ff'] : ['#b9ff2e', '#7b2cbf']);
    const angle = 120 + (idx * 37) % 180;
    return `radial-gradient(circle at ${25 + (idx * 19) % 55}% ${30 + (idx * 23) % 45}%, ${c1}44, transparent 58%), radial-gradient(circle at ${75 - (idx * 13) % 40}% 70%, ${c2}33, transparent 60%), linear-gradient(${angle}deg, #0b0814, #14091d)`;
  };

  // The project catalog already has verified covers. Let the browser choose
  // a size and defer offscreen cards, including the YouTube cover.
  const cardCover = (item) => {
    const src = item.thumbUrl || item.poster || (item.youtubeId
      ? 'https://i.ytimg.com/vi/'+encodeURIComponent(item.youtubeId)+'/hqdefault.jpg' : '');
    if (!src && !item.vimeoId) return '';
    const responsive = !item.thumbUrl && item.posterSrcset
      ? `srcset="${esc(item.posterSrcset)}" sizes="auto, (max-width: 900px) 90vw, 40vw"` : '';
    return `<img loading="lazy" decoding="async" alt="" ${responsive} ${src ? 'src="'+esc(src)+'"' : ''}>`;
  };

  // Repair an unavailable size with the original; refresh via oEmbed only
  // if that also fails or the project has no stored cover yet.
  const watchCover = (card, item) => {
    const img = card.querySelector('.wc-thumb img, .ai-art img');
    if (!img) return;
    const repair = async () => {
      if (!img.isConnected) return;
      if (img.hasAttribute('srcset') && img.currentSrc !== img.src) {
        img.removeAttribute('srcset');
        return;
      }
      img.removeEventListener('error', repair);
      img.removeAttribute('srcset');
      if (!item.vimeoId) { img.remove(); return; }
      const video = 'https://vimeo.com/'+item.vimeoId+(item.vimeoHash ? '/'+item.vimeoHash : '');
      try {
        const response = await fetch('https://vimeo.com/api/oembed.json?url='+encodeURIComponent(video)+'&width=1280');
        const fresh = response.ok && (await response.json()).thumbnail_url;
        if (fresh && fresh !== img.src) {
          img.addEventListener('error',()=>img.remove(),{once:true});
          img.src = fresh;
          return;
        }
      } catch {}
      img.remove();
    };
    img.addEventListener('error',repair);
    if (!img.hasAttribute('src')) repair();
  };

  const cardArtSvg = (idx) => {
    const shapes = [
      '<svg viewBox="0 0 200 200" stroke="#ff2e97" fill="none" stroke-width=".7"><circle cx="100" cy="100" r="68"/><circle cx="100" cy="100" r="36"/><line x1="25" y1="100" x2="175" y2="100"/><line x1="100" y1="25" x2="100" y2="175"/></svg>',
      '<svg viewBox="0 0 200 200" stroke="#b9ff2e" fill="none" stroke-width=".7"><rect x="24" y="24" width="152" height="152"/><rect x="58" y="58" width="84" height="84"/></svg>',
      '<svg viewBox="0 0 200 200" stroke="#2ff0ff" fill="none" stroke-width=".7"><polygon points="100,20 180,165 20,165"/><circle cx="100" cy="115" r="30"/></svg>',
    ];
    return shapes[idx % shapes.length];
  };

  const mqPhoneGrid = matchMedia('(max-width: 900px)');

  // Build the initially off-screen project cards in small, cancellable jobs.
  // Their fragment is committed atomically (same order and same contents).
  // Direct hash links and user-triggered filters remain synchronous.
  const buildCardBatches = (items, build, finish, isCurrent, batched) => {
    if (!batched) {
      items.forEach(build);
      if (isCurrent()) finish();
      return;
    }
    let next = 0;
    const run = () => {
      if (!isCurrent()) return;
      const started = performance.now();
      let count = 0;
      do {
        if (next >= items.length) break;
        build(items[next], next);
        next++;
        count++;
      } while (next < items.length && count < (IS_MOBILE ? 6 : 10) && performance.now() - started < 8);
      if (next < items.length) setTimeout(run, 0);
      else if (isCurrent()) finish();
    };
    setTimeout(run, 0);
  };

  const setupGrid = ({ getList, getCats, list, cats, filtersId, gridId, countId, allowFeat, isArch }) => {
    const fEl = document.getElementById(filtersId);
    const gEl = document.getElementById(gridId);
    const cEl = document.getElementById(countId);
    if (!fEl || !gEl) return;

    let activeCat = 'all';
    let renderGeneration = 0;

    const syncFeatLayout = () => {
      if (!allowFeat) return;
      const step = mqPhoneGrid.matches ? 3 : 4;
      gEl.querySelectorAll('.wc[data-hidx]').forEach(card => {
        const hidx = Number(card.dataset.hidx);
        card.classList.toggle('feat', hidx % step === 0);
      });
    };

    const renderCards = (cat, batched = false) => {
      activeCat = cat;
      const generation = ++renderGeneration;
      const isCurrent = () => generation === renderGeneration;
      const curList = getList ? getList() : (list || []);
      const curCats = getCats ? getCats() : (cats || {});
      const filtered = (cat === 'all' ? curList : curList.filter(p => p.cat === cat))
        .slice()
        .sort((a, b) => (cat === 'all' ? 0 : (a.catOrder ?? 999) - (b.catOrder ?? 999)));
      if (cEl) cEl.textContent = T('workCount', filtered.length, isArch);
      const fragment = document.createDocumentFragment();
      const covers = [];

      let horizIdx = 0;
      let vertWrap = null;
      const step = mqPhoneGrid.matches ? 3 : 4;

      buildCardBatches(filtered, (p, i) => {
        const isVert = !!(p.vertical || p.aspect === '9:16' || p.aspect === '4:5' || p.aspect === '3:4');
        const isFeat = !isVert && allowFeat && (horizIdx % step === 0);

        const path = projectPath(p);
        const card = document.createElement(path ? 'a' : 'button');
        if (path) card.href = path;
        else card.type = 'button';
        card.className = `wc${isFeat ? ' feat' : ''}${isVert ? ' vert' : ''}${isArch ? ' arch' : ''}`;
        if (!isVert && allowFeat) card.dataset.hidx = String(horizIdx);
        if (!isVert) horizIdx++;
        card.setAttribute('aria-label', T('playAria', p.title));

        const catLabel = String(curCats[p.cat] || p.cat).toUpperCase();
        card.innerHTML = `
          <div class="wc-thumb" style="background-image:${thumbGradFor(p,i)}">${cardCover(p)}</div>
          <div class="wc-art">${cardArtSvg(i)}</div>
          <div class="wc-ov"></div>
          <div class="wc-frame"></div>
          <div class="wc-tc">${esc(p.duration || '01:00')}</div>
          <div class="wc-play"><div class="wc-pb"><svg viewBox="0 0 24 24"><polygon points="6,4 20,12 6,20"/></svg></div></div>
          <div class="wc-info">
            <div class="wc-num">${isArch ? 'ARC' : 'PRJ'}.${pad(i + 1)} // ${esc(catLabel)}</div>
            <h3 class="wc-title${isAR(p.title) ? ' ar' : ''}">${esc(p.title)}</h3>
            <div class="wc-tags">
              <span class="wc-tag y">${esc(catLabel)}</span>
              ${isVert ? `<span class="wc-tag">${esc(p.aspect || '9:16')}</span>` : ''}
              ${p.year ? `<span class="wc-tag">${esc(p.year)}</span>` : ''}
            </div>
          </div>`;

        card.addEventListener('click', event => {
          if (path && (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)) return;
          event.preventDefault();
          openModal(p, isVert);
        });
        addH(card, true);

        if (isVert) {
          if (!vertWrap) {
            vertWrap = document.createElement('div');
            vertWrap.className = 'wg-vert';
            fragment.appendChild(vertWrap);
          }
          vertWrap.appendChild(card);
        } else {
          if (vertWrap) fragment.insertBefore(card, vertWrap);
          else fragment.appendChild(card);
        }
        covers.push([card, p]);
      }, () => {
        gEl.replaceChildren(fragment);
        // A viewport resize during the build can change the featured-card cadence.
        if ((mqPhoneGrid.matches ? 3 : 4) !== step) syncFeatLayout();
        covers.forEach(([card, item]) => watchCover(card, item));
      }, isCurrent, batched);
    };

    const renderFilters = () => {
      const curList = getList ? getList() : (list || []);
      const curCats = getCats ? getCats() : (cats || {});
      const usedCats = new Set(curList.map(p => p.cat));
      const ordered = Object.keys(curCats).filter(k => k === 'all' || !isArch || usedCats.has(k));
      const extras = [...usedCats].filter(k => !ordered.includes(k));
      const availableCats = [...ordered, ...extras];
      fEl.innerHTML = '';
      availableCats.forEach(c => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'wf-btn' + (c === activeCat ? ' on' : '');
        btn.textContent = curCats[c] || c.toUpperCase();
        btn.addEventListener('click', () => {
          fEl.querySelectorAll('.wf-btn').forEach(b => b.classList.remove('on'));
          btn.classList.add('on');
          renderCards(c);
        });
        addH(btn);
        fEl.appendChild(btn);
      });
    };

    if (allowFeat) {
      if (mqPhoneGrid.addEventListener) mqPhoneGrid.addEventListener('change', syncFeatLayout);
      else if (mqPhoneGrid.addListener) mqPhoneGrid.addListener(syncFeatLayout);
    }

    renderFilters();
    renderCards('all', !location.hash);
    onLangRefresh.push(() => {
      renderFilters();
      renderCards(activeCat);
    });
  };

  setupGrid({
    getList: () => D.projects || [],
    getCats: () => D.categories || {},
    filtersId: 'wf',
    gridId: 'wg',
    countId: 'work-count',
    allowFeat: true,
    isArch: false,
  });

  /* Short-form ads */
  (() => {
    const typeEl = document.getElementById('ai-type');
    const railEl = document.getElementById('ai-rail');
    const countEl = document.getElementById('ai-count');

    let renderGeneration = 0;
    const renderAiReels = (batched = false) => {
      if (!D.aiReels || !railEl) return;
      const generation = ++renderGeneration;
      const isCurrent = () => renderGeneration === generation;
      if (countEl) countEl.textContent = T('aiCount', D.aiReels.length);
      const fragment = document.createDocumentFragment();
      const covers = [];
      buildCardBatches(D.aiReels, (r, i) => {
        const path = projectPath(r);
        const card = document.createElement(path ? 'a' : 'button');
        if (path) card.href = path;
        else card.type = 'button';
        card.className = 'ai-card';
        const [c1, c2] = r.palette || ['#ff2e97', '#2ff0ff'];
        const hasMedia = !!(r.thumbUrl || r.poster || r.vimeoId || r.youtubeId);
        let artHtml = '';
        if (!hasMedia) {
          let lines = '';
          let nodes = '';
          for (let k = 0; k < 6; k++) {
            const x1 = 20 + ((i * 29 + k * 41) % 60);
            const y1 = 20 + ((i * 17 + k * 37) % 120);
            const x2 = 20 + ((i * 53 + k * 23) % 60);
            const y2 = 25 + ((i * 31 + k * 47) % 120);
            lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c2}" stroke-opacity="0.45" stroke-width="0.6"/>`;
            nodes += `<circle cx="${x1}" cy="${y1}" r="1.8" fill="${c1}"/>`;
          }
          artHtml = `<svg viewBox="0 0 100 177" preserveAspectRatio="none">${lines}${nodes}</svg>`;
        }
        const artStyle = hasMedia
          ? 'background-image:'+thumbGradFor(r,i)
          : `background:radial-gradient(circle at 50% 35%, ${c1}33, transparent 60%), linear-gradient(165deg,#0a0813,#0d051a)`;
        card.innerHTML = `
          <div class="ai-art" style="${artStyle}">${hasMedia ? cardCover(r) : artHtml}</div>
          <div class="ai-noise"></div>
          <div class="ai-scanline"></div>
          <div class="ai-fr"></div>
          <div class="ai-play"><svg viewBox="0 0 24 24"><polygon points="6,4 20,12 6,20"/></svg></div>
          <div class="ai-badge">${esc(r.badge || T('badge916'))}</div>
          <div class="ai-info">
            <div class="ai-n">AD.${pad(i + 1)}</div>
            <div class="ai-t${isAR(r.title) ? ' ar' : ''}">${esc(r.title)}</div>
            <div class="ai-seed">${esc(r.seed)}</div>
          </div>`;
        card.setAttribute('aria-label', T('playAria', r.title));
        card.addEventListener('click', event => {
          if (path && (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)) return;
          event.preventDefault();
          openModal({ ...r, cat: r.cat || 'SHORT-FORM ADS' }, true);
        });
        addH(card, true);
        fragment.appendChild(card);
        if (hasMedia) covers.push([card, r]);
      }, () => {
        railEl.replaceChildren(fragment);
        covers.forEach(([card, item]) => watchCover(card, item));
      }, isCurrent, batched);
    };
    renderAiReels(!location.hash);
    onLangRefresh.push(() => renderAiReels());

    if (typeEl && D.aiPrompts?.length) {
      let pi = 0, ci = 0, del = false;
      const step = () => {
        if (document.hidden || typeEl.closest('#ai')?.classList.contains('perf-offscreen')) {
          setTimeout(step, 400);
          return;
        }
        const prompts = D.aiPrompts || [];
        if (!prompts.length) return;
        const str = prompts[pi % prompts.length];
        if (isMotionOff()) {
          typeEl.textContent = str;
          setTimeout(step, 800);
          return;
        }
        if (!del) {
          ci++;
          typeEl.textContent = str.slice(0, ci);
          if (ci >= str.length) { del = true; setTimeout(step, 2000); return; }
          setTimeout(step, 34);
        } else {
          ci = Math.min(ci - 1, str.length);
          typeEl.textContent = str.slice(0, Math.max(0, ci));
          if (ci <= 0) { del = false; pi = (pi + 1) % prompts.length; setTimeout(step, 350); return; }
          setTimeout(step, 16);
        }
      };
      onLangRefresh.push(() => {
        ci = 0; del = false;
      });
      step();
    }
  })();

  /* Creative pipeline timeline */
  (() => {
    const wrap = document.getElementById('tl-wrap');
    const ph = document.getElementById('tl-ph');
    const phTc = document.getElementById('tl-ph-tc');
    const ppf = document.getElementById('ppf');
    const pctEl = document.getElementById('pipe-pct');
    const stgLabel = document.getElementById('active-stage');
    const wv = document.getElementById('tlwv');
    const dots = [...document.querySelectorAll('#pipe-dots .pd')];
    const stgs = [...document.querySelectorAll('#pipeline .stg')];
    const kfs = [...document.querySelectorAll('#pipeline .kf')];
    if (!wrap || !ph) return;

    if (wv) {
      for (let i = 0; i < 88; i++) {
        const b = document.createElement('div');
        b.className = 'tl-wvb';
        b.style.height = (22 + Math.floor(Math.sin(i * 0.45) * 35 + Math.random() * 40)) + '%';
        b.style.animationDelay = (i * 0.04 % 1.4).toFixed(2) + 's';
        wv.appendChild(b);
      }
    }

    let progress = 0;
    let paused = false;

    const renderPipe = (p) => {
      const stages = T('pipeStages');
      const labelW = IS_MOBILE ? 64 : 120;
      const trackW = Math.max(100, wrap.clientWidth - labelW);
      ph.style.left = (labelW + trackW * p) + 'px';
      const totalSec = Math.floor(p * 180);
      if (phTc) phTc.textContent = `00:${pad(Math.floor(totalSec / 60))}:${pad(totalSec % 60)}`;
      if (ppf) ppf.style.width = (p * 100).toFixed(1) + '%';
      if (pctEl) pctEl.textContent = Math.round(p * 100) + '%';

      ['tf-v', 'tf-m', 'tf-x', 'tf-c'].forEach(id => {
        const f = document.getElementById(id);
        if (f) f.style.width = (p * 100).toFixed(1) + '%';
      });

      const idx = Math.min(stages.length - 1, Math.floor(p * stages.length));
      if (stgLabel) stgLabel.textContent = stages[idx];
      dots.forEach((d, i) => {
        d.classList.toggle('done', i < idx);
        d.classList.toggle('act', i === idx);
      });
      stgs.forEach(s => {
        const leftPct = parseFloat(s.style.left) / 100;
        s.classList.toggle('visible', p >= leftPct - 0.03);
      });
      kfs.forEach(k => {
        const leftPct = parseFloat(k.style.left) / 100;
        k.classList.toggle('visible', p >= leftPct);
      });
    };

    onLangRefresh.push(() => renderPipe(progress));

    dots.forEach((d, i) => {
      d.addEventListener('click', () => {
        const stages = T('pipeStages');
        progress = (i + 0.5) / stages.length;
        paused = true;
        renderPipe(progress);
        setTimeout(() => { paused = false; }, 3500);
      });
      addH(d);
    });

    let pipeVisible = false;
    const pipeSec = document.getElementById('pipeline');
    if (pipeSec) {
      new IntersectionObserver(([e]) => { pipeVisible = e.isIntersecting; }).observe(pipeSec);
    }
    setInterval(() => {
      if (pipeVisible && !paused && !isMotionOff() && !document.hidden) {
        progress = (progress + 0.0045) % 1;
        renderPipe(progress);
      }
    }, 50);
  })();

  /* Clients dual marquee */
  (() => {
    const ct1 = document.getElementById('ct');
    const ct2 = document.getElementById('ct2');
    if (!D.clients || !ct1 || !ct2) return;

    const makeRow = (arr) => [...arr, ...arr].map(c => {
      const mark = c.logo
        ? `<span class="cc-m cc-has-logo"><img class="cc-logo" src="${esc(resPath(c.logo))}" alt="${esc(c.name)} logo" loading="lazy" decoding="async" fetchpriority="low" /></span>`
        : `<span class="cc-m cc-empty" aria-hidden="true"></span>`;
      return `<div class="cc">${mark}<span class="cc-n">${esc(c.name)}</span></div>`;
    }).join('');

    ct1.innerHTML = makeRow(D.clients);
    ct2.innerHTML = makeRow([...D.clients].reverse());
    ct1.querySelectorAll('.cc').forEach(el => addH(el, false, true));
    ct2.querySelectorAll('.cc').forEach(el => addH(el, false, true));
  })();

  /* Contact cards and quick brief builder */
  (() => {
    const reachList = document.getElementById('c-reach-list');
    const socialList = document.getElementById('c-social-list');
    const c = D.contact || {};

    const renderChannelCard = ({ cls, href, target, icon, title, detail }) => {
      const inner = `
        <span class="cs2-ic">${icon}</span>
        <span class="cs2-t">${esc(title)}</span>
        <span class="cs2-h">${esc(detail)}</span>`;
      if (href) {
        const attrs = target ? ' target="_blank" rel="noopener"' : '';
        return `<a class="cs2 ${cls}" href="${esc(href)}"${attrs}>${inner}</a>`;
      }
      return `<div class="cs2 ${cls} cs2-disabled" aria-disabled="true">${inner}</div>`;
    };

    const renderContactLists = () => {
      const c = D.contact || {};
      if (reachList) {
        const hasWa = Boolean(c.whatsappNumber);
        const hasEmail = Boolean(c.email);
        const autoMsg = c.whatsappAutoMessage || `Hi ${D.fullName || 'Zakaria'}! I'd like to discuss a video project with you.`;
        reachList.innerHTML = [
          renderChannelCard({
            cls: 'reach wa',
            href: hasWa ? `https://wa.me/${encodeURIComponent(c.whatsappNumber)}?text=${encodeURIComponent(autoMsg)}` : '',
            target: true,
            icon: '<svg viewBox="0 0 24 24"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.32 4.96L2 22l5.25-1.38a9.87 9.87 0 004.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0012.04 2zm4.52 12.1c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.98-.14.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.44.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.4-.42-.56-.42h-.48c-.16 0-.43.06-.65.31-.23.25-.86.84-.86 2.05s.88 2.38 1 2.55c.12.16 1.73 2.65 4.2 3.72.59.25 1.05.4 1.4.52.59.19 1.13.16 1.55.1.47-.07 1.47-.6 1.68-1.18.2-.58.2-1.07.14-1.18-.06-.1-.22-.16-.46-.28z"/></svg>',
            title: T('reachWhatsapp'),
            detail: hasWa ? (c.phoneDisplay || `+${c.whatsappNumber}`) : (c.phoneDisplay || T('reachViaBrief'))
          }),
          renderChannelCard({
            cls: 'reach',
            href: hasWa ? `tel:+${c.whatsappNumber}` : '',
            target: false,
            icon: '<svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.13 1.18 2 2 0 012.11 0h3a2 2 0 012 1.72c.13 1 .37 1.98.71 2.92a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.16-1.16a2 2 0 012.11-.45c.94.34 1.92.58 2.92.71a2 2 0 011.72 2z"/></svg>',
            title: T('reachCall'),
            detail: hasWa ? (c.phoneDisplay || `+${c.whatsappNumber}`) : T('reachViaBrief')
          }),
          renderChannelCard({
            cls: 'reach',
            href: hasEmail ? `mailto:${c.email}` : '',
            target: false,
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2.5" y="4.5" width="19" height="15"/><polyline points="2.5,6 12,13.5 21.5,6"/></svg>',
            title: T('reachEmail'),
            detail: hasEmail ? c.email : (c.emailPlaceholder || '')
          })
        ].join('');
      }

      if (socialList) {
        socialList.innerHTML = [
          renderChannelCard({
            cls: '',
            href: c.instagramUrl || '',
            target: true,
            icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="2.5" width="19" height="19" rx="5"/><circle cx="12" cy="12" r="4.4"/><circle cx="17.6" cy="6.4" r="1.3" fill="currentColor" stroke="none"/></svg>',
            title: T('reachInstagram'),
            detail: c.instagramUrl ? c.instagramHandle : `${c.instagramHandle || '@with_zakaria11'}`
          })
        ].join('');
      }

      document.querySelectorAll('a.cs2').forEach(el => addH(el));
    };

    renderContactLists();
    onLangRefresh.push(renderContactLists);

    [reachList, socialList].forEach(listEl => {
      listEl?.addEventListener('click', e => {
        const a = e.target?.closest?.('a.cs2');
        if (!a) return;
        const href = a.getAttribute('href') || '';
        if (href.includes('wa.me/')) trackEvent('whatsapp_click', { source: 'contact_card' });
        else if (href.startsWith('tel:')) trackEvent('contact_click', { method: 'phone' });
        else if (href.startsWith('mailto:')) trackEvent('contact_click', { method: 'email' });
        else if (href.includes('instagram.com')) trackEvent('contact_click', { method: 'instagram' });
      });
    });

    const form = document.getElementById('brief-form');
    const statusEl = document.getElementById('bf-status');
    if (form) {
      const nameEl = document.getElementById('bf-name');
      const msgEl = document.getElementById('bf-msg');
      [nameEl, msgEl].forEach(el => {
        el?.addEventListener('input', () => {
          if (el.value.trim()) el.removeAttribute('aria-invalid');
        });
      });
      form.addEventListener('submit', async e => {
        e.preventDefault();
        const c = D.contact || {};
        const typeEl = document.getElementById('bf-type');
        const name = nameEl?.value.trim() || '';
        const type = typeEl?.options?.[typeEl.selectedIndex]?.textContent || typeEl?.value || '';
        const msg = msgEl?.value.trim() || '';
        nameEl?.setAttribute('aria-invalid', String(!name));
        msgEl?.setAttribute('aria-invalid', String(!msg));
        if (!name || !msg) {
          if (statusEl) {
            statusEl.textContent = !name ? T('bfErrName') : T('bfErrMsg');
            statusEl.className = 'cf-status err';
            statusEl.hidden = false;
          }
          (!name ? nameEl : msgEl)?.focus();
          return;
        }
        nameEl?.removeAttribute('aria-invalid');
        msgEl?.removeAttribute('aria-invalid');
        const text = T('bfWaPrompt', D.fullName, name, type, msg);
        if (c.whatsappNumber) {
          trackEvent('whatsapp_click', { source: 'project_brief', project_type: type });
          const url = `https://wa.me/${encodeURIComponent(c.whatsappNumber)}?text=${encodeURIComponent(text)}`;
          window.open(url, '_blank', 'noopener');
          if (statusEl) {
            statusEl.textContent = T('bfWaOpened', name, type);
            statusEl.className = 'cf-status';
            statusEl.hidden = false;
          }
        } else {
          let copied = false;
          try {
            if (navigator.clipboard?.writeText) {
              await navigator.clipboard.writeText(text);
              copied = true;
            }
          } catch {}
          if (statusEl) {
            statusEl.textContent = T('bfWaCopied', name, type);
            statusEl.className = 'cf-status';
            statusEl.hidden = false;
          }
        }
      });
    }
  })();

  /* Footer stepped signal bars */
  (() => {
    const wrap = document.getElementById('ft-bars');
    if (!wrap) return;
    const colors = ['#ff2e97', '#b9ff2e', '#2ff0ff', '#f2eefc'];
    const count = Math.min(180, Math.max(40, Math.floor(innerWidth / 10)));
    for (let i = 0; i < count; i++) {
      const bar = document.createElement('i');
      const hot = i % 9 === 0;
      if (hot) bar.className = 'hot';
      bar.style.background = colors[i % colors.length];
      bar.style.color = colors[i % colors.length];
      bar.style.animationDuration = (1.6 + Math.random() * 2.4).toFixed(2) + 's';
      bar.style.animationDelay = (-Math.random() * 3).toFixed(2) + 's';
      wrap.appendChild(bar);
    }
  })();

  /* Scroll progress, playhead, and Now Playing observer */
  (() => {
    const prog = document.getElementById('prog');
    const phd = document.getElementById('phd');
    const npLabel = document.getElementById('np-label');
    const navLinks = [...document.querySelectorAll('.n-links a')];
    const dockLinks = [...document.querySelectorAll('#dock a')];
    const sections = [...document.querySelectorAll('main > section[id]')];

    const getScrollY = () =>
      window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;

    let lastY = getScrollY();
    let lastT = performance.now();
    let atEdge = lastY <= 1;
    let activeSecId = '';
    let isSliding = false;
    let cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);

    const refreshMaxScroll = () => {
      cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      return cachedMaxScroll;
    };

    const updateScrollUi = () => {
      const y = getScrollY();
      const max = cachedMaxScroll;
      const ratio = Math.min(1, Math.max(0, y / max));
      if (prog) prog.style.transform = `scaleX(${ratio})`;
      if (phd) phd.style.transform = `translateX(${ratio * innerWidth}px)`;
      return max;
    };

    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(() => {
        refreshMaxScroll();
        updateScrollUi();
      }).observe(document.body);
    }

    const onScroll = () => {
      const max = updateScrollUi();
      const y = getScrollY();
      const now = performance.now();
      const dy = y - lastY;
      const dt = Math.max(8, now - lastT);
      lastY = y;
      lastT = now;

      if (Math.abs(dy) >= 0.5) {
        const v = Math.min(1, (Math.abs(dy) / dt) / 2.2);
        SFX.scroll(v, dy > 0 ? 1 : -1);
      }
      const nearTop = y <= 1;
      const nearBot = y >= max - 1;
      if ((dy < -1 && nearTop) || (dy > 1 && nearBot)) {
        if (!atEdge) {
          SFX.play('edge');
          atEdge = true;
        }
      } else if (y > 4 && y < max - 4) {
        atEdge = false;
      }
    };

    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', () => {
      refreshMaxScroll();
      updateScrollUi();
    }, { passive: true });
    refreshMaxScroll();
    updateScrollUi();

    const setActiveNav = (id, playSfx = true) => {
      const target = document.getElementById(id);
      const np = target?.getAttribute('data-np');
      if (np && npLabel) npLabel.textContent = np;
      navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
      dockLinks.forEach(a => a.classList.toggle('on', a.dataset.sec === id));
      if (playSfx && activeSecId && activeSecId !== id) SFX.play('nav');
      activeSecId = id;
    };
    onLangRefresh.push(() => {
      if (activeSecId) setActiveNav(activeSecId, false);
    });

    const io = new IntersectionObserver(entries => {
      if (isSliding) return;
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        setActiveNav(e.target.id, true);
      });
    }, { threshold: 0.25 });
    sections.forEach(s => io.observe(s));

    const header = document.querySelector('nav[aria-label="Main"]');
    let scrollFrame = 0;

    const finishSlide = (destId) => {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = 0;
      if (!isSliding) return;
      isSliding = false;
      document.body.classList.remove('is-sliding');
      if (destId) setActiveNav(destId, true);
      syncHeroEmbed();
    };

    const stopSlide = () => {
      if (!scrollFrame && !isSliding) return;
      finishSlide(null);
    };
    addEventListener('wheel', stopSlide, { passive: true });
    addEventListener('touchstart', stopSlide, { passive: true });
    addEventListener('keydown', stopSlide);

    const slideToSection = target => {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = 0;
      const start = getScrollY();
      const headerHeight = header?.getBoundingClientRect().height || 0;
      const max = refreshMaxScroll();
      const end = Math.max(0, Math.min(max, start + target.getBoundingClientRect().top - headerHeight));
      const distance = end - start;
      if (Math.abs(distance) < 2) {
        if (target.id) setActiveNav(target.id, false);
        return;
      }

      isSliding = true;
      document.body.classList.add('is-sliding');
      const duration = Math.min(1800, Math.max(520, 460 + Math.abs(distance) * 0.085));
      const started = performance.now();
      const step = now => {
        const p = Math.min(1, Math.max(0, (now - started) / duration));
        const eased = p < 0.5 ? 8 * p * p * p * p : 1 - Math.pow(-2 * p + 2, 4) / 2;
        window.scrollTo({ top: Math.round(start + distance * eased), left: 0, behavior: 'instant' });
        if (p < 1) {
          scrollFrame = requestAnimationFrame(step);
        } else {
          scrollFrame = 0;
          finishSlide(target.id);
        }
      };
      scrollFrame = requestAnimationFrame(step);
    };

    document.querySelectorAll('a[href^="#"]').forEach(a => {
      addH(a);
      a.addEventListener('click', e => {
        const href = a.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        slideToSection(target);
      });
    });

    // Apply hover + touch-tap SFX across interactive tabs, links, cards & controls
    document.querySelectorAll('a[href], button:not(#sfx-toggle), .sc-card, .cc, #sr-open, #m-close').forEach(el => addH(el));

    if (location.hash && location.hash.length > 1) {
      const hTarget = document.querySelector(location.hash);
      if (hTarget) {
        const alignToHash = () => {
          const hh = header?.getBoundingClientRect().height || 0;
          window.scrollTo({ top: Math.max(0, getScrollY() + hTarget.getBoundingClientRect().top - hh), left: 0, behavior: 'instant' });
          if (hTarget.id) setActiveNav(hTarget.id, false);
        };
        requestAnimationFrame(alignToHash);
        setTimeout(alignToHash, 180);
      }
    }
  })();
})();
