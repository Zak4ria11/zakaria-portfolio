/* Cloudflare Pages Function: real-time Telegram notifications for zakariacuts.com */

const BOT_UA_RE = /bot|crawl|spider|headless|lighthouse|pagespeed|slurp|facebookexternalhit|meta-externalagent|whatsapp|bingpreview|twitterbot|slackbot|discordbot|telegrambot|curl|python|wget|postman|insomnia/i;

const ALLOWED_EVENTS = new Set([
  'visit',
  'play_showreel',
  'open_project',
  'whatsapp_click',
  'contact_click',
]);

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

function friendlyRef(ref) {
  const r = cleanText(ref, 240);
  if (!r) return 'Langsung (Direct / Bookmark)';
  try {
    const u = new URL(r);
    const host = u.hostname.replace(/^www\./, '');
    if (host.includes('instagram.com') || host === 'l.instagram.com') return 'Instagram';
    if (host.includes('facebook.com') || host === 'l.facebook.com' || host === 'lm.facebook.com') return 'Facebook';
    if (host.includes('google.')) return 'Google Search';
    if (host.includes('bing.com')) return 'Bing Search';
    if (host.includes('t.co') || host === 'x.com' || host.includes('twitter.com')) return 'X (Twitter)';
    if (host.includes('linkedin.com')) return 'LinkedIn';
    if (host.includes('youtube.com') || host === 'youtu.be') return 'YouTube';
    if (host.includes('tiktok.com')) return 'TikTok';
    if (host.includes('whatsapp.com') || host.includes('wa.me')) return 'WhatsApp';
    return host;
  } catch {
    return r;
  }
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
  const ref = friendlyRef(payload.ref);
  const device = deviceLabel(ua);
  const params = payload.params && typeof payload.params === 'object' ? payload.params : {};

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

  return [
    header,
    '',
    ...extra,
    `• <b>Halaman:</b> <code>${escapeHtml(path)}</code> (${escapeHtml(lang)})`,
    `• <b>Asal:</b> ${escapeHtml(ref)}`,
    `• <b>Lokasi:</b> ${escapeHtml(loc)}`,
    `• <b>Perangkat:</b> ${escapeHtml(device)}`,
    `• <b>Waktu:</b> ${escapeHtml(formatWibTime())}`,
  ].join('\n');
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
