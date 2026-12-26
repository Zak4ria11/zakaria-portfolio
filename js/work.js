(() => {
  // Keep the existing first-party Telegram notification contract on static work pages.
  // No production notifications from preview deployments or localhost.
  if (location.protocol === 'https:' && /^(www\.)?zakariacuts\.com$/i.test(location.hostname)) {
    const ATTR_KEY = 'zc_attr';
    const TRACK_PARAMS = ['src', 'from', 'ref', 'utm_source', 'utm_medium', 'utm_campaign'];

    const readAttribution = () => {
      let saved = {};
      try { saved = JSON.parse(sessionStorage.getItem(ATTR_KEY) || '{}') || {}; } catch {}
      try {
        const url = new URL(location.href);
        const q = url.searchParams;
        const src = q.get('src') || q.get('from') || q.get('ref') || '';
        const utmSource = q.get('utm_source') || '';
        const utmMedium = q.get('utm_medium') || '';
        const utmCampaign = q.get('utm_campaign') || '';
        const docRef = document.referrer || '';
        let isExtRef = false;
        if (docRef) {
          try {
            const rh = new URL(docRef).hostname.toLowerCase();
            isExtRef = rh !== location.hostname.toLowerCase() && !rh.endsWith('.zakariacuts.com') && rh !== 'zakariacuts.com';
          } catch {}
        }
        const next = {
          src: src || saved.src || '',
          utmSource: utmSource || saved.utmSource || '',
          utmMedium: utmMedium || saved.utmMedium || '',
          utmCampaign: utmCampaign || saved.utmCampaign || '',
          ref: isExtRef ? docRef : (saved.ref || ''),
        };
        sessionStorage.setItem(ATTR_KEY, JSON.stringify(next));

        let cleaned = false;
        TRACK_PARAMS.forEach(k => {
          if (q.has(k)) { q.delete(k); cleaned = true; }
        });
        if (cleaned && history.replaceState) {
          const cleanSearch = q.toString();
          const cleanPath = url.pathname + (cleanSearch ? '?' + cleanSearch : '') + url.hash;
          history.replaceState(null, '', cleanPath);
        }
        return next;
      } catch {
        return saved;
      }
    };

    const sessionAttr = readAttribution();

    const sendNotify = (event, params = {}) => {
      try {
        const body = JSON.stringify({
          event, path: location.pathname || '/',
          lang: document.documentElement.lang || 'en',
          ref: sessionAttr.ref || document.referrer || '',
          attr: {
            src: sessionAttr.src || '',
            utmSource: sessionAttr.utmSource || '',
            utmMedium: sessionAttr.utmMedium || '',
            utmCampaign: sessionAttr.utmCampaign || '',
          },
          params,
        });
        if (navigator.sendBeacon?.('/api/notify', new Blob([body], { type: 'application/json' }))) return;
        fetch('/api/notify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
      } catch {}
    };
    try {
      if (!sessionStorage.getItem('zc_notified_visit')) {
        sessionStorage.setItem('zc_notified_visit', '1');
        setTimeout(() => sendNotify('visit'), 1500);
      }
    } catch {}
    // Opening the individual page is the same intent as opening its old gallery modal,
    // not proof that the video started or finished playing.
    const project = /^(?:\/ar)?\/work\/[^/]+\/?$/.test(location.pathname);
    if (project) {
      const title = document.querySelector('article .notes h1')?.textContent?.trim() || '';
      if (title) {
        const category = document.querySelector('article .notes small')?.textContent?.split('/')[0].trim() || '';
        const aspect = document.querySelector('article.portrait') ? '9:16' : '16:9';
        const params = { project_title: title, category, aspect };
        try { if (typeof window.gtag === 'function') window.gtag('event', 'open_project', params); } catch {}
        sendNotify('open_project', params);
      }
    }
  }

  const button = document.querySelector('[data-copy]');
  if (!button || !navigator.clipboard?.writeText) return;
  button.hidden = false;
  button.setAttribute('aria-live', 'polite');
  const label = button.textContent;
  let timer;
  button.addEventListener('click', async () => {
    // Keep preview links on the preview host. Exclude referral parameters.
    const url = location.origin + location.pathname;
    try {
      await navigator.clipboard.writeText(url);
      button.textContent = button.dataset.copy;
      clearTimeout(timer);
      timer = setTimeout(() => { button.textContent = label; }, 2000);
    } catch {
      window.prompt(label, url);
    }
  });
})();
