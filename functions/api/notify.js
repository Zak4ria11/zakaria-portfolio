/* Cloudflare Pages Function: 3-layer source attribution & Telegram notifications for zakariacuts.com */

const BOT_UA_RE = /bot|crawl|spider|headless|lighthouse|pagespeed|slurp|facebookexternalhit|meta-externalagent|whatsapp|bingpreview|twitterbot|slackbot|discordbot|telegrambot|curl|python|wget|postman|insomnia/i;

const ALLOWED_EVENTS = new Set([
  'visit',
  'play_showreel',
  'open_project',
  'whatsapp_click',
  'contact_click',
]);

const SRC_LABELS = {
  ig_bio: '📸 Instagram (Link di Bio IG)',
  'ig-bio': '📸 Instagram (Link di Bio IG)',
  bio: '📸 Instagram (Link di Bio IG)',
  ig_story: '📸 Instagram (Link Story IG)',
  'ig-story': '📸 Instagram (Link Story IG)',
  story: '📸 Instagram (Link Story IG)',
  ig_dm: '📸 Instagram (Chat / DM IG)',
  'ig-dm': '📸 Instagram (Chat / DM IG)',
  ig: '📸 Instagram',
  instagram: '📸 Instagram',
  wa: '💬 WhatsApp (Link WA)',
  whatsapp: '💬 WhatsApp (Link WA)',
  fb: '📘 Facebook',
  facebook: '📘 Facebook',
  tt: '🎵 TikTok',
  tiktok: '🎵 TikTok',
  yt: '▶️ YouTube',
  youtube: '▶️ YouTube',
  li: '💼 LinkedIn',
  linkedin: '💼 LinkedIn',
  x: '𝕏 X (Twitter)',
  twitter: '𝕏 X (Twitter)',
  cv: '📄 CV / Portofolio PDF',
  pdf: '📄 Portofolio PDF',
  google: '🔍 Google Search / Profil',
  gbp: '🔍 Google Business Profile',
};

function countryFlag(code) {
  if (!code || code.length !== 2) return '🌐';
  const up = code.toUpperCase();
  if (!/^[A-Z]{2}$/.test(up)) return '🌐';
  return String.fromCodePoint(...[...up].map(c => 127397 + c.charCodeAt(0)));
}

function cleanText(val, max = 140) {
  return String(val ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatWibTime() {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      dateStyle: 'medium',
      timeStyle: 'short',
      hour12: false,
    }).format(new Date()) + ' WIB';
  } catch {
    return new Date().toISOString();
  }
}

function detectInAppBrowser(ua) {
  if (/instagram/i.test(ua)) return 'In-App Browser Instagram';
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'In-App Browser Facebook';
  if (/BytedanceWebview|musical_ly|TikTok/i.test(ua)) return 'In-App Browser TikTok';
  if (/LinkedInApp/i.test(ua)) return 'In-App Browser LinkedIn';
  if (/Snapchat/i.test(ua)) return 'In-App Browser Snapchat';
  if (/TwitterAndroid|Twitter for iPhone/i.test(ua)) return 'In-App Browser X';
  return '';
}

function classifyReferrer(ref) {
  const r = cleanText(ref, 280);
  if (!r) return null;
  try {
    const u = new URL(r);
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'zakariacuts.com' || host.endsWith('.zakariacuts.com') || host.endsWith('.zakariasirin.pages.dev') || host === 'zakariasirin.pages.dev') {
      return null;
    }
    if (host === 'google.com' || host.startsWith('google.') || host.includes('.google.')) {
      return { label: `🔍 Pencarian Google (${host})`, raw: r };
    }
    if (host === 'bing.com' || host === 'duckduckgo.com' || host.includes('search.yahoo.') || host.startsWith('yandex.')) {
      return { label: `🔍 Mesin Pencari (${host})`, raw: r };
    }
    if (host === 'l.instagram.com' || host.endsWith('.instagram.com') || host === 'instagram.com') {
      return { label: `📸 Klik Link Instagram (${host})`, raw: r };
    }
    if (host === 'l.facebook.com' || host === 'lm.facebook.com' || host === 'm.facebook.com' || host === 'facebook.com' || host === 'fb.me') {
      return { label: `📘 Klik Link Facebook (${host})`, raw: r };
    }
    if (host === 't.co' || host === 'x.com' || host === 'twitter.com') {
      return { label: `𝕏 Klik Link X / Twitter (${host})`, raw: r };
    }
    if (host === 'linkedin.com' || host === 'lnkd.in') {
      return { label: `💼 Klik Link LinkedIn (${host})`, raw: r };
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
      return { label: `▶️ Klik Link YouTube (${host})`, raw: r };
    }
    if (host === 'tiktok.com' || host === 'vm.tiktok.com') {
      return { label: `🎵 Klik Link TikTok (${host})`, raw: r };
    }
    if (host === 'wa.me' || host === 'api.whatsapp.com' || host === 'web.whatsapp.com' || host === 'whatsapp.com') {
      return { label: `💬 Klik Link WhatsApp (${host})`, raw: r };
    }
    return { label: `🔗 Klik Link Website (${host})`, raw: r };
  } catch {
    return { label: `🔗 Referer (${r})`, raw: r };
  }
}

function classifySource(payload, ua) {
  const attr = payload.attr && typeof payload.attr === 'object' ? payload.attr : {};
  const srcRaw = cleanText(attr.src || '', 60);
  const utmSource = cleanText(attr.utmSource || '', 60);
  const utmMedium = cleanText(attr.utmMedium || '', 60);
  const utmCampaign = cleanText(attr.utmCampaign || '', 60);
  const refInfo = classifyReferrer(payload.ref);
  const inApp = detectInAppBrowser(ua);

  const parts = [];
  if (srcRaw) {
    const key = srcRaw.toLowerCase();
    parts.push(SRC_LABELS[key] || `🏷️ Tag Sumber: ${srcRaw}`);
  } else if (utmSource) {
    const key = utmSource.toLowerCase();
    const base = SRC_LABELS[key] || `🏷️ ${utmSource}`;
    parts.push(utmMedium ? `${base} (${utmMedium})` : base);
  }

  if (refInfo) {
    const alreadyCovers = parts.some(p =>
      (p.includes('Instagram') && refInfo.label.includes('Instagram')) ||
      (p.includes('Google') && refInfo.label.includes('Google')) ||
      (p.includes('WhatsApp') && refInfo.label.includes('WhatsApp')) ||
      (p.includes('Facebook') && refInfo.label.includes('Facebook'))
    );
    if (!alreadyCovers || !parts.length) parts.push(refInfo.label);
  }

  if (inApp) {
    if (!parts.length) {
      parts.push(`📲 ${inApp} (Kemungkinan Bio / Story / DM)`);
    } else if (!parts.join(' ').toLowerCase().includes(inApp.split(' ').pop().toLowerCase())) {
      parts.push(inApp);
    } else {
      parts.push(inApp);
    }
  }

  const summary = parts.length
    ? parts.join(' · ')
    : '🌐 Langsung / WA Polos (Direct · Tanpa Referer)';

  const rawRef = refInfo ? refInfo.raw : '';
  const utmText = [utmSource, utmMedium, utmCampaign].filter(Boolean).join(' / ');
  return { summary, rawRef, utmText };
}

function deviceLabel(ua) {
  if (/ipad|tablet/i.test(ua)) return '📱 Tablet';
  if (/mobi|android|iphone|ipod/i.test(ua)) return '📱 HP / Mobile';
  return '💻 Desktop';
}

function buildMessage(payload, request) {
  const cf = request.cf || {};
  const ua = request.headers.get('User-Agent') || '';
  const country = cleanText(cf.country || request.headers.get('CF-IPCountry') || '', 8);
  const city = cleanText(cf.city || '', 60);
  const loc = country ? `${countryFlag(country)} ${city ? `${city}, ` : ''}${country}` : '🌐 Tidak diketahui';

  const event = payload.event;
  const path = cleanText(payload.path || '/', 120);
  const lang = cleanText(payload.lang || 'en', 12).toUpperCase();
  const device = deviceLabel(ua);
  const params = payload.params && typeof payload.params === 'object' ? payload.params : {};
  const source = classifySource(payload, ua);

  let header = '👀 <b>Kunjungan Baru — zakariacuts.com</b>';
  const extra = [];

  if (event === 'play_showreel') {
    header = '🎬 <b>Pengunjung Putar Showreel!</b>';
  } else if (event === 'open_project') {
    header = '🎞️ <b>Pengunjung Buka Proyek</b>';
    if (params.project_title) extra.push(`• <b>Proyek:</b> ${escapeHtml(cleanText(params.project_title, 100))}`);
    if (params.category) extra.push(`• <b>Kategori:</b> ${escapeHtml(cleanText(params.category, 40))}`);
  } else if (event === 'whatsapp_click') {
    header = '💬 <b>Klik WhatsApp / Brief!</b>';
    if (params.source) extra.push(`• <b>Sumber tombol:</b> ${escapeHtml(cleanText(params.source, 40))}`);
    if (params.project_type) extra.push(`• <b>Jenis proyek:</b> ${escapeHtml(cleanText(params.project_type, 60))}`);
  } else if (event === 'contact_click') {
    header = '📞 <b>Klik Kontak / Sosial Media</b>';
    if (params.method) extra.push(`• <b>Kanal:</b> ${escapeHtml(cleanText(params.method, 40))}`);
  }

  const lines = [
    header,
    '',
    ...extra,
    `• <b>Masuk dari:</b> ${escapeHtml(source.summary)}`,
    `• <b>Referer:</b> ${source.rawRef ? `<code>${escapeHtml(source.rawRef)}</code>` : '<i>Kosong (Direct / Privasi WA)</i>'}`,
  ];
  if (source.utmText) lines.push(`• <b>UTM:</b> <code>${escapeHtml(source.utmText)}</code>`);
  lines.push(
    `• <b>Halaman:</b> <code>${escapeHtml(path)}</code> (${escapeHtml(lang)})`,
    `• <b>Lokasi:</b> ${escapeHtml(loc)}`,
    `• <b>Perangkat:</b> ${escapeHtml(device)}`,
    `• <b>Waktu:</b> ${escapeHtml(formatWibTime())}`,
  );
  return lines.join('\n');
}

export async function onRequestPost({ request, env }) {
  const ua = request.headers.get('User-Agent') || '';
  if (!ua || BOT_UA_RE.test(ua)) {
    return Response.json({ ok: true, skipped: 'bot' });
  }

  const origin = request.headers.get('Origin') || '';
  if (origin) {
    try {
      const host = new URL(origin).hostname.toLowerCase();
      const allowed = host === 'zakariacuts.com' || host === 'www.zakariacuts.com' || host.endsWith('.zakariasirin.pages.dev') || host === 'zakariasirin.pages.dev';
      if (!allowed) return Response.json({ ok: false, error: 'origin' }, { status: 403 });
    } catch {
      return Response.json({ ok: false, error: 'origin' }, { status: 403 });
    }
  }

  if (!env.TG_BOT_TOKEN || !env.TG_CHAT_ID) {
    return Response.json({ ok: false, unconfigured: true });
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ ok: false, error: 'bad_json' }, { status: 400 });
  }

  if (!payload || !ALLOWED_EVENTS.has(payload.event)) {
    return Response.json({ ok: true, skipped: 'event' });
  }

  const text = buildMessage(payload, request);
  const tgRes = await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: env.TG_CHAT_ID,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  });

  if (!tgRes.ok) {
    return Response.json({ ok: false, status: tgRes.status }, { status: 502 });
  }
  return Response.json({ ok: true });
}

export async function onRequest() {
  return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
}
