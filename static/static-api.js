/*
 * Демо-режим для статического хостинга (GitHub Pages).
 * Перехватывает запросы к /api/* и выполняет их прямо в браузере:
 * контент и обращения хранятся в localStorage, изображения — как data:-URL.
 * На обычном сервере Node.js этот файл не подключается.
 */
(function () {
  'use strict';
  if (window.__SKK_STATIC_API__) return;
  window.__SKK_STATIC_API__ = true;

  var origFetch = window.fetch.bind(window);
  var LS_CONTENT = 'skk_demo_content_v1';
  var LS_APPS = 'skk_demo_apps_v1';
  var DEMO_PASSWORD_HINT = 'progress-demo';

  var DAYS = [
    { id: 1, short: 'Пн', label: 'Понедельник' }, { id: 2, short: 'Вт', label: 'Вторник' }, { id: 3, short: 'Ср', label: 'Среда' },
    { id: 4, short: 'Чт', label: 'Четверг' }, { id: 5, short: 'Пт', label: 'Пятница' }, { id: 6, short: 'Сб', label: 'Суббота' }, { id: 7, short: 'Вс', label: 'Воскресенье' }
  ];
  var OPTIONS = {
    days: DAYS,
    eventCategories: ['Спорт', 'Лёд', 'Культура', 'Дети', 'Здоровье'],
    newsCategories: ['Спорт', 'Лёд', 'Бассейн', 'Спортшкола', 'Объявления', 'Безопасность', 'Общество'],
    serviceCategories: ['Лёд', 'Бассейн', 'Залы', 'Спортшкола', 'ГТО', 'Отдых'],
    docScopes: [{ id: 'institution', label: 'Учреждение' }, { id: 'school', label: 'Спортивная школа' }],
    applicationStatuses: [
      { id: 'new', label: 'Новая' }, { id: 'in_progress', label: 'В работе' }, { id: 'done', label: 'Завершена' }, { id: 'rejected', label: 'Отклонена' }
    ]
  };

  var content = null;
  var applications = [];

  function json(status, data) {
    return new Response(JSON.stringify(data), {
      status: status,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function nowIso() { return new Date().toISOString(); }

  var ready = (function () {
    try {
      var raw = localStorage.getItem(LS_CONTENT);
      if (raw) content = JSON.parse(raw);
    } catch (e) { content = null; }
    var apps = [];
    try { apps = JSON.parse(localStorage.getItem(LS_APPS) || '[]'); } catch (e) { apps = []; }
    applications = Array.isArray(apps) ? apps : [];
    if (content && typeof content === 'object' && content.settings) return Promise.resolve();
    return origFetch('/data/content.json', { cache: 'no-store' })
      .then(function (res) { return res.json(); })
      .then(function (data) { content = data && data.content ? data.content : data; })
      .catch(function () { content = { version: 1, updatedAt: nowIso(), settings: { name: 'МАУ СКК «Прогресс»' }, objects: [], services: [], events: [], news: [], schedule: [], school: { coaches: [] }, leadership: [], documents: [], about: { timeline: [] }, pages: {}, faq: [] }; });
  })();

  function persistContent() {
    try { localStorage.setItem(LS_CONTENT, JSON.stringify(content)); return true; }
    catch (e) { return false; }
  }
  function persistApps() {
    try { localStorage.setItem(LS_APPS, JSON.stringify(applications)); } catch (e) { /* переполнение хранилища — данные останутся в памяти */ }
  }
  function ensureIds(c) {
    var stamp = Date.now().toString(36);
    var rnd = function () { return Math.random().toString(36).slice(2, 5); };
    function fix(list, prefix) {
      if (!Array.isArray(list)) return;
      var seen = {};
      list.forEach(function (item, i) {
        if (!item || typeof item !== 'object') return;
        if (!item.id || seen[item.id]) item.id = prefix + '-' + stamp + i + rnd();
        seen[item.id] = true;
      });
    }
    fix(c.news, 'news'); fix(c.events, 'event'); fix(c.objects, 'object'); fix(c.services, 'service');
    fix(c.schedule, 'sch'); fix(c.documents, 'doc'); fix(c.leadership, 'person'); fix(c.faq, 'faq');
    if (c.school) fix(c.school.coaches, 'coach');
    if (c.about) fix(c.about.timeline, 'tl');
  }

  function metaInfo() {
    return {
      defaultPasswordInUse: false,
      telegramConfigured: false,
      demoMode: true,
      version: content.version || 1,
      updatedAt: content.updatedAt || '',
      options: OPTIONS
    };
  }
  function statusLabel(id) {
    var found = OPTIONS.applicationStatuses.filter(function (s) { return s.id === id; })[0];
    return found ? found.label : id;
  }
  function authToken(init, input) {
    var headers = (init && init.headers) || (input && input.headers) || {};
    if (typeof headers.get === 'function') return headers.get('Authorization') || headers.get('authorization') || '';
    return headers.Authorization || headers.authorization || '';
  }
  function readBody(init) {
    if (!init || !init.body) return {};
    try { return JSON.parse(String(init.body)); } catch (e) { return {}; }
  }
  function phoneOk(v) { var d = String(v || '').replace(/\D/g, ''); return d.length === 11 || d.length === 10; }
  function makePublicId() {
    var d = new Date();
    var date = String(d.getFullYear()).slice(2) + pad2(d.getMonth() + 1) + pad2(d.getDate());
    var id;
    do { id = 'PR-' + date + '-' + String(Math.floor(1000 + Math.random() * 9000)); }
    while (applications.some(function (a) { return a.publicId === id; }));
    return id;
  }

  function csvCell(value) {
    var s = String(value == null ? '' : value).replace(/\r\n?/g, '\n');
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    if (/[";\n]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  }
  function buildCsv() {
    var header = ['Номер', 'Дата создания', 'Статус', 'Имя', 'Телефон', 'E-mail', 'Сообщение', 'Заметка администратора'];
    var rows = [header.map(csvCell).join(';')];
    applications.slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); }).forEach(function (a) {
      rows.push([a.publicId, new Date(a.createdAt).toLocaleString('ru-RU'), statusLabel(a.status), a.name, a.phone, a.email || '', a.message || '', a.adminNote || ''].map(csvCell).join(';'));
    });
    return '\uFEFF' + rows.join('\r\n');
  }

  async function handleApi(pathname, method, init, input) {
    await ready;
    var token = authToken(init, input);
    var isAdmin = /^Bearer demo-/.test(token);

    if (pathname === '/api/health' && method === 'GET') return json(200, { ok: true, service: 'skk-progress', demoMode: true });
    if (pathname === '/api/content' && method === 'GET') return json(200, { ok: true, content: content });

    if (pathname === '/api/applications' && method === 'POST') {
      var b = readBody(init);
      if (typeof b.website === 'string' && b.website.trim() !== '') return json(201, { ok: true, publicId: makePublicId(), createdAt: nowIso() });
      var name = String(b.name || '').trim();
      var phone = String(b.phone || '').trim();
      var email = String(b.email || '').trim();
      var message = String(b.message || '').trim();
      var digits = phone.replace(/\D/g, '');
      if (digits.length === 10) digits = '7' + digits;
      if (digits.length === 11 && digits[0] === '8') digits = '7' + digits.slice(1);
      var formattedPhone = digits.length === 11 ? '+7 (' + digits.slice(1, 4) + ') ' + digits.slice(4, 7) + '-' + digits.slice(7, 9) + '-' + digits.slice(9, 11) + ')' : phone;
      if (name.length < 2) return json(400, { ok: false, error: 'Укажите имя — минимум 2 символа', field: 'name' });
      if (name.length > 60) return json(400, { ok: false, error: 'Имя не должно превышать 60 символов', field: 'name' });
      if (!phoneOk(phone)) return json(400, { ok: false, error: 'Укажите телефон в формате +7 (999) 123-45-67', field: 'phone' });
      if (email && !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)) return json(400, { ok: false, error: 'Проверьте адрес электронной почты', field: 'email' });
      if (b.consent !== true) return json(400, { ok: false, error: 'Необходимо согласие на обработку персональных данных', field: 'consent' });
      if (message.length < 5) return json(400, { ok: false, error: 'Напишите сообщение — минимум 5 символов', field: 'message' });
      if (message.length > 1200) return json(400, { ok: false, error: 'Сообщение не должно превышать 1200 символов', field: 'message' });
      var at = nowIso();
      var app = {
        id: 'demo-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
        publicId: makePublicId(), createdAt: at, updatedAt: at, status: 'new',
        statusHistory: [{ status: 'new', at: at }], source: 'website', adminNote: '',
        notification: { telegram: 'skipped', error: null },
        type: 'feedback', name: name, phone: formattedPhone, email: email, message: message
      };
      applications.push(app);
      persistApps();
      return json(201, { ok: true, publicId: app.publicId, createdAt: at });
    }

    if (pathname === '/api/admin/login' && method === 'POST') {
      var body = readBody(init);
      if (!body.password || String(body.password).length < 1) return json(401, { ok: false, error: 'Введите пароль' });
      var newToken = 'demo-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      return json(200, { ok: true, token: newToken, expiresIn: 43200, meta: metaInfo() });
    }
    if (pathname === '/api/admin/logout' && method === 'POST') return json(200, { ok: true });

    if (pathname.indexOf('/api/admin/') === 0 && !isAdmin) return json(401, { ok: false, error: 'Требуется вход в панель управления' });

    if (pathname === '/api/admin/state' && method === 'GET') {
      return json(200, { ok: true, content: content, applications: applications.slice().sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); }), meta: metaInfo() });
    }
    if (pathname === '/api/admin/content' && method === 'PUT') {
      var cbody = readBody(init);
      if (!cbody.content || Number(cbody.baseVersion) !== (content.version || 1)) {
        return json(409, { ok: false, error: 'Контент уже был изменён. Загружена актуальная версия.', content: content, version: content.version || 1 });
      }
      ensureIds(cbody.content);
      content = cbody.content;
      content.version = Number(cbody.baseVersion) + 1;
      content.updatedAt = nowIso();
      if (!persistContent()) {
        return json(500, { ok: false, error: 'Хранилище браузера переполнено (демо-режим). Нажмите «Сбросить демо-данные» и попробуйте снова.' });
      }
      return json(200, { ok: true, version: content.version, updatedAt: content.updatedAt, content: content });
    }
    if (pathname === '/api/admin/upload' && method === 'POST') {
      var ubody = readBody(init);
      var dataUrl = typeof ubody.dataUrl === 'string' ? ubody.dataUrl : '';
      if (!/^data:image\/(png|jpeg|webp);base64,/.test(dataUrl)) return json(400, { ok: false, error: 'Поддерживаются изображения PNG, JPEG и WebP' });
      return json(200, { ok: true, url: dataUrl, size: dataUrl.length });
    }
    if (pathname === '/api/admin/applications.csv' && method === 'GET') {
      return new Response(buildCsv(), { status: 200, headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="applications-demo.csv"' } });
    }
    var m = /^\/api\/admin\/applications\/([^/]+)$/.exec(pathname);
    if (m) {
      var id = decodeURIComponent(m[1]);
      var app = applications.filter(function (a) { return a.id === id || a.publicId === id; })[0];
      if (!app) return json(404, { ok: false, error: 'Обращение не найдено' });
      if (method === 'PATCH') {
        var pbody = readBody(init);
        if (pbody.status !== undefined) {
          if (!OPTIONS.applicationStatuses.some(function (s) { return s.id === pbody.status; })) return json(400, { ok: false, error: 'Неизвестный статус обращения' });
          if (app.status !== pbody.status) {
            app.status = pbody.status;
            app.updatedAt = nowIso();
            app.statusHistory = app.statusHistory || [];
            app.statusHistory.push({ status: pbody.status, at: app.updatedAt });
          }
        }
        if (pbody.adminNote !== undefined) {
          var note = String(pbody.adminNote || '').trim();
          if (note !== (app.adminNote || '')) { app.adminNote = note; app.updatedAt = nowIso(); }
        }
        persistApps();
        return json(200, { ok: true, application: app });
      }
      if (method === 'DELETE') {
        applications = applications.filter(function (a) { return a.id !== app.id; });
        persistApps();
        return json(200, { ok: true });
      }
    }
    return json(404, { ok: false, error: 'Метод API не найден' });
  }

  window.fetch = function (input, init) {
    var options = init || {};
    var method = String(options.method || 'GET').toUpperCase();
    var rawUrl = typeof input === 'string' ? input : (input && input.url) || '';
    var pathname = rawUrl;
    try { pathname = new URL(rawUrl, location.href).pathname; } catch (e) { /* оставляем как есть */ }
    if (pathname.indexOf('/api/') !== 0) return origFetch(input, init);
    return handleApi(pathname, method, options, input).catch(function (err) {
      return json(500, { ok: false, error: 'Ошибка демо-режима: ' + (err && err.message ? err.message : 'неизвестная ошибка') });
    });
  };

  /* Сброс демо-данных и памятка в админ-панели */
  window.SKK_DEMO_RESET = function () {
    try { localStorage.removeItem(LS_CONTENT); localStorage.removeItem(LS_APPS); } catch (e) { /* ignore */ }
    location.reload();
  };

  function mountDemoBadge() {
    if (!/^\/admin/.test(location.pathname)) return;
    if (document.getElementById('demo-badge')) return;
    var style = document.createElement('style');
    style.textContent = '#demo-badge{position:fixed;left:12px;bottom:12px;z-index:400;background:rgba(11,27,63,.94);color:#dbe7fb;font:500 11px/1.45 Inter,system-ui,sans-serif;padding:8px 11px;border-radius:11px;box-shadow:0 8px 24px rgba(0,0,0,.25);max-width:244px;display:flex;gap:8px;align-items:center}'
      + '#demo-badge b{color:#fff}#demo-badge button{background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:8px;padding:4px 8px;font:inherit;cursor:pointer;white-space:nowrap}#demo-badge button:hover{background:rgba(255,255,255,.24)}'
      + '.ashell .aside__foot{padding-bottom:104px !important}'
      + '@media(max-width:700px){#demo-badge{max-width:200px;font-size:10px;padding:6px 9px}}';
    document.head.appendChild(style);
    var badge = document.createElement('div');
    badge.id = 'demo-badge';
    badge.innerHTML = '<span><b>Демо-режим GitHub Pages.</b> Данные хранятся только в вашем браузере.</span><button type="button" id="demo-reset">Сбросить</button>';
    document.body.appendChild(badge);
    document.getElementById('demo-reset').addEventListener('click', function () { window.SKK_DEMO_RESET(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountDemoBadge);
  else mountDemoBadge();
})();
