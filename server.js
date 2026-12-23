#!/usr/bin/env node
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const defaults = require('./shared/defaults.js');
const M = require('./shared/model.js');

/* ---------- окружение (.env) ---------- */
function loadEnvFile() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  let text = '';
  try { text = fs.readFileSync(envPath, 'utf8'); } catch (err) { return; }
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    if (process.env[match[1]] == null) process.env[match[1]] = value;
  }
}
loadEnvFile();

const ROOT = __dirname;
const DEFAULT_PASSWORD = 'progress-demo';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const JSON_BODY_LIMIT = 64 * 1024;
const CONTENT_BODY_LIMIT = 3 * 1024 * 1024;
const UPLOAD_BODY_LIMIT = 9 * 1024 * 1024;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const CSP = [
  "default-src 'self'",
  "img-src 'self' data: blob: https:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'"
].join('; ');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

const STATIC_PAGES = {
  '/': { title: null },
  '/objects': { title: 'Наши объекты', description: 'Девять спортивных объектов МАУ СКК «Прогресс»: Ледовый дворец «Глазов Арена», бассейн, стадион, Дом спорта, АБК, тир, манеж, зал гимнастики и ФОК.' },
  '/services': { title: 'Услуги и тарифы', description: 'Массовые катания, бассейн, спортивная школа, ГТО, аренда льда и залов — услуги и тарифы МАУ СКК «Прогресс».' },
  '/afisha': { title: 'Афиша мероприятий', description: 'Спортивные и культурные события комплекса «Прогресс»: соревнования, массовые катания, праздники и турниры.' },
  '/news': { title: 'Новости', description: 'Новости и объявления МАУ СКК «Прогресс».' },
  '/schedule': { title: 'Расписание занятий', description: 'Расписание массовых катаний, свободного плавания, секций и спортивной школы.' },
  '/school': { title: 'Спортивная школа', description: 'Спортивная школа по мини-футболу (футзалу): программы, тренеры, документы и запись.' },
  '/about': { title: 'Об учреждении', description: 'История, руководство и реквизиты МАУ СКК «Прогресс».' },
  '/documents': { title: 'Документы', description: 'Документы учреждения и спортивной школы.' },
  '/contacts': { title: 'Контакты', description: 'Адреса, телефоны и реквизиты МАУ СКК «Прогресс», обратная связь.' },
  '/terrorism': { title: 'Противодействие терроризму', description: 'Памятки и правила безопасности для посетителей комплекса.' },
  '/corruption': { title: 'Противодействие коррупции', description: 'Информация о противодействии коррупции и способах сообщить о нарушениях.' },
  '/privacy': { title: 'Политика обработки персональных данных', description: 'Политика в отношении обработки персональных данных МАУ СКК «Прогресс».' }
};

/* ---------- вспомогательные функции ---------- */
class HttpError extends Error {
  constructor(status, message, field) {
    super(message);
    this.status = status;
    this.field = field || null;
  }
}

function securityHeaders(extra) {
  return Object.assign({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': CSP
  }, extra || {});
}

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function sendJson(res, status, data, extraHeaders) {
  const body = JSON.stringify(data);
  res.writeHead(status, securityHeaders(Object.assign({
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store'
  }, extraHeaders || {})));
  res.end(body);
}

function sendText(res, status, text, extraHeaders, headOnly) {
  const body = String(text);
  res.writeHead(status, securityHeaders(Object.assign({
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store'
  }, extraHeaders || {})));
  res.end(headOnly ? undefined : body);
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) {
    crypto.timingSafeEqual(bufB, bufB);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function iconKey() {
  return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 8.8-8.8M17 6l3 3M14 9l2 2"/></svg>';
}

/* ---------- уведомления и CSV ---------- */
function readBody(req, limitBytes, expectJson) {
  return new Promise((resolve, reject) => {
    if (expectJson) {
      const contentType = String(req.headers['content-type'] || '').toLowerCase();
      if (!contentType.includes('application/json')) {
        reject(new HttpError(415, 'Ожидается JSON'));
        req.resume();
        return;
      }
    }
    const declared = Number(req.headers['content-length'] || 0);
    if (declared && declared > limitBytes) {
      reject(new HttpError(413, 'Слишком большой запрос'));
      req.resume();
      return;
    }
    const chunks = [];
    let size = 0;
    let tooLarge = false;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limitBytes) { tooLarge = true; chunks.length = 0; return; }
      if (!tooLarge) chunks.push(chunk);
    });
    req.on('end', () => {
      if (tooLarge) { reject(new HttpError(413, 'Слишком большой запрос')); return; }
      if (!expectJson) { resolve(Buffer.concat(chunks)); return; }
      if (!chunks.length) { resolve({}); return; }
      let parsed;
      try { parsed = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (err) { reject(new HttpError(400, 'Некорректный JSON')); return; }
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) { reject(new HttpError(400, 'Некорректный формат запроса')); return; }
      resolve(parsed);
    });
    req.on('error', () => reject(new HttpError(400, 'Не удалось прочитать запрос')));
  });
}

/* ---------- конфигурация ---------- */
function resolveConfig(overrides) {
  const o = overrides || {};
  const pick = (key, envKey, fallback) => {
    if (o[key] !== undefined) return o[key];
    const env = envKey ? process.env[envKey] : undefined;
    if (env !== undefined && env !== '') return env;
    return fallback;
  };
  const adminPassword = String(pick('adminPassword', 'ADMIN_PASSWORD', DEFAULT_PASSWORD));
  const usingDefaultPassword = o.adminPassword === undefined && !process.env.ADMIN_PASSWORD;
  const telegramBotToken = String(pick('telegramBotToken', 'TELEGRAM_BOT_TOKEN', '')).trim();
  const telegramChatId = String(pick('telegramChatId', 'TELEGRAM_CHAT_ID', '')).trim();
  return {
    root: ROOT,
    dataDir: path.resolve(String(pick('dataDir', 'SKK_DATA_DIR', path.join(ROOT, 'data')))),
    port: Number(pick('port', 'PORT', 3000)) || 3000,
    host: String(pick('host', 'HOST', '0.0.0.0')),
    adminPassword,
    usingDefaultPassword,
    telegramBotToken,
    telegramChatId,
    telegramApiBase: String(pick('telegramApiBase', 'TELEGRAM_API_BASE', 'https://api.telegram.org')).replace(/\/+$/, ''),
    telegramEnabled: Boolean(telegramBotToken && telegramChatId),
    trustProxy: o.trustProxy !== undefined ? Boolean(o.trustProxy) : process.env.TRUST_PROXY === '1',
    siteUrl: String(pick('siteUrl', 'SITE_URL', '')).replace(/\/+$/, ''),
    log: o.log !== undefined ? Boolean(o.log) : !o.quiet
  };
}

/* ---------- приложение ---------- */
function createApp(overrides) {
  const config = resolveConfig(overrides);
  const state = {
    content: null,
    applications: [],
    sessions: new Map(),
    rateBuckets: new Map(),
    uploadsDir: path.join(config.dataDir, 'uploads'),
    contentFile: path.join(config.dataDir, 'content.json'),
    applicationsFile: path.join(config.dataDir, 'applications.json'),
    saveChain: Promise.resolve(),
    appsSaveChain: Promise.resolve(),
    indexTemplate: null,
    adminTemplate: null
  };

  function log(...args) {
    if (config.log) console.log(...args);
  }

  /* ----- хранилище ----- */
  async function writeJsonAtomic(file, data) {
    const payload = JSON.stringify(data, null, 2);
    const tmp = `${file}.${process.pid}.tmp`;
    try {
      await fsp.writeFile(tmp, payload, 'utf8');
      await fsp.rename(tmp, file);
    } catch (err) {
      await fsp.writeFile(file, payload, 'utf8');
      try { await fsp.unlink(tmp); } catch (e) { /* ignore */ }
    }
  }

  async function init() {
    await fsp.mkdir(config.dataDir, { recursive: true });
    await fsp.mkdir(state.uploadsDir, { recursive: true });

    let loaded = null;
    try {
      const raw = await fsp.readFile(state.contentFile, 'utf8');
      const parsed = JSON.parse(raw);
      loaded = M.normalizeContent(parsed, defaults());
      if (!Number.isInteger(parsed.version)) loaded.version = 1;
      if (typeof parsed.updatedAt !== 'string') loaded.updatedAt = '';
    } catch (err) {
      if (err.code !== 'ENOENT') console.warn('[storage] Не удалось прочитать content.json, используются демо-данные:', err.message);
      loaded = null;
    }
    if (!loaded) {
      loaded = M.normalizeContent(defaults(), defaults());
      loaded.version = 1;
      loaded.updatedAt = new Date().toISOString();
      await writeJsonAtomic(state.contentFile, loaded);
    }
    state.content = loaded;

    let apps = [];
    try {
      const raw = await fsp.readFile(state.applicationsFile, 'utf8');
      const parsed = JSON.parse(raw);
      apps = Array.isArray(parsed) ? parsed.filter((a) => a && typeof a === 'object' && typeof a.id === 'string') : [];
    } catch (err) {
      if (err.code !== 'ENOENT') console.warn('[storage] Не удалось прочитать applications.json:', err.message);
      apps = [];
      await writeJsonAtomic(state.applicationsFile, apps);
    }
    state.applications = apps;

    state.indexTemplate = await fsp.readFile(path.join(ROOT, 'index.html'), 'utf8');
    state.adminTemplate = await fsp.readFile(path.join(ROOT, 'admin.html'), 'utf8');
  }

  function saveContent() {
    const snapshot = state.content;
    state.saveChain = state.saveChain.then(() => writeJsonAtomic(state.contentFile, snapshot)).catch((err) => {
      console.error('[storage] Ошибка сохранения контента:', err.message);
    });
    return state.saveChain;
  }

  function saveApplications() {
    const snapshot = state.applications;
    state.appsSaveChain = state.appsSaveChain.then(() => writeJsonAtomic(state.applicationsFile, snapshot)).catch((err) => {
      console.error('[storage] Ошибка сохранения заявок:', err.message);
    });
    return state.appsSaveChain;
  }

  /* ----- rate limit ----- */
  function clientIp(req) {
    if (config.trustProxy && req.headers['x-forwarded-for']) return String(req.headers['x-forwarded-for']).split(',')[0].trim();
    return (req.socket && req.socket.remoteAddress) || 'unknown';
  }

  function rateLimit(key, limit, windowMs) {
    const now = Date.now();
    let bucket = state.rateBuckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      state.rateBuckets.set(key, bucket);
    }
    bucket.count += 1;
    if (state.rateBuckets.size > 3000) {
      for (const [k, v] of state.rateBuckets) { if (v.resetAt <= now) state.rateBuckets.delete(k); }
    }
    return { allowed: bucket.count <= limit, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  }

  /* ----- сессии администратора ----- */
  function createAdminSession() {
    const token = crypto.randomBytes(32).toString('hex');
    state.sessions.set(token, Date.now() + SESSION_TTL_MS);
    return token;
  }

  function requireAdmin(req) {
    const header = String(req.headers['authorization'] || '');
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    const expiresAt = token ? state.sessions.get(token) : 0;
    if (!token || !expiresAt || expiresAt < Date.now()) {
      if (token) state.sessions.delete(token);
      throw new HttpError(401, 'Требуется вход в панель управления');
    }
    state.sessions.set(token, Date.now() + SESSION_TTL_MS);
    return token;
  }

  /* ----- SEO ----- */
  function baseUrl(req) {
    if (config.siteUrl) return config.siteUrl;
    const proto = config.trustProxy && req.headers['x-forwarded-proto'] ? String(req.headers['x-forwarded-proto']).split(',')[0].trim() : 'http';
    const host = String(req.headers.host || `localhost:${config.port}`);
    return `${proto}://${host}`;
  }

  function routeMeta(pathname, content) {
    const settings = content.settings || {};
    const siteName = settings.name || 'МАУ СКК «Прогресс»';
    const suffix = (title) => (title ? `${title} — ${siteName}` : `${siteName} — официальный сайт`);
    const decode = (s) => { try { return decodeURIComponent(s); } catch (err) { return ''; } };
    const parts = pathname.split('/').filter(Boolean).map(decode);

    if (parts.length === 0) {
      return { known: true, title: `${siteName} — официальный сайт`, description: (settings.hero && settings.hero.text) || settings.fullName || siteName, image: settings.hero && settings.hero.slides && settings.hero.slides[0] ? settings.hero.slides[0].image : '' };
    }
    if (parts.length === 1 && STATIC_PAGES[`/${parts[0]}`]) {
      const page = STATIC_PAGES[`/${parts[0]}`];
      let title = page.title ? suffix(page.title) : page.title;
      let description = page.description || '';
      if (parts[0] === 'school') { title = suffix(content.school.title); description = content.school.lead; }
      if (parts[0] === 'terrorism' || parts[0] === 'corruption') { title = suffix(content.pages[parts[0]].title); description = content.pages[parts[0]].lead; }
      if (parts[0] === 'afisha') description = `${page.description} ${(content.events || []).filter((e) => e.published).length} событий в афише.`;
      return { known: true, title, description, image: '' };
    }
    if (parts.length === 2 && parts[0] === 'objects') {
      const obj = (content.objects || []).find((o) => o.id === parts[1]);
      if (obj) return { known: true, title: suffix(obj.name), description: obj.tagline || obj.category || '', image: obj.image || '' };
    }
    if (parts.length === 2 && parts[0] === 'news') {
      const item = (content.news || []).find((n) => n.id === parts[1] && n.published);
      if (item) return { known: true, title: suffix(item.title), description: item.excerpt || '', image: item.image || '' };
    }
    if (parts.length === 2 && parts[0] === 'afisha') {
      const item = (content.events || []).find((e) => e.id === parts[1] && e.published);
      if (item) return { known: true, title: suffix(item.title), description: item.excerpt || '', image: item.image || '', type: 'article' };
    }
    return { known: false, title: `Страница не найдена — ${siteName}`, description: 'Запрашиваемая страница не найдена.', image: '' };
  }

  function renderIndex(req, pathname) {
    const meta = routeMeta(pathname, state.content);
    const base = baseUrl(req);
    const canonical = base + (pathname === '/' ? '/' : pathname);
    const image = meta.image ? `${base}${meta.image}` : `${base}/assets/img/og-default.jpg`;
    const html = state.indexTemplate
      .replace(/__PAGE_TITLE__/g, () => escapeHtml(meta.title))
      .replace(/__PAGE_DESCRIPTION__/g, () => escapeHtml(meta.description))
      .replace(/__PAGE_URL__/g, () => escapeHtml(canonical))
      .replace(/__OG_IMAGE__/g, () => escapeHtml(image))
      .replace(/__OG_TYPE__/g, () => escapeHtml(meta.type || 'website'));
    return { html, status: meta.known ? 200 : 404, known: meta.known };
  }

  function buildSitemap(req) {
    const base = baseUrl(req);
    const urls = ['/', '/objects', '/services', '/afisha', '/news', '/schedule', '/school', '/about', '/documents', '/contacts', '/terrorism', '/corruption', '/privacy'];
    const today = M.localIsoDate(new Date());
    const rows = urls.map((u) => ({ loc: u, lastmod: '', priority: u === '/' ? '1.0' : '0.8' }));
    for (const obj of state.content.objects || []) rows.push({ loc: `/objects/${obj.id}`, lastmod: '', priority: '0.7' });
    for (const n of state.content.news || []) if (n.published) rows.push({ loc: `/news/${n.id}`, lastmod: n.date, priority: '0.6' });
    for (const e of state.content.events || []) if (e.published) rows.push({ loc: `/afisha/${e.id}`, lastmod: e.date, priority: '0.6' });
    const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];
    for (const r of rows) {
      xml.push('  <url>');
      xml.push(`    <loc>${escapeHtml(base + r.loc)}</loc>`);
      if (r.lastmod) xml.push(`    <lastmod>${escapeHtml(r.lastmod)}</lastmod>`);
      xml.push(`    <changefreq>${r.loc === '/afisha' || r.loc === '/news' ? 'daily' : 'weekly'}</changefreq>`);
      xml.push(`    <priority>${r.priority}</priority>`);
      xml.push('  </url>');
    }
    xml.push('</urlset>');
    void today;
    return xml.join('\n');
  }

  /* ----- Telegram ----- */
  function telegramMessage(app) {
    const lines = [];
    lines.push(`<b>Новое сообщение с сайта ${escapeHtml(app.publicId)}</b>`);
    lines.push('');
    lines.push(`<b>Имя:</b> ${escapeHtml(app.name)}`);
    lines.push(`<b>Телефон:</b> ${escapeHtml(app.phone)}`);
    if (app.email) lines.push(`<b>E-mail:</b> ${escapeHtml(app.email)}`);
    lines.push(`<b>Сообщение:</b> ${escapeHtml(app.message || '')}`);
    lines.push('');
    lines.push('Ответить: позвонить заявителю. Сообщение сохранено в панели управления: /admin');
    return lines.join('\n');
  }

  async function safeResponseText(response) {
    try { return (await response.text()).slice(0, 300); } catch (err) { return ''; }
  }

  async function notifyTelegram(app) {
    if (!config.telegramEnabled) return { skipped: true, sent: false, error: null };
    const url = `${config.telegramApiBase}/bot${config.telegramBotToken}/sendMessage`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: config.telegramChatId, text: telegramMessage(app), parse_mode: 'HTML', disable_web_page_preview: true }),
        signal: AbortSignal.timeout(12000)
      });
      if (response.ok) return { skipped: false, sent: true, error: null };
      const description = await safeResponseText(response);
      return { skipped: false, sent: false, error: `HTTP ${response.status}: ${description.slice(0, 180)}` };
    } catch (err) {
      return { skipped: false, sent: false, error: err && err.name === 'TimeoutError' ? 'timeout' : ((err && err.message) || 'telegram error') };
    }
  }

  /* ----- заявки ----- */
  function makePublicId(now) {
    const date = M.localIsoDate(now).slice(2).replace(/-/g, '');
    for (let i = 0; i < 30; i++) {
      const candidate = `PR-${date}-${crypto.randomInt(1000, 10000)}`;
      if (!state.applications.some((a) => a.publicId === candidate)) return candidate;
    }
    return `PR-${date}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  }

  function sortApplications() {
    state.applications.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }

  async function handleCreateApplication(req, res) {
    const ip = clientIp(req);
    const limit = rateLimit(`app:${ip}`, 10, 10 * 60 * 1000);
    if (!limit.allowed) {
      sendJson(res, 429, { ok: false, error: `Слишком много заявок подряд. Попробуйте через ${Math.ceil(limit.retryAfter / 60)} мин. или позвоните по телефону.` }, { 'Retry-After': String(limit.retryAfter) });
      return;
    }
    const body = await readBody(req, JSON_BODY_LIMIT, true);
    const now = new Date();
    // honeypot: скрытое поле, люди его не заполняют
    if (typeof body.website === 'string' && body.website.trim() !== '') {
      sendJson(res, 201, { ok: true, publicId: makePublicId(now), createdAt: now.toISOString() });
      return;
    }
    let validated;
    try {
      validated = M.validateApplication(body, state.content, now);
    } catch (err) {
      if (err instanceof M.ValidationError) throw new HttpError(400, err.message, err.field);
      throw err;
    }
    const createdAt = now.toISOString();
    const app = Object.assign({
      id: crypto.randomUUID(),
      publicId: makePublicId(now),
      createdAt,
      updatedAt: createdAt,
      status: 'new',
      statusHistory: [{ status: 'new', at: createdAt }],
      source: 'website',
      adminNote: ''
    }, validated, {
      notification: { telegram: config.telegramEnabled ? 'pending' : 'skipped', error: null }
    });
    state.applications.push(app);
    await saveApplications();

    const notification = await notifyTelegram(app);
    app.notification = {
      telegram: notification.skipped ? 'skipped' : (notification.sent ? 'sent' : 'failed'),
      error: notification.error || null
    };
    await saveApplications();

    log(`[application] ${app.publicId} · ${app.type} · ${app.name} · ${app.phone} · telegram: ${app.notification.telegram}${app.notification.error ? ' (' + app.notification.error + ')' : ''}`);
    sendJson(res, 201, { ok: true, publicId: app.publicId, createdAt });
  }

  /* ----- админ API ----- */
  function metaInfo() {
    return {
      defaultPasswordInUse: config.usingDefaultPassword,
      telegramConfigured: config.telegramEnabled,
      version: state.content.version,
      updatedAt: state.content.updatedAt,
      options: {
        days: M.DAYS,
        eventCategories: M.EVENT_CATEGORIES,
        newsCategories: M.NEWS_CATEGORIES,
        serviceCategories: M.SERVICE_CATEGORIES,
        docScopes: M.DOC_SCOPES,
        applicationStatuses: M.APPLICATION_STATUSES
      }
    };
  }

  async function handleAdminLogin(req, res) {
    const ip = clientIp(req);
    const limit = rateLimit(`login:${ip}`, 8, 10 * 60 * 1000);
    if (!limit.allowed) {
      sendJson(res, 429, { ok: false, error: `Слишком много попыток входа. Попробуйте через ${Math.ceil(limit.retryAfter / 60)} мин.` }, { 'Retry-After': String(limit.retryAfter) });
      return;
    }
    const body = await readBody(req, JSON_BODY_LIMIT, true);
    const password = typeof body.password === 'string' ? body.password : '';
    if (!password || !safeEqual(password, config.adminPassword)) {
      sendJson(res, 401, { ok: false, error: 'Неверный пароль' });
      return;
    }
    state.rateBuckets.delete(`login:${ip}`);
    const token = createAdminSession();
    sendJson(res, 200, { ok: true, token, expiresIn: Math.floor(SESSION_TTL_MS / 1000), meta: metaInfo() });
  }

  function handleAdminLogout(req, res) {
    const header = String(req.headers['authorization'] || '');
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (token) state.sessions.delete(token);
    sendJson(res, 200, { ok: true });
  }

  function handleAdminState(req, res) {
    requireAdmin(req);
    sortApplications();
    sendJson(res, 200, { ok: true, content: state.content, applications: state.applications, meta: metaInfo() });
  }

  async function handleAdminContentSave(req, res) {
    requireAdmin(req);
    const body = await readBody(req, CONTENT_BODY_LIMIT, true);
    const baseVersion = Number(body.baseVersion);
    if (!Number.isInteger(baseVersion) || baseVersion !== state.content.version) {
      sendJson(res, 409, {
        ok: false,
        error: 'Контент уже был изменён в другой вкладке или другим администратором. Загружена актуальная версия — обновите страницу.',
        content: state.content,
        version: state.content.version
      });
      return;
    }
    if (!body.content || typeof body.content !== 'object' || Array.isArray(body.content)) throw new HttpError(400, 'Некорректный формат контента');
    const normalized = M.normalizeContent(body.content, state.content);
    normalized.version = state.content.version + 1;
    normalized.updatedAt = new Date().toISOString();
    state.content = normalized;
    await saveContent();
    log(`[admin] Контент сохранён · версия ${normalized.version} · объектов: ${normalized.objects.length}, услуг: ${normalized.services.length}, новостей: ${normalized.news.length}, событий: ${normalized.events.length}`);
    sendJson(res, 200, { ok: true, version: normalized.version, updatedAt: normalized.updatedAt, content: normalized });
  }

  async function handleAdminApplicationUpdate(req, res, id) {
    requireAdmin(req);
    const body = await readBody(req, JSON_BODY_LIMIT, true);
    const app = state.applications.find((a) => a.id === id || a.publicId === id);
    if (!app) throw new HttpError(404, 'Заявка не найдена');
    let changed = false;
    if (body.status !== undefined) {
      if (!M.STATUS_IDS.includes(body.status)) throw new HttpError(400, 'Неизвестный статус заявки');
      if (app.status !== body.status) {
        app.status = body.status;
        app.updatedAt = new Date().toISOString();
        if (!Array.isArray(app.statusHistory)) app.statusHistory = [];
        app.statusHistory.push({ status: body.status, at: app.updatedAt });
        changed = true;
      }
    }
    if (body.adminNote !== undefined) {
      const note = M.cleanMultiline(body.adminNote, 1500);
      if (note !== (app.adminNote || '')) { app.adminNote = note; app.updatedAt = new Date().toISOString(); changed = true; }
    }
    if (changed) await saveApplications();
    log(`[admin] Заявка ${app.publicId}: статус → ${app.status}`);
    sendJson(res, 200, { ok: true, application: app });
  }

  async function handleAdminApplicationDelete(req, res, id) {
    requireAdmin(req);
    const idx = state.applications.findIndex((a) => a.id === id || a.publicId === id);
    if (idx < 0) throw new HttpError(404, 'Заявка не найдена');
    const [removed] = state.applications.splice(idx, 1);
    await saveApplications();
    log(`[admin] Заявка ${removed.publicId} удалена`);
    sendJson(res, 200, { ok: true });
  }

  function csvCell(value) {
    let s = String(value == null ? '' : value).replace(/\r\n?/g, '\n');
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    if (/[";\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function handleAdminApplicationsCsv(req, res) {
    requireAdmin(req);
    sortApplications();
    const header = ['Номер', 'Дата создания', 'Статус', 'Имя', 'Телефон', 'E-mail', 'Сообщение', 'Заметка администратора'];
    const rows = [header.map(csvCell).join(';')];
    for (const a of state.applications) {
      rows.push([
        a.publicId, new Date(a.createdAt).toLocaleString('ru-RU'), (M.APPLICATION_STATUSES.find((s) => s.id === a.status) || {}).label || a.status,
        a.name, a.phone, a.email || '', a.message || '', a.adminNote || ''
      ].map(csvCell).join(';'));
    }
    const csv = '\uFEFF' + rows.join('\r\n');
    const fileName = `applications-${M.localIsoDate(new Date())}.csv`;
    res.writeHead(200, securityHeaders({
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${fileName}"`,
      'Content-Length': Buffer.byteLength(csv),
      'Cache-Control': 'no-store'
    }));
    res.end(csv);
  }

  async function handleAdminUpload(req, res) {
    requireAdmin(req);
    const body = await readBody(req, UPLOAD_BODY_LIMIT, true);
    const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
    const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=\s]+)$/.exec(dataUrl);
    if (!match) throw new HttpError(400, 'Поддерживаются изображения PNG, JPEG и WebP');
    const mime = match[1];
    let buffer;
    try { buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64'); } catch (err) { buffer = null; }
    if (!buffer || buffer.length < 16) throw new HttpError(400, 'Пустой или повреждённый файл изображения');
    if (buffer.length > MAX_IMAGE_BYTES) throw new HttpError(413, 'Изображение больше 4 МБ');
    const isPng = buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const isJpeg = buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
    const isWebp = buffer.length > 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
    const actual = mime === 'png' ? isPng : mime === 'jpeg' ? isJpeg : isWebp;
    if (!actual) throw new HttpError(400, 'Содержимое файла не похоже на изображение');
    const ext = mime === 'jpeg' ? 'jpg' : mime;
    const name = `${crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 24)}.${ext}`;
    const dest = path.join(state.uploadsDir, name);
    try { await fsp.access(dest); } catch (err) { await fsp.writeFile(dest, buffer); }
    log(`[admin] Загружено изображение ${name} (${Math.round(buffer.length / 1024)} КБ)`);
    sendJson(res, 200, { ok: true, url: `/uploads/${name}`, size: buffer.length });
  }

  async function handleApi(req, res, url) {
    const pathname = url.pathname;
    const method = req.method || 'GET';

    if (pathname === '/api/health' && method === 'GET') {
      sendJson(res, 200, { ok: true, service: 'skk-progress', telegramConfigured: config.telegramEnabled, version: state.content ? state.content.version : null });
      return;
    }
    if (pathname === '/api/content' && method === 'GET') {
      sendJson(res, 200, { ok: true, content: state.content });
      return;
    }
    if (pathname === '/api/applications') {
      if (method !== 'POST') { sendJson(res, 405, { ok: false, error: 'Метод не поддерживается' }, { Allow: 'POST' }); return; }
      await handleCreateApplication(req, res);
      return;
    }
    if (pathname === '/api/admin/login') {
      if (method !== 'POST') { sendJson(res, 405, { ok: false, error: 'Метод не поддерживается' }, { Allow: 'POST' }); return; }
      await handleAdminLogin(req, res);
      return;
    }
    if (pathname === '/api/admin/logout') {
      if (method !== 'POST') { sendJson(res, 405, { ok: false, error: 'Метод не поддерживается' }, { Allow: 'POST' }); return; }
      handleAdminLogout(req, res);
      return;
    }
    if (pathname === '/api/admin/state') {
      if (method !== 'GET') { sendJson(res, 405, { ok: false, error: 'Метод не поддерживается' }, { Allow: 'GET' }); return; }
      handleAdminState(req, res);
      return;
    }
    if (pathname === '/api/admin/content') {
      if (method !== 'PUT') { sendJson(res, 405, { ok: false, error: 'Метод не поддерживается' }, { Allow: 'PUT' }); return; }
      await handleAdminContentSave(req, res);
      return;
    }
    if (pathname === '/api/admin/applications.csv') {
      if (method !== 'GET') { sendJson(res, 405, { ok: false, error: 'Метод не поддерживается' }, { Allow: 'GET' }); return; }
      handleAdminApplicationsCsv(req, res);
      return;
    }
    if (pathname === '/api/admin/upload') {
      if (method !== 'POST') { sendJson(res, 405, { ok: false, error: 'Метод не поддерживается' }, { Allow: 'POST' }); return; }
      await handleAdminUpload(req, res);
      return;
    }
    const appMatch = /^\/api\/admin\/applications\/([A-Za-z0-9-]+)$/.exec(pathname);
    if (appMatch) {
      const id = appMatch[1];
      if (method === 'PATCH') { await handleAdminApplicationUpdate(req, res, id); return; }
      if (method === 'DELETE') { await handleAdminApplicationDelete(req, res, id); return; }
      sendJson(res, 405, { ok: false, error: 'Метод не поддерживается' }, { Allow: 'PATCH, DELETE' });
      return;
    }
    sendJson(res, 404, { ok: false, error: 'Метод API не найден' });
  }

  /* ----- статика ----- */
  function sendHtml(req, res, html, status, extraHeaders) {
    res.writeHead(status, securityHeaders(Object.assign({
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': Buffer.byteLength(html),
      'Cache-Control': 'no-store'
    }, extraHeaders || {})));
    res.end(req.method === 'HEAD' ? undefined : html);
  }

  function sendPlainNotFound(req, res) {
    sendText(res, 404, 'Страница не найдена', undefined, req.method === 'HEAD');
  }

  function resolveStaticFile(pathname) {
    let decoded;
    try { decoded = decodeURIComponent(pathname); } catch (err) { return null; }
    if (decoded.includes('\0') || decoded.includes('\\')) return null;
    const rel = decoded.replace(/^\/+/, '');
    if (!rel.startsWith('assets/')) return null;
    if (rel.split('/').some((seg) => !seg || seg === '..' || seg.startsWith('.'))) return null;
    const abs = path.resolve(ROOT, rel);
    if (!abs.startsWith(path.join(ROOT, 'assets') + path.sep)) return null;
    return abs;
  }

  async function serveFile(req, res, filePath, cacheControl, extraHeaders) {
    let stat;
    try { stat = await fsp.stat(filePath); } catch (err) { sendPlainNotFound(req, res); return; }
    if (!stat.isFile()) { sendPlainNotFound(req, res); return; }
    const ext = path.extname(filePath).toLowerCase();
    const type = MIME[ext] || 'application/octet-stream';
    res.writeHead(200, securityHeaders(Object.assign({
      'Content-Type': type,
      'Content-Length': stat.size,
      'Cache-Control': cacheControl,
      'Last-Modified': stat.mtime.toUTCString()
    }, extraHeaders || {})));
    if (req.method === 'HEAD') { res.end(); return; }
    const stream = fs.createReadStream(filePath);
    stream.on('error', () => { try { res.destroy(); } catch (e) { /* ignore */ } });
    stream.pipe(res);
  }

  async function handleRequest(req, res) {
    try {
      let url;
      try { url = new URL(req.url, 'http://localhost'); } catch (err) { sendText(res, 400, 'Некорректный запрос'); return; }
      const pathname = url.pathname;
      const method = req.method || 'GET';

      if (pathname.startsWith('/api/')) {
        await handleApi(req, res, url);
        return;
      }
      if (method !== 'GET' && method !== 'HEAD') {
        res.writeHead(405, securityHeaders({ Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' }));
        res.end('Метод не поддерживается');
        return;
      }

      // robots.txt и sitemap.xml формируются динамически
      if (pathname === '/robots.txt') {
        const text = ['User-agent: *', 'Disallow: /admin', 'Disallow: /api/', 'Allow: /', '', `Sitemap: ${baseUrl(req)}/sitemap.xml`, ''].join('\n');
        sendText(res, 200, text, { 'Cache-Control': 'public, max-age=3600' }, method === 'HEAD');
        return;
      }
      if (pathname === '/sitemap.xml') {
        const xml = buildSitemap(req);
        res.writeHead(200, securityHeaders({ 'Content-Type': 'application/xml; charset=utf-8', 'Content-Length': Buffer.byteLength(xml), 'Cache-Control': 'public, max-age=600' }));
        res.end(method === 'HEAD' ? undefined : xml);
        return;
      }

      if (pathname === '/index.html') {
        const rendered = renderIndex(req, '/');
        sendHtml(req, res, rendered.html, 200, { 'Cache-Control': 'no-store' });
        return;
      }
      // панель управления
      if (pathname === '/admin' || pathname === '/admin/' || pathname === '/admin.html') {
        const hint = '<div class="login__hint">' + iconKey() + '<span>Демо-режим: пароль администратора <code>' + DEFAULT_PASSWORD + '</code>. Перед публикацией задайте свой пароль в <code>.env</code> (переменная <code>ADMIN_PASSWORD</code>).</span></div>';
        const html = state.adminTemplate.replace('<!--DEMO_HINT-->', config.usingDefaultPassword ? hint : '');
        sendHtml(req, res, html, 200, { 'X-Robots-Tag': 'noindex, nofollow' });
        return;
      }

      // загруженные изображения
      const uploadMatch = /^\/uploads\/([a-f0-9]{16,64}\.(?:png|jpg|webp))$/.exec(pathname);
      if (uploadMatch) {
        await serveFile(req, res, path.join(state.uploadsDir, uploadMatch[1]), 'public, max-age=2592000, immutable');
        return;
      }

      if (pathname === '/favicon.svg') {
        await serveFile(req, res, path.join(ROOT, 'favicon.svg'), 'public, max-age=86400');
        return;
      }

      // статические ресурсы
      if (pathname.startsWith('/assets/')) {
        const filePath = resolveStaticFile(pathname);
        if (!filePath) { sendPlainNotFound(req, res); return; }
        const isFont = pathname.endsWith('.woff2');
        await serveFile(req, res, filePath, isFont ? 'public, max-age=604800' : 'public, max-age=600');
        return;
      }

      // SPA-маршруты: отдаём index.html с внедрёнными мета-тегами
      const accept = String(req.headers.accept || '');
      const looksLikePage = !/\.[A-Za-z0-9]{1,6}$/.test(pathname);
      if (looksLikePage && (accept.includes('text/html') || accept === '' || accept === '*/*')) {
        const rendered = renderIndex(req, pathname);
        const headers = {};
        if (!rendered.known) headers['X-Robots-Tag'] = 'noindex';
        sendHtml(req, res, rendered.html, rendered.status, headers);
        return;
      }

      sendPlainNotFound(req, res);
    } catch (err) {
      if (res.headersSent) { try { res.end(); } catch (e) { /* ignore */ } return; }
      if (err instanceof HttpError) {
        sendJson(res, err.status, { ok: false, error: err.message, field: err.field || undefined }, err.status === 413 ? { Connection: 'close' } : undefined);
        return;
      }
      console.error('[server] Необработанная ошибка:', err && err.stack ? err.stack : err);
      sendJson(res, 500, { ok: false, error: 'Внутренняя ошибка сервера. Попробуйте ещё раз или позвоните по телефону +7 (34141) 3-59-22.' });
    }
  }

  const server = http.createServer((req, res) => { handleRequest(req, res); });

  return {
    server, init, config, state,
    // экспорт для тестов и отладки
    internals: { routeMeta, buildSitemap, renderIndex, metaInfo, telegramMessage, csvCell }
  };
}

async function start() {
  const app = createApp();
  await app.init();
  const { server, config } = app;
  server.listen(config.port, config.host, () => {
    console.log('');
    console.log('  МАУ СКК «Прогресс» · сервер запущен');
    console.log(`  Сайт:              http://localhost:${config.port}/`);
    console.log(`  Админ-панель:      http://localhost:${config.port}/admin`);
    console.log(`  Данные:            ${config.dataDir}`);
    console.log(`  Telegram:          ${config.telegramEnabled ? 'уведомления о сообщениях включены' : 'не настроены — обращения видны в админ-панели'}`);
    if (config.usingDefaultPassword) {
      console.log(`  ВНИМАНИЕ: ADMIN_PASSWORD не задан, используется демо-пароль "${DEFAULT_PASSWORD}".`);
      console.log('  Перед публикацией создайте .env (см. .env.example) и укажите надёжный пароль.');
    }
    console.log('');
  });
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') console.error(`Порт ${config.port} уже занят. Укажите другой PORT в .env или запустите: PORT=3001 node server.js`);
    else console.error('Ошибка сервера:', err.message);
    process.exitCode = 1;
  });
  return app;
}

if (require.main === module) {
  start().catch((err) => { console.error(err); process.exitCode = 1; });
}

module.exports = { createApp, start, DEFAULT_PASSWORD, DEFAULT_ALIAS: 'progress-demo' };
