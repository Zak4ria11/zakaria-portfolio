const I18N = window.PORTFOLIO_I18N;
const T = (key, ...args) => (I18N ? I18N.t(key, ...args) : null);
const NOTIFY_EVENTS = new Set(['visit', 'open_project', 'whatsapp_click', 'contact_click']);
const sendNotify = (event, params) => {
  try {
    if (location.protocol !== 'https:' || /^(localhost|127\.0\.0\.1)$/i.test(location.hostname)) return;
    if (!NOTIFY_EVENTS.has(event)) return;
    const body = JSON.stringify({
      event,
      path: location.pathname || '/',
      lang: document.documentElement.lang || 'en',
      ref: document.referrer || '',
      params: params || {},
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/notify', new Blob([body], { type: 'application/json' }));
    } else {
      fetch('/api/notify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
    }
  } catch {}
};
const trackEvent = (name, params) => {
  try { if (typeof window.gtag === 'function') window.gtag('event', name, params || {}); } catch {}
  sendNotify(name, params);
};
try {
  if (!sessionStorage.getItem('zc_notified_visit')) {
    sessionStorage.setItem('zc_notified_visit', '1');
    setTimeout(() => sendNotify('visit'), 1500);
  }
} catch {}
const clock = document.querySelector('time');
const format = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', timeStyle: 'medium', hour12: false });
function updateClock() {
  if (clock) clock.textContent = format.format(new Date()) + ' ' + (T('zoneLabel') || 'WIB');
}
updateClock();
setInterval(updateClock, 1000);
addEventListener('portfolio:langchange', updateClock);

/* Shared pointer, tap, and scroll SFX for service pages */
(() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  let ctx = null, master = null, bed = null, bedGain = null, bedFilt = null;
  let silentUnlocked = false, probing = false, noiseBuf = null;
  const SCALE = [440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
  const last = new Map();

  const initGraph = (c) => {
    ctx = c;
    master = ctx.createGain();
    master.gain.value = 0.35;
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -12; limit.ratio.value = 12;
    master.connect(limit).connect(ctx.destination);
    const n = Math.floor(ctx.sampleRate * 0.12);
    noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    return true;
  };

  const build = () => {
    if (ctx) return true;
    try { return initGraph(new AC()); } catch { return false; }
  };

  const bedUp = () => {
    if (bed || !ctx || !master) return !!bed;
    const sr = ctx.sampleRate, n = Math.floor(sr * 2), x = Math.floor(sr * 0.05);
    const buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
    for (let i = 0, v = 0; i < n; i++) { v = v * 0.86 + (Math.random() * 2 - 1) * 0.14; d[i] = v * 3.2; }
    for (let i = 0; i < x; i++) { const a = i / x; d[i] = d[i] * a + d[n - x + i] * (1 - a); }
    bed = ctx.createBufferSource(); bed.buffer = buf; bed.loop = true; bed.loopStart = 0; bed.loopEnd = (n - x) / sr;
    bedFilt = ctx.createBiquadFilter(); bedFilt.type = 'bandpass'; bedFilt.frequency.value = 950; bedFilt.Q.value = 0.7;
    bedGain = ctx.createGain(); bedGain.gain.value = 0;
    bed.connect(bedFilt).connect(bedGain).connect(master);
    bed.start();
    return true;
  };

  const onRun = () => {
    if (!ctx || ctx.state !== 'running') return;
    silentUnlocked = true;
    bedUp();
  };

  const wake = (gesture) => {
    if (!ctx) return;
    if (ctx.state === 'running') { onRun(); return; }
    if (gesture && !silentUnlocked) {
      try {
        const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource();
        s.buffer = b; s.connect(ctx.destination); s.start(0);
      } catch {}
    }
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().then(onRun).catch(() => {});
  };

  ['touchend', 'pointerup', 'pointerdown', 'mousedown', 'click', 'keydown'].forEach(ev => {
    addEventListener(ev, (e) => {
      if (e && e.type === 'pointerdown' && e.pointerType === 'touch') return;
      if (e && e.type === 'touchend' && navigator.userActivation && !navigator.userActivation.isActive) return;
      if (build()) wake(true);
    }, { capture: true, passive: true });
  });

  if (!ctx && !probing && navigator.userActivation && navigator.userActivation.hasBeenActive) {
    probing = true;
    try {
      const p = new AC();
      const done = () => {
        probing = false;
        if (ctx) { p.close().catch(() => {}); return; }
        if (p.state === 'running') { initGraph(p); onRun(); }
        else p.close().catch(() => {});
      };
      if (p.state === 'running') done();
      else { p.resume().catch(() => {}); setTimeout(done, 120); }
    } catch { probing = false; }
  }

  const tone = (freq, { to, dur = 0.06, gain = 0.048, type = 'sine', cut } = {}) => {
    if (!ctx || !master || ctx.state !== 'running') return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (cut && noiseBuf) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), ng = ctx.createGain();
      s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = cut; f.Q.value = 1.6;
      ng.gain.setValueAtTime(0.032, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.02);
      s.connect(f).connect(ng).connect(master); s.start(t); s.stop(t + 0.03);
    }
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
  };

  const play = (kind, arg = 0.5) => {
    const isHover = kind.startsWith('hover');
    if (!ctx) {
      if (isHover && !(navigator.userActivation && navigator.userActivation.hasBeenActive)) return;
      if (!build()) return;
    }
    const trigger = () => {
      const fam = kind.split('.')[0], now = performance.now();
      if (now - (last.get(fam) || 0) < 42) return;
      last.set(fam, now);
      if (kind === 'hover.menu') tone(2637, { to: 1975.53, dur: 0.055, gain: 0.052, type: 'triangle', cut: 6000 });
      else if (kind === 'hover.card') tone(SCALE[Math.min(7, Math.round(arg * 7))] * 2, { dur: 0.055, gain: 0.052, cut: 4800 });
      else if (kind === 'hover.cta') tone(1760, { to: 2637, dur: 0.06, gain: 0.05, type: 'triangle' });
      else if (kind === 'hover.link') tone(1318.51, { dur: 0.05, gain: 0.046 });
      else if (kind === 'tap.menu') tone(880, { to: 659.25, dur: 0.06, gain: 0.048, type: 'triangle', cut: 4000 });
      else if (kind === 'tap.card') tone(329.63, { to: 659.25, dur: 0.14, gain: 0.055, type: 'triangle', cut: 1800 });
      else if (kind === 'tap.cta') tone(587.33, { to: 880, dur: 0.1, gain: 0.052, type: 'triangle', cut: 3400 });
      else tone(1046.5, { dur: 0.07, gain: 0.044, type: 'triangle', cut: 3000 });
    };
    if (ctx.state !== 'running') {
      if (isHover) { wake(false); return; }
      wake(true);
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
        try { ctx.resume().then(() => { onRun(); trigger(); }).catch(() => {}); } catch {}
      }
      return;
    }
    trigger();
  };

  const bindSfx = (el) => {
    if (!el || el.__sfx) return;
    el.__sfx = 1;
    const kind = el.closest('header nav') || el.classList.contains('logo') ? 'menu'
      : el.classList.contains('still') ? 'card'
      : el.classList.contains('button') || el.classList.contains('outline') ? 'cta' : 'link';
    const cue = () => {
      const r = el.getBoundingClientRect();
      const v = Math.min(1, Math.max(0, (r.top / Math.max(1, innerHeight)) * 0.7 + (r.left / Math.max(1, innerWidth)) * 0.3));
      play('hover.' + kind, v);
    };
    el.addEventListener('mouseenter', cue);
    el.addEventListener('click', () => play('tap.' + kind));
  };

  document.querySelectorAll('a[href], button').forEach(bindSfx);

  /* Contextual back button to #services or previous visited service page */
  (() => {
    const mainEl = document.querySelector('main');
    const crumb = mainEl?.querySelector('.crumb');
    if (!mainEl) return;

    let sameOriginRef = false;
    let refPath = '';
    try {
      if (document.referrer) {
        const u = new URL(document.referrer);
        sameOriginRef = u.origin === location.origin && u.href !== location.href;
        refPath = u.pathname || '';
      }
    } catch {}

    const fromPrevService = sameOriginRef && /\/services\/[^/]+/i.test(refPath);
    const bar = document.createElement('div');
    bar.className = 'svc-top';
    const backLink = document.createElement('a');
    backLink.id = 'svc-back';
    backLink.className = 'svc-back';
    backLink.href = sameOriginRef ? document.referrer : '../../index.html#services';

    const syncBackLabel = () => {
      const label = fromPrevService
        ? (T('backPrev') || 'BACK TO PREVIOUS SERVICE')
        : (T('backServices') || 'BACK TO SERVICES');
      backLink.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg><span>${label}</span>`;
    };
    syncBackLabel();
    addEventListener('portfolio:langchange', syncBackLabel);

    backLink.addEventListener('click', (e) => {
      if (sameOriginRef && history.length > 1) {
        e.preventDefault();
        history.back();
      }
    });

    bar.appendChild(backLink);
    if (crumb) {
      crumb.parentNode.insertBefore(bar, crumb);
      bar.appendChild(crumb);
    } else {
      mainEl.prepend(bar);
    }
    bindSfx(backLink);
  })();

  /* Service selected work hydration and modal */
  const SERVICE_WORK_MAP = {
    'video-editing':      ['1255240132', '1255818066', '1255817507'],
    'motion-graphics':    ['1255797558', '1255797612', '1255896590'],
    'visual-effects':     ['1255785157', '1255818066', '1255817507'],
    'color-grading':      ['1255240132', '1255817789', '1255785157'],
    'sound-design':       ['1255827378', '1255829599', '1255818066'],
    'creative-direction': ['1255240132', '1255849464', '1255796516'],
    'event-coverage':     ['1255771743', '1255766263', '1255796516'],
    'ai-workflows':       ['1255849464', '1255785157', '0OCZsTs9DvQ'],
  };

  const gallery = document.querySelector('.gallery');
  const D = window.PORTFOLIO_DATA;
  if (gallery && D && Array.isArray(D.projects)) {
    const slug = gallery.dataset.service
      || (location.pathname.match(/\/services\/([^/]+)\//i) || [])[1]
      || '';
    const ids = SERVICE_WORK_MAP[slug] || [];
    const getItems = () => ids
      .map(id => (D.projects || []).find(p => p.vimeoId === id || p.youtubeId === id))
      .filter(Boolean);

    if (getItems().length) {
      const isAR = s => /[\u0600-\u06FF]/.test(String(s || ''));
      const esc = s => String(s ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

      const modal = document.createElement('dialog');
      modal.id = 'svc-modal';
      modal.setAttribute('aria-labelledby', 'sm-title');
      modal.setAttribute('closedby', 'any');
      modal.innerHTML = `
        <div class="sm-inner">
          <div class="sm-hd">
            <span class="sm-cat" id="sm-cat"></span>
            <button type="button" class="sm-close" id="sm-close" aria-label="${esc(T('modalCloseAria') || 'Close video')}">&#10005;</button>
          </div>
          <div class="sm-frame" id="sm-frame"></div>
          <div class="sm-meta">
            <h3 class="sm-title" id="sm-title"></h3>
            <p class="sm-desc" id="sm-desc"></p>
            <div class="sm-row" id="sm-role"><b id="sm-role-lbl">${esc(T('modalRoleLbl') || 'ROLE:')}</b><span id="sm-role-val"></span></div>
            <div class="sm-row" id="sm-tools"><b id="sm-tools-lbl">${esc(T('modalToolsLbl') || 'TOOLS:')}</b></div>
          </div>
        </div>`;
      document.body.appendChild(modal);

      const closeBtn = document.getElementById('sm-close');
      const smFrame = document.getElementById('sm-frame');
      let lastFocused = null;
      const cleanupClosed = () => {
        modal.classList.remove('on');
        if (smFrame) smFrame.innerHTML = '';
        document.body.style.overflow = '';
        if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
        lastFocused = null;
      };
      const closeModal = () => {
        if (typeof modal.close === 'function' && modal.open) modal.close();
        else {
          modal.removeAttribute('open');
          cleanupClosed();
        }
      };
      const openModal = (item) => {
        lastFocused = document.activeElement;
        const cat = D.categories?.[item.cat] || item.cat || 'PROJECT';
        document.getElementById('sm-cat').textContent = [cat, item.year].filter(Boolean).join(' / ');
        const titleEl = document.getElementById('sm-title');
        titleEl.textContent = item.title || '';
        titleEl.classList.toggle('ar', isAR(item.title));
        document.getElementById('sm-desc').textContent = item.description || '';
        document.getElementById('sm-role-val').textContent = item.role || '';
        const toolsRow = document.getElementById('sm-tools');
        toolsRow.querySelectorAll('.sm-chip').forEach(c => c.remove());
        (item.software || []).forEach(name => {
          const chip = document.createElement('span');
          chip.className = 'sm-chip';
          chip.textContent = name;
          toolsRow.appendChild(chip);
        });
        if (smFrame) {
          const f = document.createElement('iframe');
          if (item.vimeoId) {
            const hParam = item.vimeoHash ? `h=${encodeURIComponent(item.vimeoHash)}&` : '';
            f.src = `https://player.vimeo.com/video/${encodeURIComponent(item.vimeoId)}?${hParam}autoplay=1&title=0&byline=0`;
            f.allow = 'autoplay; fullscreen; picture-in-picture';
          } else if (item.youtubeId) {
            f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(item.youtubeId)}?autoplay=1&rel=0&modestbranding=1`;
            f.allow = 'autoplay; fullscreen; encrypted-media';
          }
          f.allowFullscreen = true;
          f.title = item.title || 'Project video';
          smFrame.innerHTML = '';
          smFrame.appendChild(f);
        }
        modal.classList.add('on');
        document.body.style.overflow = 'hidden';
        if (typeof modal.showModal === 'function') {
          if (!modal.open) modal.showModal();
        } else {
          modal.setAttribute('open', '');
        }
        closeBtn?.focus({ preventScroll: true });
        requestAnimationFrame(() => closeBtn?.focus({ preventScroll: true }));
      };

      closeBtn?.addEventListener('click', closeModal);
      bindSfx(closeBtn);
      modal.addEventListener('close', cleanupClosed);
      modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
      addEventListener('keydown', e => {
        if (!modal.open && !modal.classList.contains('on')) return;
        if (e.key === 'Escape' && typeof modal.showModal !== 'function') closeModal();
      });

      const renderGallery = () => {
        const items = getItems();
        gallery.innerHTML = '';
        items.forEach(item => {
          const cat = D.categories?.[item.cat] || item.cat || (T('defaultProject') || 'PROJECT');
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'still';
          btn.setAttribute('aria-label', T('playAria', item.title) || `Play ${item.title}`);
          const fallbackSrc = item.youtubeId
            ? `https://i.ytimg.com/vi/${encodeURIComponent(item.youtubeId)}/hqdefault.jpg`
            : `https://vumbnail.com/${encodeURIComponent(item.vimeoId)}.jpg`;
          btn.innerHTML = `
            <img src="${esc(fallbackSrc)}" alt="${esc(item.title)}" width="1280" height="720" loading="lazy" />
            <div class="still-play" aria-hidden="true"><i><svg viewBox="0 0 24 24"><polygon points="6,4 20,12 6,20"/></svg></i></div>
            <span class="${isAR(item.title) ? 'ar' : ''}"><small>${esc(cat)} · ${esc(item.duration || '01:00')}</small>${esc(item.title)}</span>`;
          btn.addEventListener('click', () => {
            trackEvent('open_project', {
              project_title: item.title || '',
              category: item.cat || '',
              source: 'service_page',
            });
            openModal(item);
          });
          bindSfx(btn);
          gallery.appendChild(btn);

          if (item.vimeoId) {
            const img = btn.querySelector('img');
            const vUrl = item.vimeoHash
              ? `https://vimeo.com/${item.vimeoId}/${item.vimeoHash}`
              : `https://vimeo.com/${item.vimeoId}`;
            fetch(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(vUrl)}&width=1280`, { cache: 'no-store' })
              .then(r => (r.ok ? r.json() : null))
              .then(d => { if (d && d.thumbnail_url && img.isConnected) img.src = d.thumbnail_url; })
              .catch(() => {});
          }
        });
      };

      renderGallery();
      addEventListener('portfolio:langchange', () => {
        const rLbl = document.getElementById('sm-role-lbl');
        const tLbl = document.getElementById('sm-tools-lbl');
        if (rLbl) rLbl.textContent = T('modalRoleLbl') || 'ROLE:';
        if (tLbl) tLbl.textContent = T('modalToolsLbl') || 'TOOLS:';
        if (closeBtn) closeBtn.setAttribute('aria-label', T('modalCloseAria') || 'Close video');
        renderGallery();
      });
    }
  }

  let ly = scrollY, lt = performance.now();
  addEventListener('scroll', () => {
    const y = scrollY, now = performance.now(), dy = y - ly, dt = Math.max(8, now - lt);
    ly = y; lt = now;
    if (Math.abs(dy) >= 0.5 && ctx && ctx.state === 'running' && bedUp()) {
      const t = ctx.currentTime, v = Math.min(1, (Math.abs(dy) / dt) / 2.2);
      bedGain.gain.cancelScheduledValues(t);
      bedGain.gain.setTargetAtTime(Math.min(0.036, 0.006 + v * 0.03), t, 0.045);
      bedGain.gain.setTargetAtTime(0, t + 0.13, 0.09);
      bedFilt.frequency.setTargetAtTime(dy < 0 ? 1450 : 720, t, 0.11);
    }
  }, { passive: true });
})();
