/* МАУ СКК «Прогресс» — панель управления (SPA без зависимостей) */
(function () {
  'use strict';

  /* ======================================================================
     Утилиты
     ====================================================================== */
  const ICONS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1Z"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
    building: '<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16"/><path d="M15 9h3a2 2 0 0 1 2 2v10"/><path d="M2 21h20"/><path d="M8 7h3M8 11h3M8 15h3"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    folder: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9L9.9 4.4A2 2 0 0 0 8.2 3.5H4a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2Z"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6M14 11v6"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M9.9 4.2A10.9 10.9 0 0 1 12 4c6.4 0 10 7 10 7a17.6 17.6 0 0 1-2.2 3.2M6.6 6.6A17 17 0 0 0 2 11s3.6 7 10 7a10 10 0 0 0 4.4-1"/><path d="m2 2 20 20"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    upload: '<path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M4 19h16"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
    arrowUp: '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
    arrowDown: '<path d="M12 5v14"/><path d="m6 13 6 6 6-6"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 19h16"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 8.8-8.8M17 6l3 3M14 9l2 2"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'
  };
  const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const pad2 = (n) => String(n).padStart(2, '0');
  const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

  function todayIso() { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
  function parseIso(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '')); return m ? { y: +m[1], m: +m[2], d: +m[3] } : null; }
  function dateRu(iso, withYear) { const p = parseIso(iso); if (!p) return iso || ''; return `${p.d} ${MONTHS_GEN[p.m - 1]}${withYear === false ? '' : ` ${p.y}`}`; }
  function dateShort(iso) { const p = parseIso(iso); return p ? `${pad2(p.d)}.${pad2(p.m)}.${p.y}` : (iso || ''); }
  function fmtDateTime(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()}, ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }
  function timeAgo(iso) {
    const d = new Date(iso); const diff = Date.now() - d.getTime();
    if (Number.isNaN(diff)) return '';
    if (diff < 60000) return 'только что';
    if (diff < 3600000) return `${Math.floor(diff / 60000)} мин назад`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} ч назад`;
    if (diff < 7 * 86400000) return `${Math.floor(diff / 86400000)} дн назад`;
    return dateShort(iso.slice(0, 10));
  }
  function phoneHref(value) { let d = String(value || '').replace(/\D/g, ''); if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1); if (d.length === 10) d = '7' + d; return d.length >= 10 ? `tel:+${d}` : '#'; }

  /* ======================================================================
     Состояние
     ====================================================================== */
  const TOKEN_KEY = 'skk_admin_token';
  const A = {
    token: '',
    content: null, applications: [], meta: null, options: null,
    route: { section: 'dashboard', param: '' },
    editor: null,
    tabs: { pages: 'history', school: 'info' },
    appFilter: { status: 'all', type: 'all', q: '' },
    uploadsBusy: 0,
    confirmResolver: null,
    loginError: '',
    loginBusy: false
  };
  const els = {};

  const statusLabel = (id) => ((A.options && A.options.applicationStatuses.find((s) => s.id === id)) || {}).label || id;
  const objectById = (id) => A.content.objects.find((o) => o.id === id) || null;
  const objectName = (id) => (objectById(id) || {}).name || '';
  const allStatuses = () => (A.options ? A.options.applicationStatuses : []);

  /* ======================================================================
     API
     ====================================================================== */
  async function api(path, opts) {
    const o = opts || {};
    const headers = { Accept: 'application/json' };
    if (o.body !== undefined) headers['Content-Type'] = 'application/json';
    if (A.token) headers.Authorization = 'Bearer ' + A.token;
    let res;
    try {
      res = await fetch(path, { method: o.method || 'GET', headers, body: o.body !== undefined ? JSON.stringify(o.body) : undefined });
    } catch (err) {
      return { ok: false, status: 0, error: 'Нет связи с сервером. Проверьте подключение и попробуйте ещё раз.' };
    }
    let data = {};
    try { data = await res.json(); } catch (err) { data = {}; }
    if (res.status === 401 && path !== '/api/admin/login') {
      handleUnauthorized();
      return { ok: false, status: 401, error: 'Сессия истекла — войдите заново' };
    }
    return Object.assign({ ok: res.ok, status: res.status, error: data.error || (res.ok ? '' : `Ошибка сервера (${res.status})`) }, data);
  }

  function handleUnauthorized() {
    A.token = '';
    try { sessionStorage.removeItem(TOKEN_KEY); } catch (err) { /* ignore */ }
    A.content = null;
    A.editor = null;
    renderLogin();
  }

  /* ======================================================================
     Тосты, подтверждения, индикатор сохранения
     ====================================================================== */
  function toast(message, type) {
    const host = document.getElementById('admin-toasts');
    if (!host) return;
    const el = document.createElement('div');
    el.className = 'atoast' + (type === 'error' ? ' atoast--error' : (type === 'warn' ? ' atoast--warn' : ' atoast--ok'));
    el.innerHTML = icon(type === 'error' ? 'alert' : (type === 'warn' ? 'alert' : 'check')) + `<span>${esc(message)}</span>`;
    host.appendChild(el);
    setTimeout(() => { el.classList.add('is-leaving'); setTimeout(() => el.remove(), 260); }, 4200);
  }

  function confirmDialog(opts) {
    return new Promise((resolve) => {
      A.confirmResolver = resolve;
      const host = document.getElementById('admin-overlays');
      host.innerHTML = `<div class="amodal" data-modal-backdrop>
        <div class="amodal__panel" role="alertdialog" aria-modal="true" aria-labelledby="amodal-title">
          <div class="amodal__icon${opts.danger ? ' amodal__icon--danger' : ''}">${icon(opts.danger ? 'alert' : 'info')}</div>
          <h2 class="amodal__title" id="amodal-title">${esc(opts.title || 'Подтвердите действие')}</h2>
          <p class="amodal__text">${esc(opts.text || '')}</p>
          <div class="amodal__actions">
            <button type="button" class="abtn abtn--ghost" data-modal-cancel>${esc(opts.cancelLabel || 'Отмена')}</button>
            <button type="button" class="abtn ${opts.danger ? 'abtn--danger' : 'abtn--primary'}" data-modal-confirm>${esc(opts.confirmLabel || 'Подтвердить')}</button>
          </div>
        </div>
      </div>`;
      const confirmBtn = host.querySelector('[data-modal-confirm]');
      if (confirmBtn) confirmBtn.focus();
    });
  }
  function closeConfirm(result) {
    const host = document.getElementById('admin-overlays');
    if (host) host.innerHTML = '';
    const resolve = A.confirmResolver;
    A.confirmResolver = null;
    if (resolve) resolve(Boolean(result));
  }

  function markSaving() {
    if (els.saved) { els.saved.textContent = 'Сохранение…'; els.saved.className = 'asaved is-saving'; }
  }
  function markSaved() {
    if (!els.saved) return;
    const d = new Date();
    els.saved.textContent = `Сохранено в ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
    els.saved.className = 'asaved is-ok';
  }

  /* ======================================================================
     Вход
     ====================================================================== */
  function demoHintHtml() {
    const slot = document.getElementById('demo-hint-slot');
    return slot && slot.innerHTML.trim() ? slot.innerHTML : '';
  }

  function renderLogin() {
    if (A.editor) A.editor = null;
    const hint = demoHintHtml();
    document.getElementById('admin-root').innerHTML = `<div class="login">
      <div class="login__bg" aria-hidden="true"><span></span><span></span><span></span></div>
      <div class="login__card">
        <div class="login__logo"><img src="/assets/img/logo.png" width="196" height="74" alt="МАУ СКК «Прогресс»"></div>
        <h1 class="login__title">Панель управления</h1>
        <p class="login__sub">Сайт МАУ СКК «Прогресс» · Глазов</p>
        <form id="login-form" novalidate>
          <div class="afield" data-field="password">
            <label class="alabel" for="login-password">Пароль администратора</label>
            <div class="apass">
              <input class="ainput" id="login-password" name="password" type="password" autocomplete="current-password" placeholder="Введите пароль" autofocus>
              <button type="button" class="apass__toggle" data-login-toggle aria-label="Показать пароль">${icon('eye')}</button>
            </div>
            <div class="aerror" id="login-error">${esc(A.loginError || '')}</div>
          </div>
          <button type="submit" class="abtn abtn--primary abtn--lg abtn--block" id="login-submit">${A.loginBusy ? 'Проверяем…' : 'Войти в панель'} ${A.loginBusy ? '' : icon('arrowRight')}</button>
        </form>
        ${hint}
        <div class="login__foot"><a href="/">${icon('arrowLeft')} Вернуться на сайт</a><span>Защищённый раздел</span></div>
      </div>
    </div>`;
    const form = document.getElementById('login-form');
    form.addEventListener('submit', onLoginSubmit);
    const toggle = document.querySelector('[data-login-toggle]');
    if (toggle) toggle.addEventListener('click', () => {
      const input = document.getElementById('login-password');
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      toggle.innerHTML = icon(show ? 'eyeOff' : 'eye');
      toggle.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
      input.focus();
    });
  }

  async function onLoginSubmit(e) {
    e.preventDefault();
    if (A.loginBusy) return;
    const form = e.currentTarget;
    const input = form.querySelector('#login-password');
    const errEl = form.querySelector('#login-error');
    const btn = form.querySelector('#login-submit');
    const password = input.value;
    if (!password) { errEl.textContent = 'Введите пароль'; input.focus(); return; }
    A.loginBusy = true;
    btn.disabled = true;
    btn.textContent = 'Проверяем…';
    const res = await api('/api/admin/login', { method: 'POST', body: { password } });
    A.loginBusy = false;
    if (!res.ok) {
      btn.disabled = false;
      btn.innerHTML = `Войти в панель ${icon('arrowRight')}`;
      A.loginError = res.error || 'Неверный пароль';
      errEl.textContent = A.loginError;
      input.select();
      return;
    }
    A.loginError = '';
    A.token = res.token;
    try { sessionStorage.setItem(TOKEN_KEY, res.token); } catch (err) { /* ignore */ }
    const loaded = await loadState();
    if (loaded) { renderShell(); renderSection(); }
  }

  async function loadState() {
    const res = await api('/api/admin/state');
    if (!res.ok) {
      if (res.status !== 401) toast(res.error || 'Не удалось загрузить данные', 'error');
      return false;
    }
    A.content = res.content;
    A.applications = res.applications || [];
    A.meta = res.meta;
    A.options = res.meta.options;
    return true;
  }

  async function doLogout() {
    const ok = await confirmDialog({ title: 'Выйти из панели?', text: 'Для продолжения работы потребуется снова ввести пароль.', confirmLabel: 'Выйти' });
    if (!ok) return;
    try { await api('/api/admin/logout', { method: 'POST' }); } catch (err) { /* ignore */ }
    handleUnauthorized();
  }

  /* ======================================================================
     Оболочка
     ====================================================================== */
  const SECTION_TITLES = {
    dashboard: 'Обзор', applications: 'Обращения', news: 'Новости', events: 'Афиша мероприятий', objects: 'Объекты',
    services: 'Услуги и тарифы', schedule: 'Расписание', school: 'Спортивная школа', documents: 'Документы',
    pages: 'Страницы и руководство', settings: 'Настройки сайта'
  };

  function navLink(section, label, iconName, badge) {
    return `<a class="anav__link" href="#/${section}" data-nav="${section}">${icon(iconName)}<span>${esc(label)}</span>${badge ? `<span class="anav__badge" data-badge="${section}">${badge}</span>` : ''}</a>`;
  }

  function renderShell() {
    const newCount = A.applications.filter((a) => a.status === 'new').length;
    document.getElementById('admin-root').innerHTML = `<div class="ashell" id="ashell">
      <aside class="aside" id="aside">
        <div class="aside__brand">
          <div class="aside__logo"><img src="/assets/img/logo.png" width="196" height="74" alt="МАУ СКК «Прогресс»"></div>
          <div class="aside__brandtext"><b>Панель управления</b><span>СКК «Прогресс»</span></div>
          <button type="button" class="aicon aside__close" data-action="close-side" aria-label="Закрыть меню">${icon('x')}</button>
        </div>
        <nav class="anav" aria-label="Разделы панели управления">
          <div class="anav__label">Обзор</div>
          ${navLink('dashboard', 'Обзор', 'grid')}
          ${navLink('applications', 'Обращения', 'inbox', newCount ? `<span class="anav__badge" data-badge="applications">${newCount}</span>` : '')}
          <div class="anav__label">Контент сайта</div>
          ${navLink('news', 'Новости', 'file')}
          ${navLink('events', 'Афиша', 'calendar')}
          ${navLink('objects', 'Объекты', 'building')}
          ${navLink('services', 'Услуги и тарифы', 'tag')}
          ${navLink('schedule', 'Расписание', 'clock')}
          ${navLink('school', 'Спортшкола', 'users')}
          ${navLink('documents', 'Документы', 'folder')}
          <div class="anav__label">Учреждение</div>
          ${navLink('pages', 'Страницы и руководство', 'layers')}
          ${navLink('settings', 'Настройки сайта', 'settings')}
        </nav>
        <div class="aside__foot">
          <a class="aside__site" href="/" target="_blank" rel="noopener">${icon('external')}<span>Открыть сайт</span></a>
          <button type="button" class="aside__logout" data-action="logout">${icon('logout')}<span>Выйти</span></button>
        </div>
      </aside>
      <div class="ascrim" data-action="close-side" hidden></div>
      <div class="amain">
        <header class="atop">
          <button type="button" class="aicon atop__burger" data-action="toggle-side" aria-label="Открыть меню">${icon('menu')}</button>
          <div class="atop__title" id="admin-title">Обзор</div>
          <div class="atop__right">
            <span class="asaved" id="admin-saved"></span>
            <a class="abtn abtn--ghost abtn--sm atop__site" href="/" target="_blank" rel="noopener">${icon('external')}<span>Сайт</span></a>
          </div>
        </header>
        <main class="acontent" id="admin-content" tabindex="-1"></main>
      </div>
    </div>`;
    els.content = document.getElementById('admin-content');
    els.title = document.getElementById('admin-title');
    els.saved = document.getElementById('admin-saved');
    els.shell = document.getElementById('ashell');
    markSaved();
    updateNav();
  }

  function updateNav() {
    const active = A.editor ? (A.editor.back ? A.editor.back.section : A.route.section) : A.route.section;
    document.querySelectorAll('.anav__link').forEach((a) => a.classList.toggle('is-active', a.dataset.nav === active));
    const badge = document.querySelector('[data-badge="applications"]');
    const newCount = A.applications.filter((a) => a.status === 'new').length;
    if (badge) { badge.textContent = newCount; badge.hidden = newCount === 0; }
    const parent = document.querySelector('.anav__link[data-nav="applications"]');
    if (parent) {
      let b = parent.querySelector('.anav__badge');
      if (!b && newCount > 0) { b = document.createElement('span'); b.className = 'anav__badge'; b.dataset.badge = 'applications'; parent.appendChild(b); }
      if (b) { b.textContent = newCount; b.hidden = newCount === 0; }
    }
  }

  function openSide() { if (els.shell) els.shell.classList.add('is-side-open'); const scrim = document.querySelector('.ascrim'); if (scrim) scrim.hidden = false; }
  function closeSide() { if (els.shell) els.shell.classList.remove('is-side-open'); const scrim = document.querySelector('.ascrim'); if (scrim) scrim.hidden = true; }

  function parseRoute() {
    const raw = String(location.hash || '#/dashboard').replace(/^#\/?/, '');
    const parts = raw.split('/');
    const section = parts[0] || 'dashboard';
    let param = parts.slice(1).join('/');
    try { param = decodeURIComponent(param); } catch (err) { /* ignore */ }
    return { section: SECTION_TITLES[section] ? section : 'dashboard', param };
  }

  function renderSection() {
    if (!A.content) return;
    closeSide();
    if (A.editor) { renderEditor(); updateNav(); return; }
    A.route = parseRoute();
    if (A.route.section === 'applications') A.route.param = A.route.param;
    if (els.title) els.title.textContent = SECTION_TITLES[A.route.section] || 'Панель управления';
    const renderers = {
      dashboard: renderDashboard,
      applications: renderApplications,
      news: renderNewsSection,
      events: renderEventsSection,
      objects: renderObjectsSection,
      services: renderServicesSection,
      schedule: renderScheduleSection,
      school: renderSchoolSection,
      documents: renderDocumentsSection,
      pages: renderPagesSection,
      settings: renderSettingsSection
    };
    els.content.innerHTML = (renderers[A.route.section] || renderDashboard)();
    updateNav();
    if (A.route.section === 'applications' && !A.route.param) {
      const search = document.getElementById('app-search');
      if (search) { search.value = A.appFilter.q || ''; }
    }
  }

  /* ======================================================================
     Общие элементы форм
     ====================================================================== */
  function afield(name, label, control, opts) {
    const o = opts || {};
    return `<div class="afield${o.full ? ' afield--full' : ''}" data-field="${esc(name)}">
      <label class="alabel" for="f-${esc(name)}">${esc(label)}${o.req ? ' <i class="areq">*</i>' : ''}</label>
      ${control}
      <div class="aerror"></div>
      ${o.hint ? `<div class="ahint">${o.hint}</div>` : ''}
    </div>`;
  }
  function fText(name, label, value, opts) {
    const o = opts || {};
    return afield(name, label, `<input class="ainput" id="f-${esc(name)}" name="${esc(name)}" type="${o.type || 'text'}" value="${esc(value == null ? '' : value)}"${o.placeholder ? ` placeholder="${esc(o.placeholder)}"` : ''}${o.attrs ? ' ' + o.attrs : ''}${o.list ? ` list="${esc(o.list)}"` : ''}>`, o);
  }
  function fArea(name, label, value, opts) {
    const o = opts || {};
    return afield(name, label, `<textarea class="ainput ainput--area" id="f-${esc(name)}" name="${esc(name)}" rows="${o.rows || 4}"${o.placeholder ? ` placeholder="${esc(o.placeholder)}"` : ''}>${esc(value == null ? '' : value)}</textarea>`, o);
  }
  function fSelect(name, label, value, options, opts) {
    const o = opts || {};
    const optsHtml = options.map((op) => {
      const val = typeof op === 'string' ? op : op.value;
      const lab = typeof op === 'string' ? op : op.label;
      return `<option value="${esc(val)}"${String(val) === String(value) ? ' selected' : ''}>${esc(lab)}</option>`;
    }).join('');
    return afield(name, label, `<select class="ainput" id="f-${esc(name)}" name="${esc(name)}">${optsHtml}</select>`, o);
  }
  function fChecks(name, label, checked, hint) {
    return `<label class="acheck"><input type="checkbox" name="${esc(name)}"${checked ? ' checked' : ''}><span><b>${esc(label)}</b>${hint ? `<small>${esc(hint)}</small>` : ''}</span></label>`;
  }
  function fChecksRow(items) {
    return `<div class="afield afield--full"><div class="achecks">${items.join('')}</div></div>`;
  }
  function fDatalist(id, items) {
    return `<datalist id="${esc(id)}">${(items || []).map((i) => `<option value="${esc(i)}"></option>`).join('')}</datalist>`;
  }
  function fImage(name, label, value, opts) {
    const o = opts || {};
    return `<div class="afield afield--full" data-field="${esc(name)}">
      <label class="alabel" for="f-${esc(name)}">${esc(label)}</label>
      <div class="aimg" data-image-widget data-name="${esc(name)}">
        <div class="aimg__preview">${value ? `<img src="${esc(value)}" alt="">` : `<span class="aimg__empty">${icon('image')}<small>Нет изображения</small></span>`}</div>
        <div class="aimg__controls">
          <input class="ainput" id="f-${esc(name)}" name="${esc(name)}" type="text" value="${esc(value || '')}" placeholder="/uploads/… или https://…" autocomplete="off">
          <div class="aimg__btns">
            <label class="abtn abtn--ghost abtn--sm aimg__upload">${icon('upload')}<span>Загрузить файл</span><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-image-upload hidden></label>
            <button type="button" class="abtn abtn--ghost abtn--sm" data-action="image-clear">${icon('x')}<span>Убрать</span></button>
            <span class="aimg__status" data-image-status></span>
          </div>
        </div>
      </div>
      <div class="aerror"></div>
      ${o.hint ? `<div class="ahint">${o.hint}</div>` : ''}
    </div>`;
  }

  function formAlertHtml() { return '<div class="aform-alert" data-editor-alert role="alert"></div>'; }
  function editorHead(title, sub) {
    return `<div class="asec-head">
      <div><button type="button" class="aback" data-action="editor-cancel">${icon('arrowLeft')} Назад</button><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</div>
    </div>`;
  }
  function editorFooter(saveLabel) {
    return `<div class="aform-foot">
      <button type="submit" class="abtn abtn--primary">${icon('save')} ${esc(saveLabel || 'Сохранить')}</button>
      <button type="button" class="abtn abtn--ghost" data-action="editor-cancel">Отмена</button>
    </div>`;
  }

  function formVal(form, name) { const el = form.querySelector(`[name="${name}"]`); return el ? String(el.value || '').trim() : ''; }
  function formChecked(form, name) { const el = form.querySelector(`[name="${name}"]`); return Boolean(el && el.checked); }
  function formLines(form, name) { return formVal(form, name).split('\n').map((s) => s.trim()).filter(Boolean); }
  function formTags(form, name) { return formVal(form, name).split(/[,\n]/).map((s) => s.trim()).filter(Boolean); }
  function formMulti(form, names) { return names.map((n) => formVal(form, n)).join('\n').trim(); }

  function clearFormErrors(form) {
    form.querySelectorAll('.afield.is-invalid').forEach((f) => f.classList.remove('is-invalid'));
    const alert = form.querySelector('[data-editor-alert]');
    if (alert) { alert.textContent = ''; alert.classList.remove('is-visible'); }
  }
  function setFormError(form, field, message) {
    const wrap = field ? form.querySelector(`[data-field="${field}"]`) : null;
    if (wrap) {
      wrap.classList.add('is-invalid');
      const err = wrap.querySelector('.aerror');
      if (err) err.textContent = message;
    }
    const alert = form.querySelector('[data-editor-alert]');
    if (alert) { alert.textContent = message; alert.classList.add('is-visible'); }
    const focusEl = wrap ? wrap.querySelector('input, textarea, select') : null;
    if (focusEl) focusEl.focus();
  }

  /* ======================================================================
     Сохранение контента
     ====================================================================== */
  async function saveContent(mutator, okMessage) {
    const snapshot = clone(A.content);
    try { mutator(A.content); } catch (err) { toast(err.message || 'Ошибка данных', 'error'); return false; }
    markSaving();
    const res = await api('/api/admin/content', { method: 'PUT', body: { baseVersion: snapshot.version, content: A.content } });
    if (res.ok) {
      A.content = res.content;
      if (A.meta) { A.meta.version = res.version; A.meta.updatedAt = res.updatedAt; }
      markSaved();
      if (okMessage) toast(okMessage);
      return true;
    }
    if (res.status === 409 && res.content) {
      A.content = res.content;
      if (A.meta) { A.meta.version = res.version; A.meta.updatedAt = res.updatedAt; }
      toast('Контент уже изменён в другой вкладке. Загружена свежая версия — проверьте данные и повторите.', 'error');
      A.editor = null;
      renderSection();
      return false;
    }
    A.content = snapshot;
    markSaved();
    toast(res.error || 'Не удалось сохранить изменения', 'error');
    return false;
  }

  /* ======================================================================
     Обзор
     ====================================================================== */
  function statusBadge(status) {
    return `<span class="sbadge sbadge--${esc(status)}">${esc(statusLabel(status))}</span>`;
  }
  function statCard(iconName, label, value, tone, href, hint) {
    const tag = href ? 'a' : 'div';
    return `<${tag} class="astat astat--${tone}"${href ? ` href="${esc(href)}"` : ''}>
      <span class="astat__icon">${icon(iconName)}</span>
      <span class="astat__label">${esc(label)}</span>
      <b class="astat__value">${esc(value)}</b>
      <span class="astat__hint">${esc(hint || '')}</span>
    </${tag}>`;
  }

  function renderDashboard() {
    const c = A.content;
    const newApps = A.applications.filter((a) => a.status === 'new');
    const upcoming = c.events.filter((e) => e.published && (e.dateEnd || e.date) >= todayIso()).sort((a, b) => a.date.localeCompare(b.date));
    const recent = A.applications.slice(0, 5);
    const publishedNews = c.news.filter((n) => n.published).length;
    const telegram = A.meta.telegramConfigured;

    return `${A.meta.defaultPasswordInUse ? `<div class="anotice anotice--warn">${icon('alert')}<div><b>Используется демо-пароль «progress-demo».</b> Перед публикацией сайта создайте файл <code>.env</code> и задайте в нём надёжный <code>ADMIN_PASSWORD</code> — подробности в README.md.</div></div>` : ''}
    <div class="astats">
      ${statCard('inbox', 'Новые обращения', newApps.length, 'cyan', '#/applications', newApps.length ? 'Ждут ответа' : 'Все обработаны')}
      ${statCard('folder', 'Всего обращений', A.applications.length, 'navy', '#/applications', 'За всё время работы сайта')}
      ${statCard('file', 'Новости', `${publishedNews} / ${c.news.length}`, 'green', '#/news', 'Опубликовано / всего')}
      ${statCard('calendar', 'Ближайшие события', upcoming.length, 'gold', '#/events', 'Опубликованы в афише')}
    </div>
    <div class="agrid-2">
      <section class="acard">
        <div class="acard__head">
          <div><h2>Последние обращения</h2><p>Свежие сообщения из формы обратной связи</p></div>
          <a class="abtn abtn--ghost abtn--sm" href="#/applications">Все обращения ${icon('arrowRight')}</a>
        </div>
        ${recent.length ? `<div class="applist">${recent.map((a) => `<a class="approw" href="#/applications/${esc(a.publicId)}">
            ${statusBadge(a.status)}
            <div class="approw__main"><b>${esc(a.name)}</b><span>${esc(a.message ? (a.message.length > 90 ? a.message.slice(0, 90) + '…' : a.message) : a.phone)}</span></div>
            <div class="approw__side"><span>${esc(a.publicId)}</span><small>${esc(timeAgo(a.createdAt))}</small></div>
          </a>`).join('')}</div>` : `<div class="aempty"><div class="aempty__icon">${icon('inbox')}</div><b>Обращений пока нет</b><p>Как только посетитель отправит сообщение через форму обратной связи на странице «Контакты», оно появится здесь${telegram ? ' и придёт в Telegram' : ''}.</p></div>`}
      </section>
      <div class="astack">
        <section class="acard">
          <div class="acard__head"><div><h2>Быстрые действия</h2></div></div>
          <div class="aquick">
            <button type="button" class="aquick__item" data-action="quick-new" data-type="news">${icon('file')}<span>Добавить новость</span></button>
            <button type="button" class="aquick__item" data-action="quick-new" data-type="events">${icon('calendar')}<span>Добавить событие</span></button>
            <button type="button" class="aquick__item" data-action="quick-new" data-type="services">${icon('tag')}<span>Добавить услугу</span></button>
            <button type="button" class="aquick__item" data-action="quick-new" data-type="schedule">${icon('clock')}<span>Добавить в расписание</span></button>
          </div>
        </section>
        <section class="acard">
          <div class="acard__head"><div><h2>Ближайшие события</h2><p>${upcoming.length ? 'Опубликованы в афише' : 'Нет опубликованных событий'}</p></div><a class="abtn abtn--ghost abtn--sm" href="#/events">Афиша ${icon('arrowRight')}</a></div>
          ${upcoming.length ? `<div class="aminilist">${upcoming.slice(0, 4).map((e) => `<div class="aminilist__item"><span class="adate"><b>${esc((parseIso(e.date) || {}).d || '')}</b><small>${esc(MONTHS_SHORT[((parseIso(e.date) || {}).m || 1) - 1])}</small></span><div><b>${esc(e.title)}</b><small>${esc(objectName(e.objectId) || '—')}${e.time ? ' · ' + esc(e.time) : ''}</small></div></div>`).join('')}</div>` : '<div class="aempty aempty--sm"><b>Событий нет</b><p>Добавьте событие в разделе «Афиша».</p></div>'}
        </section>
        <section class="acard acard--soft">
          <div class="acard__head"><div><h2>Состояние сайта</h2></div></div>
          <div class="ainfo-rows">
            <div><span>${icon('inbox')} Уведомления в Telegram</span><b>${telegram ? 'Настроены' : 'Не настроены'}</b></div>
            <div><span>${icon('layers')} Версия контента</span><b>v${esc(A.content.version)}</b></div>
            <div><span>${icon('clock')} Обновлён</span><b>${esc(fmtDateTime(A.content.updatedAt))}</b></div>
            <div><span>${icon('eye')} Объектов · услуг · новостей · событий</span><b>${c.objects.length} · ${c.services.length} · ${c.news.length} · ${c.events.length}</b></div>
          </div>
        </section>
      </div>
    </div>`;
  }

  /* ======================================================================
     Заявки
     ====================================================================== */
  function filteredApplications() {
    const f = A.appFilter;
    const q = f.q.trim().toLowerCase();
    return A.applications.filter((a) => {
      if (f.status !== 'all' && a.status !== f.status) return false;
      if (f.type !== 'all' && a.type !== f.type) return false;
      if (q) {
        const hay = [a.publicId, a.name, a.phone, a.email, a.objectName, a.serviceTitle, a.eventTitle, a.subject, a.message, a.comment].filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function appListHtml() {
    const list = filteredApplications();
    if (!list.length) {
      return `<div class="aempty"><div class="aempty__icon">${icon('inbox')}</div><b>Ничего не найдено</b><p>${A.applications.length ? 'Попробуйте изменить фильтр или поисковый запрос.' : 'Сообщения с сайта будут появляться здесь.'}</p></div>`;
    }
    return `<div class="applist">${list.map((a) => `<a class="approw approw--full" href="#/applications/${esc(a.publicId)}">
      ${statusBadge(a.status)}
      <div class="approw__main">
        <b>${esc(a.name)}</b>
        <span>${esc(a.phone)}${a.email ? ' · ' + esc(a.email) : ''}</span>
        <span class="approw__what">${esc(a.message || 'Без текста сообщения')}</span>
      </div>
      <div class="approw__side"><span>${esc(a.publicId)}</span><small>${esc(fmtDateTime(a.createdAt))}</small></div>
      <span class="approw__go">${icon('arrowRight')}</span>
    </a>`).join('')}</div>`;
  }

  function renderApplications() {
    if (A.route.param) return renderApplicationDetail(A.route.param);
    const total = A.applications.length;
    const counts = { all: total };
    allStatuses().forEach((s) => { counts[s.id] = A.applications.filter((a) => a.status === s.id).length; });
    const f = A.appFilter;
    return `<div class="asec-head">
        <div><h1>Обращения</h1><p>Сообщения из формы обратной связи на странице «Контакты». Всего: ${total}.</p></div>
        <div class="asec-actions"><button type="button" class="abtn abtn--ghost" data-action="export-csv">${icon('download')} Экспорт CSV</button></div>
      </div>
      <section class="acard acard--table">
        <div class="afilters">
          <div class="achips">
            <button type="button" class="achip${f.status === 'all' ? ' is-active' : ''}" data-action="app-status" data-value="all">Все<span>${counts.all}</span></button>
            ${allStatuses().map((s) => `<button type="button" class="achip${f.status === s.id ? ' is-active' : ''}" data-action="app-status" data-value="${esc(s.id)}">${esc(s.label)}<span>${counts[s.id] || 0}</span></button>`).join('')}
          </div>
          <div class="afilters__right">
            <div class="asearch">${icon('search')}<input class="ainput ainput--sm" id="app-search" type="search" placeholder="Имя, телефон, номер…" value="${esc(f.q)}" aria-label="Поиск по обращениям"></div>
          </div>
        </div>
        <div id="app-list">${appListHtml()}</div>
      </section>`;
  }

  function refreshAppList() {
    const host = document.getElementById('app-list');
    if (host) host.innerHTML = appListHtml();
  }

  function renderApplicationDetail(id) {
    const app = A.applications.find((a) => a.id === id || a.publicId === id);
    if (!app) {
      return `${editorHead('Обращение не найдено', 'Возможно, оно было удалено.')}<a class="abtn abtn--primary" href="#/applications">${icon('arrowLeft')} К списку обращений</a>`;
    }
    const rows = [
      ['Имя', esc(app.name)],
      ['Телефон', `<a href="${esc(phoneHref(app.phone))}">${esc(app.phone)}</a>`],
      app.email ? ['E-mail', `<a href="mailto:${esc(app.email)}">${esc(app.email)}</a>`] : null,
      ['Сообщение', esc(app.message || '—')],
      ['Номер обращения', esc(app.publicId)],
      ['Создано', esc(fmtDateTime(app.createdAt))],
      ['Источник', 'Форма обратной связи на сайте']
    ].filter(Boolean);
    const history = (app.statusHistory || []).slice().reverse();
    const tg = (app.notification || {}).telegram;
    const tgText = tg === 'sent' ? 'Отправлено в Telegram' : tg === 'failed' ? `Ошибка отправки${app.notification.error ? ': ' + app.notification.error : ''}` : 'Telegram не настроен — уведомление не отправлялось';
    return `<a class="aback" href="#/applications">${icon('arrowLeft')} Все обращения</a>
      <div class="asec-head">
        <div>
          <h1>Обращение ${esc(app.publicId)} <span class="sbadge sbadge--${esc(app.status)}">${esc(statusLabel(app.status))}</span></h1>
          <p>Сообщение с сайта · создано ${esc(fmtDateTime(app.createdAt))}</p>
        </div>
        <div class="asec-actions">
          <a class="abtn abtn--primary" href="${esc(phoneHref(app.phone))}">${icon('phone')} Позвонить</a>
          <button type="button" class="abtn abtn--ghost abtn--danger-ghost" data-action="app-delete" data-id="${esc(app.id)}">${icon('trash')} Удалить</button>
        </div>
      </div>
      <div class="agrid-2">
        <section class="acard">
          <div class="acard__head"><div><h2>Данные обращения</h2><p>Всё, что указал посетитель на сайте</p></div></div>
          <dl class="adl">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        </section>
        <div class="astack">
          <section class="acard">
            <div class="acard__head"><div><h2>Статус обращения</h2><p>Отметьте этап работы с сообщением</p></div></div>
            <div class="astatus-opts">
              ${allStatuses().map((s) => `<button type="button" class="astatus-btn astatus-btn--${esc(s.id)}${app.status === s.id ? ' is-active' : ''}" data-action="app-set-status" data-status="${esc(s.id)}" data-id="${esc(app.id)}">${icon(app.status === s.id ? 'check' : 'clock')}<span>${esc(s.label)}</span></button>`).join('')}
            </div>
            <div class="ahistory">
              <div class="ahistory__title">История изменений</div>
              ${history.map((h) => `<div class="ahistory__row"><span class="sbadge sbadge--${esc(h.status)}">${esc(statusLabel(h.status))}</span><small>${esc(fmtDateTime(h.at))}</small></div>`).join('')}
            </div>
          </section>
          <section class="acard">
            <div class="acard__head"><div><h2>Заметка администратора</h2><p>Видна только сотрудникам в панели управления</p></div></div>
            <textarea class="ainput ainput--area" id="app-note" rows="4" placeholder="Например: ответили по телефону, вопрос решён">${esc(app.adminNote || '')}</textarea>
            <div class="acard__foot"><button type="button" class="abtn abtn--primary abtn--sm" data-action="app-save-note" data-id="${esc(app.id)}">${icon('save')} Сохранить заметку</button></div>
          </section>
          <section class="acard acard--soft">
            <div class="acard__head"><div><h2>Уведомления</h2></div></div>
            <div class="ainfo-rows"><div><span>${icon('inbox')} Telegram</span><b>${esc(tgText)}</b></div></div>
          </section>
        </div>
      </div>`;
  }

  async function patchApplication(id, patch, okMessage) {
    const res = await api(`/api/admin/applications/${encodeURIComponent(id)}`, { method: 'PATCH', body: patch });
    if (!res.ok) { toast(res.error || 'Не удалось обновить обращение', 'error'); return false; }
    const idx = A.applications.findIndex((a) => a.id === res.application.id);
    if (idx >= 0) A.applications[idx] = res.application;
    updateNav();
    if (okMessage) toast(okMessage);
    return true;
  }

  async function exportCsv() {
    try {
      const res = await fetch('/api/admin/applications.csv', { headers: { Authorization: 'Bearer ' + A.token } });
      if (res.status === 401) { handleUnauthorized(); return; }
      if (!res.ok) throw new Error('bad status');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `applications-${todayIso()}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast('Файл CSV с обращениями скачан');
    } catch (err) {
      toast('Не удалось выгрузить CSV. Попробуйте ещё раз.', 'error');
    }
  }

  /* ======================================================================
     Списки и общий рендер строк
     ====================================================================== */
  function secHead(title, desc, addType, addLabel, extra) {
    return `<div class="asec-head">
      <div><h1>${esc(title)}</h1>${desc ? `<p>${esc(desc)}</p>` : ''}</div>
      <div class="asec-actions">
        ${extra || ''}
        ${addType ? `<button type="button" class="abtn abtn--primary" data-action="quick-new" data-type="${esc(addType)}">${icon('plus')} ${esc(addLabel || 'Добавить')}</button>` : ''}
      </div>
    </div>`;
  }
  function itemRow(o) {
    return `<div class="aitem">
      ${o.thumb || ''}
      <div class="aitem__main">
        <div class="aitem__title">${o.title}</div>
        ${o.meta ? `<div class="aitem__meta">${o.meta}</div>` : ''}
      </div>
      ${o.badges ? `<div class="aitem__badges">${o.badges}</div>` : ''}
      <div class="aitem__actions">
        ${o.order || ''}
        <button type="button" class="aicon" data-action="item-edit" data-type="${esc(o.type)}" data-id="${esc(o.id)}" title="Редактировать" aria-label="Редактировать: ${esc(o.plainTitle || '')}">${icon('edit')}</button>
        <button type="button" class="aicon aicon--danger" data-action="item-delete" data-type="${esc(o.type)}" data-id="${esc(o.id)}" title="Удалить" aria-label="Удалить: ${esc(o.plainTitle || '')}">${icon('trash')}</button>
      </div>
    </div>`;
  }
  function thumbImg(src, fallbackIcon) {
    return `<div class="athumb">${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : icon(fallbackIcon || 'image')}</div>`;
  }
  function pill(text, tone) { return `<span class="apill${tone ? ' apill--' + tone : ''}">${esc(text)}</span>`; }
  function orderBtns(type, id, index, total) {
    return `<span class="aorder">
      <button type="button" class="aicon aicon--sm" data-action="item-move" data-dir="-1" data-type="${esc(type)}" data-id="${esc(id)}"${index === 0 ? ' disabled' : ''} title="Выше" aria-label="Переместить выше">${icon('arrowUp')}</button>
      <button type="button" class="aicon aicon--sm" data-action="item-move" data-dir="1" data-type="${esc(type)}" data-id="${esc(id)}"${index === total - 1 ? ' disabled' : ''} title="Ниже" aria-label="Переместить ниже">${icon('arrowDown')}</button>
    </span>`;
  }
  function simpleEmpty(title, text, addType, addLabel) {
    return `<div class="aempty"><div class="aempty__icon">${icon('plus')}</div><b>${esc(title)}</b><p>${esc(text || '')}</p>${addType ? `<button type="button" class="abtn abtn--primary abtn--sm" data-action="quick-new" data-type="${esc(addType)}">${icon('plus')} ${esc(addLabel || 'Добавить')}</button>` : ''}</div>`;
  }

  /* ======================================================================
     Раздел «Новости»
     ====================================================================== */
  function renderNewsSection() {
    const items = A.content.news;
    return `${secHead('Новости', 'Публикации на сайте: итоги соревнований, объявления, новости учреждения. Черновики скрыты с сайта.', 'news', 'Добавить новость')}
      <section class="acard acard--table">
        ${items.length ? `<div class="alist">${items.map((n) => itemRow({
          type: 'news', id: n.id, thumb: thumbImg(n.image, 'file'),
          title: esc(n.title),
          plainTitle: n.title,
          meta: `${esc(dateShort(n.date))}${n.category ? ' · ' + esc(n.category) : ''} · ${esc((n.body || '').length)} символов`,
          badges: [n.published ? pill('Опубликовано', 'green') : pill('Черновик', 'gray'), n.pinned ? pill('Закреплено', 'red') : ''].join('')
        })).join('')}</div>` : simpleEmpty('Новостей пока нет', 'Добавьте первую новость — она сразу появится на сайте (если включена публикация).', 'news', 'Добавить новость')}
      </section>`;
  }

  /* ======================================================================
     Раздел «Афиша»
     ====================================================================== */
  function renderEventsSection() {
    const items = A.content.events.slice().sort((a, b) => b.date.localeCompare(a.date));
    return `${secHead('Афиша мероприятий', 'События комплекса: массовые катания, соревнования, праздники и концерты. Прошедшие события остаются в архиве.', 'event', 'Добавить событие')}
      <section class="acard acard--table">
        ${items.length ? `<div class="alist">${items.map((e) => {
          const past = (e.dateEnd || e.date) < todayIso();
          return itemRow({
            type: 'event', id: e.id, thumb: thumbImg(e.image, 'calendar'), title: esc(e.title), plainTitle: e.title,
            meta: `${esc(dateRu(e.date))}${e.dateEnd ? ' — ' + esc(dateRu(e.dateEnd)) : ''}${e.time ? ', ' + esc(e.time) : ''} · ${esc(objectName(e.objectId) || 'Объект не указан')}${e.price ? ' · ' + esc(e.price) : ''}`,
            badges: [e.published ? pill('Опубликовано', 'green') : pill('Черновик', 'gray'), e.featured ? pill('В подборке', 'cyan') : '', past ? pill('Прошло', 'gray') : ''].join('')
          });
        }).join('')}</div>` : simpleEmpty('Событий пока нет', 'Добавьте первое событие в афишу.', 'event', 'Добавить событие')}
      </section>`;
  }

  /* ======================================================================
     Раздел «Объекты»
     ====================================================================== */
  function renderObjectsSection() {
    const items = A.content.objects;
    return `${secHead('Наши объекты', 'Карточки спортивных объектов. Первый объект в списке показывается на главной странице большой карточкой — меняйте порядок стрелками.', 'object', 'Добавить объект')}
      <section class="acard acard--table">
        ${items.length ? `<div class="alist">${items.map((o, i) => itemRow({
          type: 'object', id: o.id, thumb: thumbImg(o.image, 'building'), title: esc(o.name), plainTitle: o.name,
          meta: `${esc(o.category || 'Категория не указана')} · ${esc(o.address || 'адрес не указан')} · услуг: ${A.content.services.filter((s) => s.objectId === o.id).length} · занятий: ${A.content.schedule.filter((s) => s.objectId === o.id).length}`,
          badges: [i === 0 ? pill('Главная карточка', 'cyan') : '', o.popular ? pill('Популярный', 'gold') : ''].join(''),
          order: orderBtns('objects', o.id, i, items.length)
        })).join('')}</div>` : simpleEmpty('Объектов пока нет', 'Добавьте спортивный объект.', 'object', 'Добавить объект')}
      </section>`;
  }

  /* ======================================================================
     Раздел «Услуги»
     ====================================================================== */
  function renderServicesSection() {
    const items = A.content.services;
    return `${secHead('Услуги и тарифы', 'Карточки услуг с ценами: показываются на главной и на странице «Услуги». Порядок можно менять стрелками.', 'service', 'Добавить услугу')}
      <section class="acard acard--table">
        ${items.length ? `<div class="alist">${items.map((sv, i) => itemRow({
          type: 'service', id: sv.id, thumb: thumbImg(sv.image, 'tag'), title: esc(sv.title), plainTitle: sv.title,
          meta: `${esc(sv.category || 'Без категории')} · ${esc(objectName(sv.objectId) || 'объект не указан')} · ${esc(sv.price || 'цена не указана')}${sv.unit ? ' ' + esc(sv.unit) : ''} · пунктов: ${sv.details.length}`,
          badges: sv.badge ? pill(sv.badge, 'red') : '',
          order: orderBtns('services', sv.id, i, items.length)
        })).join('')}</div>` : simpleEmpty('Услуг пока нет', 'Добавьте первую услугу с тарифом.', 'service', 'Добавить услугу')}
      </section>`;
  }

  /* ======================================================================
     Раздел «Расписание»
     ====================================================================== */
  function renderScheduleSection() {
    const items = A.content.schedule.slice().sort((a, b) => a.day - b.day || a.start.localeCompare(b.start));
    return `${secHead('Расписание занятий', 'Еженедельное расписание: массовые катания, свободное плавание, секции и спортивная школа. Отображается на сайте в разделе «Расписание» и в карточках объектов.', 'schedule', 'Добавить занятие')}
      <section class="acard acard--table">
        ${items.length ? `<div class="alist">${items.map((e) => itemRow({
          type: 'schedule', id: e.id, thumb: `<div class="athumb athumb--day"><b>${esc(((A.options.days.find((d) => d.id === e.day)) || {}).short || '—')}</b><small>${esc(e.start)}</small></div>`,
          title: `${esc(e.start)}–${esc(e.end)} · ${esc(e.title)}`, plainTitle: e.title,
          meta: `${esc(((A.options.days.find((d) => d.id === e.day)) || {}).label || '')} · ${esc(objectName(e.objectId) || 'объект не указан')}${e.audience ? ' · ' + esc(e.audience) : ''}${e.note ? ' · ' + esc(e.note) : ''}`
        })).join('')}</div>` : simpleEmpty('Расписание пустое', 'Добавьте первое занятие или сеанс.', 'schedule', 'Добавить занятие')}
      </section>`;
  }

  /* ======================================================================
     Раздел «Документы»
     ====================================================================== */
  function renderDocumentsSection() {
    const items = A.content.documents;
    return `${secHead('Документы', 'Официальные документы учреждения и спортивной школы. Ссылки открываются в новой вкладке; можно указать внешний адрес или загруженный файл.', 'document', 'Добавить документ')}
      <section class="acard acard--table">
        ${items.length ? `<div class="alist">${items.map((d) => itemRow({
          type: 'document', id: d.id, thumb: `<div class="athumb athumb--doc">${icon('file')}</div>`, title: esc(d.title), plainTitle: d.title,
          meta: `${d.scope === 'school' ? 'Спортивная школа' : 'Учреждение'} · ${esc(d.category || 'без категории')}${d.date ? ' · ' + esc(d.date) : ''}${d.size ? ' · ' + esc(d.size) : ''} · ${d.url ? 'ссылка указана' : '<b style="color:#b8141d">ссылка не указана</b>'}`,
          badges: pill(d.scope === 'school' ? 'Школа' : 'Учреждение', d.scope === 'school' ? 'red' : 'cyan')
        })).join('')}</div>` : simpleEmpty('Документов пока нет', 'Добавьте первый документ.', 'document', 'Добавить документ')}
      </section>`;
  }

  /* ======================================================================
     Раздел «Спортшкола»
     ====================================================================== */
  function atabs(tabs, active, group) {
    return `<div class="atabs" role="tablist">${tabs.map((t) => `<button type="button" role="tab" aria-selected="${t.id === active}" class="atab${t.id === active ? ' is-active' : ''}" data-action="set-tab" data-group="${esc(group)}" data-tab="${esc(t.id)}">${esc(t.label)}${t.count != null ? `<span>${t.count}</span>` : ''}</button>`).join('')}</div>`;
  }

  function renderSchoolSection() {
    const sc = A.content.school;
    const tab = A.tabs.school || 'info';
    const tabs = atabs([{ id: 'info', label: 'Основные сведения' }, { id: 'coaches', label: 'Тренеры', count: sc.coaches.length }], tab, 'school');
    if (tab === 'coaches') {
      return `${secHead('Спортивная школа', 'Тренеры-преподаватели: показываются на странице «Спортивная школа» и на главной.', 'coach', 'Добавить тренера')}
        ${tabs}
        <section class="acard acard--table">
          ${sc.coaches.length ? `<div class="alist">${sc.coaches.map((co) => itemRow({
            type: 'coach', id: co.id, thumb: thumbImg(co.photo, 'users'), title: esc(co.name), plainTitle: co.name,
            meta: `${esc(co.role || 'должность не указана')}${co.groups ? ' · ' + esc(co.groups) : ''}${co.experience ? ' · ' + esc(co.experience) : ''}`
          })).join('')}</div>` : simpleEmpty('Тренеров пока нет', 'Добавьте первого тренера-преподавателя.', 'coach', 'Добавить тренера')}
        </section>`;
    }
    return `${secHead('Спортивная школа', 'Сведения о школе: показываются в карточках на странице «Спортивная школа».')}
      ${tabs}
      <form class="acard aform" data-inline="school-info" novalidate>
        <div class="acard__head"><div><h2>Основные сведения</h2><p>Программы, правила приёма и антидопинговые материалы редактируются обычным текстом</p></div></div>
        ${formAlertHtml()}
        <div class="aform-grid">
          ${fText('title', 'Название школы', sc.title, { full: true, req: true })}
          ${fArea('lead', 'Краткое описание (лид)', sc.lead, { full: true, rows: 2 })}
          ${fText('founder', 'Учредитель', sc.founder, { full: true })}
          ${fText('founded', 'Дата создания', sc.founded, { placeholder: '01.09.2014' })}
          ${fText('students', 'Количество учащихся', sc.students)}
          ${fText('address', 'Адрес', sc.address, { full: true })}
          ${fText('form', 'Форма обучения', sc.form)}
          ${fText('language', 'Язык обучения', sc.language)}
          ${fText('head', 'Руководитель школы', sc.head)}
          ${fText('headPhone', 'Телефон руководителя', sc.headPhone)}
          ${fText('email', 'E-mail', sc.email, { type: 'email' })}
          ${fArea('programs', 'Программы обучения (по одной на строке)', sc.programs.join('\n'), { full: true, rows: 3 })}
          ${fArea('about', 'О школе', sc.about, { full: true, rows: 6, hint: 'Разметка: «## Заголовок», строки «- пункт», **жирный**. Каждая строка — абзац.' })}
          ${fArea('admission', 'Как поступить (блок «Как поступить»)', sc.admission, { full: true, rows: 6 })}
          ${fArea('antidoping', 'Антидопинг', sc.antidoping, { full: true, rows: 8 })}
        </div>
        <div class="aform-foot"><button type="submit" class="abtn abtn--primary">${icon('save')} Сохранить изменения</button></div>
      </form>`;
  }

  /* ======================================================================
     Раздел «Страницы и руководство»
     ====================================================================== */
  function renderPagesSection() {
    const c = A.content;
    const tab = A.tabs.pages || 'history';
    const tabs = atabs([
      { id: 'history', label: 'История' },
      { id: 'leadership', label: 'Руководство', count: c.leadership.length },
      { id: 'terrorism', label: 'Терроризм' },
      { id: 'corruption', label: 'Коррупция' },
      { id: 'faq', label: 'Вопросы и ответы', count: c.faq.length }
    ], tab, 'pages');

    if (tab === 'leadership') {
      return `${secHead('Страницы и руководство', 'Руководство показывается на страницах «Об учреждении» и «Контакты».', 'leader', 'Добавить руководителя')}
        ${tabs}
        <section class="acard acard--table">${c.leadership.length ? `<div class="alist">${c.leadership.map((p) => itemRow({
          type: 'leader', id: p.id, thumb: `<div class="athumb athumb--letter">${esc((p.name || '—').slice(0, 1))}</div>`, title: esc(p.name), plainTitle: p.name,
          meta: `${esc(p.role || 'должность не указана')}${p.phone ? ' · ' + esc(p.phone) : ''}${p.email ? ' · ' + esc(p.email) : ''}`
        })).join('')}</div>` : simpleEmpty('Руководство не заполнено', 'Добавьте первого руководителя или сотрудника.', 'leader', 'Добавить руководителя')}</section>`;
    }
    if (tab === 'faq') {
      return `${secHead('Страницы и руководство', 'Частые вопросы показываются на странице «Онлайн-запись».', 'faq', 'Добавить вопрос')}
        ${tabs}
        <section class="acard acard--table">${c.faq.length ? `<div class="alist">${c.faq.map((f) => itemRow({
          type: 'faq', id: f.id, thumb: `<div class="athumb athumb--letter">?</div>`, title: esc(f.q), plainTitle: f.q, meta: esc(f.a.length > 140 ? f.a.slice(0, 140) + '…' : f.a)
        })).join('')}</div>` : simpleEmpty('Вопросов пока нет', 'Добавьте первый вопрос и ответ.', 'faq', 'Добавить вопрос')}</section>`;
    }
    if (tab === 'terrorism' || tab === 'corruption') {
      const page = c.pages[tab];
      const heading = tab === 'terrorism' ? 'Противодействие терроризму' : 'Противодействие коррупции';
      return `${secHead('Страницы и руководство', 'Информационные страницы для посетителей сайта.', null)}
        ${tabs}
        <form class="acard aform" data-inline="page-${tab}" novalidate>
          <div class="acard__head"><div><h2>${esc(heading)}</h2><p>Страница доступна по адресу <code>/${tab}</code></p></div></div>
          ${formAlertHtml()}
          <div class="aform-grid">
            ${fText('title', 'Заголовок страницы', page.title, { full: true, req: true })}
            ${fArea('lead', 'Краткое описание', page.lead, { full: true, rows: 2 })}
            ${fArea('body', 'Текст страницы', page.body, { full: true, rows: 18, hint: 'Разметка: «## Заголовок», строки «- пункт», **жирный**. Каждая строка — абзац.' })}
          </div>
          <div class="aform-foot"><button type="submit" class="abtn abtn--primary">${icon('save')} Сохранить страницу</button></div>
        </form>`;
    }
    const a = c.about;
    return `${secHead('Страницы и руководство', 'История учреждения и ключевые даты на странице «Об учреждении».')}
      ${tabs}
      <form class="acard aform" data-inline="pages-history" novalidate>
        <div class="acard__head"><div><h2>История учреждения</h2><p>Текст и хронология показываются в разделе «Об учреждении»</p></div></div>
        ${formAlertHtml()}
        <div class="aform-grid">
          ${fArea('lead', 'Краткое описание', a.lead, { full: true, rows: 2 })}
          ${fArea('history', 'Текст истории', a.history, { full: true, rows: 16, hint: 'Разметка: «## Заголовок», строки «- пункт», **жирный**. Каждая строка — абзац.' })}
        </div>
        <div class="aform-foot"><button type="submit" class="abtn abtn--primary">${icon('save')} Сохранить текст</button></div>
      </form>
      <section class="acard acard--table" style="margin-top:1rem">
        <div class="acard__head acard__head--pad"><div><h2>Хронология</h2><p>Ключевые даты в истории учреждения</p></div><button type="button" class="abtn abtn--primary abtn--sm" data-action="quick-new" data-type="timeline">${icon('plus')} Добавить событие</button></div>
        ${a.timeline.length ? `<div class="alist">${a.timeline.map((t) => itemRow({
          type: 'timeline', id: t.id, thumb: `<div class="athumb athumb--day"><b>${esc((t.year || '').slice(0, 8))}</b></div>`, title: esc(t.title), plainTitle: t.title, meta: `${esc(t.year)} · ${esc(t.text)}`
        })).join('')}</div>` : simpleEmpty('Хронология пуста', 'Добавьте ключевые даты: год, событие и короткое описание.', 'timeline', 'Добавить событие')}
      </section>`;
  }

  /* ======================================================================
     Раздел «Настройки сайта»
     ====================================================================== */
  function renderSettingsSection() {
    const s = A.content.settings;
    const h = s.hero || {};
    const slides = h.slides || [];
    const stats = s.stats || [];
    const links = s.links || [];
    return `${secHead('Настройки сайта', 'Общие сведения, главный экран, показатели и служебные функции. Изменения сразу отображаются на сайте после сохранения.')}
      <div class="astack">
        <form class="acard aform" data-inline="settings-main" novalidate>
          <div class="acard__head"><div><h2>Основные сведения</h2><p>Шапка, подвал, контакты и служебные подписи</p></div></div>
          ${formAlertHtml()}
          <div class="aform-grid">
            ${fText('name', 'Краткое название', s.name, { req: true })}
            ${fText('shortName', 'Сокращённое название', s.shortName)}
            ${fText('fullName', 'Полное наименование', s.fullName, { full: true })}
            ${fText('udmurtName', 'Название на удмуртском языке', s.udmurtName, { full: true })}
            ${fText('city', 'Город', s.city)}
            ${fText('foundedYear', 'Год основания', s.foundedYear)}
            ${fText('phone', 'Основной телефон', s.phone, { req: true })}
            ${fText('phone2', 'Дополнительный телефон', s.phone2)}
            ${fText('phone2Label', 'Подпись к доп. телефону', s.phone2Label)}
            ${fText('email', 'E-mail', s.email, { type: 'email' })}
            ${fText('address', 'Полный адрес', s.address, { full: true })}
            ${fText('addressShort', 'Короткий адрес', s.addressShort)}
            ${fText('hours', 'Режим работы', s.hours)}
            ${fText('vk', 'Ссылка на «ВКонтакте»', s.vk, { type: 'url', attrs: 'placeholder="https://vk.com/…"' })}
            ${fArea('bookingNote', 'Примечание под формами', s.bookingNote, { full: true, rows: 2, hint: 'Показывается под формой онлайн-записи и в сообщении об успешной отправке.' })}
            ${fText('ticker', 'Строка-бегущая на главной', s.ticker, { full: true, hint: 'Пункты разделяйте символом «·». Показывается под главным экраном.' })}
          </div>
          <div class="aform-foot"><button type="submit" class="abtn abtn--primary">${icon('save')} Сохранить сведения</button></div>
        </form>

        <form class="acard aform" data-inline="settings-hero" novalidate>
          <div class="acard__head"><div><h2>Главный экран</h2><p>Заголовок и текст первого экрана сайта</p></div></div>
          ${formAlertHtml()}
          <div class="aform-grid">
            ${fText('eyebrow', 'Надзаголовок (плашка)', h.eyebrow, { full: true })}
            ${fText('title', 'Заголовок H1', h.title, { req: true })}
            ${fText('titleAccent', 'Продолжение заголовка (голубым)', h.titleAccent)}
            ${fArea('text', 'Текст под заголовком', h.text, { full: true, rows: 3 })}
          </div>
          <div class="aform-foot"><button type="submit" class="abtn abtn--primary">${icon('save')} Сохранить главный экран</button></div>
        </form>

        <section class="acard acard--table">
          <div class="acard__head acard__head--pad"><div><h2>Слайды главного экрана</h2><p>Фотографии, которые сменяют друг друга на первом экране. Рекомендуется 3–5 слайдов 4:3.</p></div><button type="button" class="abtn abtn--primary abtn--sm" data-action="quick-new" data-type="slide">${icon('plus')} Добавить слайд</button></div>
          ${slides.length ? `<div class="alist">${slides.map((sl, i) => itemRow({
            type: 'slide', id: String(i), thumb: thumbImg(sl.image, 'image'), title: esc(sl.label || 'Без подписи'), plainTitle: sl.label || 'Слайд',
            meta: `${esc(objectName(sl.objectId) || 'Объект не выбран')} · ${esc(sl.image)}`
          })).join('')}</div>` : simpleEmpty('Слайдов нет', 'Добавьте слайды для главного экрана.', 'slide', 'Добавить слайд')}
        </section>

        <section class="acard acard--table">
          <div class="acard__head acard__head--pad"><div><h2>Показатели на главной</h2><p>Блок с цифрами под главным экраном (до 6 показателей)</p></div><button type="button" class="abtn abtn--primary abtn--sm" data-action="quick-new" data-type="stat">${icon('plus')} Добавить показатель</button></div>
          ${stats.length ? `<div class="alist">${stats.map((st, i) => itemRow({
            type: 'stat', id: String(i), thumb: `<div class="athumb athumb--day"><b>${esc(st.value)}</b></div>`, title: esc(st.label), plainTitle: st.label, meta: `Значение: ${esc(st.value)}`
          })).join('')}</div>` : simpleEmpty('Показателей нет', 'Добавьте цифры и подписи.', 'stat', 'Добавить показатель')}
        </section>

        <section class="acard acard--table">
          <div class="acard__head acard__head--pad"><div><h2>Полезные ссылки</h2><p>Внешние ресурсы внизу главной страницы («Госуслуги», «ГТО» и другие)</p></div><button type="button" class="abtn abtn--primary abtn--sm" data-action="quick-new" data-type="link">${icon('plus')} Добавить ссылку</button></div>
          ${links.length ? `<div class="alist">${links.map((l, i) => itemRow({
            type: 'link', id: String(i), thumb: `<div class="athumb athumb--doc">${icon('external')}</div>`, title: esc(l.label), plainTitle: l.label, meta: esc(l.url)
          })).join('')}</div>` : simpleEmpty('Ссылок нет', 'Добавьте полезные ссылки.', 'link', 'Добавить ссылку')}
        </section>

        <form class="acard aform" data-inline="settings-requisites" novalidate>
          <div class="acard__head"><div><h2>Реквизиты учреждения</h2><p>Показываются на странице «Об учреждении» (блок «Реквизиты»)</p></div></div>
          ${formAlertHtml()}
          ${fArea('requisites', 'Реквизиты (по одной строке)', s.requisites, { full: true, rows: 12, hint: 'Строки вида «Название: значение» оформляются в таблицу. Кнопка «Скопировать реквизиты» на сайте копирует весь текст.' })}
          <div class="aform-foot"><button type="submit" class="abtn abtn--primary">${icon('save')} Сохранить реквизиты</button></div>
        </form>

        <section class="acard">
          <div class="acard__head"><div><h2>Сервис и резервная копия</h2><p>Служебная информация о сайте</p></div></div>
          <div class="ainfo-rows">
            <div><span>${icon('key')} Пароль администратора</span><b>${A.meta.defaultPasswordInUse ? 'Демо-пароль (задайте ADMIN_PASSWORD в .env)' : 'Задан через ADMIN_PASSWORD'}</b></div>
            <div><span>${icon('inbox')} Уведомления в Telegram</span><b>${A.meta.telegramConfigured ? 'Включены' : 'Не настроены (см. README)'}</b></div>
            <div><span>${icon('layers')} Версия контента</span><b>v${esc(A.content.version)} от ${esc(fmtDateTime(A.content.updatedAt))}</b></div>
          </div>
          <div class="acard__foot">
            <button type="button" class="abtn abtn--ghost" data-action="export-backup">${icon('download')} Скачать резервную копию (JSON)</button>
          </div>
          <p class="ahint" style="margin-top:.7rem">Резервная копия содержит весь контент сайта и список заявок. Храните файл в надёжном месте: в нём есть персональные данные заявителей.</p>
        </section>
      </div>`;
  }

  /* ======================================================================
     Редакторы сущностей
     ====================================================================== */
  const EDITORS = {
    news: {
      title: (id) => (id ? 'Редактирование новости' : 'Новая новость'),
      sub: 'Публикация на сайте в разделе «Новости»',
      find: (id) => A.content.news.find((n) => n.id === id),
      newItem: () => ({ title: '', date: todayIso(), category: 'События', image: '', excerpt: '', body: '', published: true, pinned: false }),
      render: (d) => `<div class="aform-grid">
          ${fText('title', 'Заголовок', d.title, { full: true, req: true, placeholder: 'Например: Новогодний турнир по футзалу' })}
          ${fText('date', 'Дата публикации', d.date, { type: 'date', req: true })}
          ${fText('category', 'Рубрика', d.category, { list: 'dl-news-cats', placeholder: 'Спорт, Лёд, Объявления…' })}
          ${fImage('image', 'Обложка', d.image, { hint: 'Рекомендуемое соотношение 16:9, ширина от 1200 px. Без обложки карточка получит аккуратную заглушку.' })}
          ${fArea('excerpt', 'Краткое описание', d.excerpt, { full: true, rows: 2, hint: 'Показывается в карточке новости и в поиске. До 300 символов.' })}
          ${fArea('body', 'Текст новости', d.body, { full: true, rows: 12, hint: 'Разметка: «## Заголовок» — подзаголовок, строка с «- » — пункт списка, **текст** — жирный. Каждая строка — отдельный абзац.' })}
          ${fChecksRow([fChecks('published', 'Опубликовано', d.published, 'Снимите галочку, чтобы скрыть новость с сайта'), fChecks('pinned', 'Закрепить', d.pinned, 'Закреплённая новость показывается первой')])}
        </div>${fDatalist('dl-news-cats', A.options.newsCategories)}`,
      collect: (form) => ({ title: formVal(form, 'title'), date: formVal(form, 'date'), category: formVal(form, 'category'), image: formVal(form, 'image'), excerpt: formVal(form, 'excerpt'), body: formVal(form, 'body'), published: formChecked(form, 'published'), pinned: formChecked(form, 'pinned') }),
      validate: (it) => { if (it.title.length < 3) return { field: 'title', msg: 'Укажите заголовок — минимум 3 символа' }; if (!parseIso(it.date)) return { field: 'date', msg: 'Выберите дату публикации' }; return null; },
      commit: (item, id) => { const list = A.content.news; if (id) { const i = list.findIndex((n) => n.id === id); if (i >= 0) list[i] = Object.assign({}, list[i], item, { id }); } else { list.unshift(item); } }
    },
    event: {
      title: (id) => (id ? 'Редактирование события' : 'Новое событие'),
      sub: 'Событие в афише и на главной странице',
      find: (id) => A.content.events.find((e) => e.id === id),
      newItem: () => ({ title: '', date: todayIso(), dateEnd: '', time: '', objectId: '', category: 'Спорт', age: '0+', price: '', image: '', excerpt: '', description: '', published: true, featured: false }),
      render: (d) => `<div class="aform-grid">
          ${fText('title', 'Название события', d.title, { full: true, req: true, placeholder: 'Например: Массовое катание на коньках' })}
          ${fText('date', 'Дата начала', d.date, { type: 'date', req: true })}
          ${fText('dateEnd', 'Дата окончания (для многодневных)', d.dateEnd, { type: 'date', hint: 'Оставьте пустым для однодневного события' })}
          ${fText('time', 'Время', d.time, { placeholder: '17:00–18:30 или «По расписанию»' })}
          ${fSelect('objectId', 'Место проведения', d.objectId, [{ value: '', label: 'Не указано' }].concat(A.content.objects.map((o) => ({ value: o.id, label: o.name }))))}
          ${fText('category', 'Категория', d.category, { list: 'dl-event-cats', placeholder: 'Спорт, Лёд, Культура, Дети…' })}
          ${fText('price', 'Стоимость', d.price, { placeholder: 'Бесплатно, 250 ₽, Вход свободный…' })}
          ${fText('age', 'Возрастное ограничение', d.age, { placeholder: '0+, 6+, 12+…' })}
          ${fImage('image', 'Обложка события', d.image, { hint: 'Афиша или фотография, соотношение 16:10. Без изображения — цветная заглушка.' })}
          ${fArea('excerpt', 'Краткое описание', d.excerpt, { full: true, rows: 2, hint: 'Показывается в карточке события, в поиске и в начале страницы события.' })}
          ${fArea('description', 'Полное описание', d.description, { full: true, rows: 12, hint: 'Разметка: «## Заголовок», строки «- пункт», **жирный**. Каждая строка — абзац.' })}
          ${fChecksRow([fChecks('published', 'Опубликовано в афише', d.published), fChecks('featured', 'Выделить в подборке', d.featured, 'Используется для акцентов на главной странице')])}
        </div>${fDatalist('dl-event-cats', A.options.eventCategories)}`,
      collect: (form) => ({ title: formVal(form, 'title'), date: formVal(form, 'date'), dateEnd: formVal(form, 'dateEnd'), time: formVal(form, 'time'), objectId: formVal(form, 'objectId'), category: formVal(form, 'category'), age: formVal(form, 'age'), price: formVal(form, 'price'), image: formVal(form, 'image'), excerpt: formVal(form, 'excerpt'), description: formVal(form, 'description'), published: formChecked(form, 'published'), featured: formChecked(form, 'featured') }),
      validate: (it) => {
        if (it.title.length < 3) return { field: 'title', msg: 'Укажите название события' };
        if (!parseIso(it.date)) return { field: 'date', msg: 'Выберите дату начала' };
        if (it.dateEnd && (!parseIso(it.dateEnd) || it.dateEnd < it.date)) return { field: 'dateEnd', msg: 'Дата окончания не может быть раньше даты начала' };
        return null;
      },
      commit: (item, id) => { const list = A.content.events; if (id) { const i = list.findIndex((e) => e.id === id); if (i >= 0) list[i] = Object.assign({}, list[i], item, { id }); } else { list.push(item); } }
    },
    object: {
      title: (id) => (id ? 'Редактирование объекта' : 'Новый объект'),
      sub: 'Карточка объекта на сайте: описание, характеристики, галерея',
      find: (id) => A.content.objects.find((o) => o.id === id),
      newItem: () => ({ name: '', category: '', tagline: '', description: '', features: [], hours: '', phone: '', phoneNote: '', address: '', image: '', gallery: [], tags: [], popular: false }),
      render: (d) => `<div class="aform-grid">
          ${fText('name', 'Название объекта', d.name, { full: true, req: true, placeholder: 'Например: ФОК на Карла Маркса' })}
          ${fText('category', 'Категория (плашка на фото)', d.category, { placeholder: 'Игровой зал, Бассейн, Ледовая арена…' })}
          ${fText('tagline', 'Короткое описание', d.tagline, { placeholder: 'Одно предложение для карточки объекта' })}
          ${fImage('image', 'Главное фото', d.image, { hint: 'Соотношение 4:3, ширина от 900 px' })}
          ${fArea('gallery', 'Галерея (ссылки, по одной на строке)', d.gallery.join('\n'), { full: true, rows: 4, hint: 'Можно вставить ссылки на загруженные изображения /uploads/… или внешние https://…' })}
          ${fArea('description', 'Описание объекта', d.description, { full: true, rows: 8, hint: 'Разметка: «## Заголовок», строки «- пункт», **жирный**. Каждая строка — абзац.' })}
          ${fArea('features', 'Что здесь есть (по одному пункту на строке)', d.features.join('\n'), { full: true, rows: 6 })}
          ${fText('address', 'Адрес', d.address, { placeholder: 'г. Глазов, ул. Кирова, 38' })}
          ${fText('hours', 'Режим работы', d.hours, { placeholder: 'Ежедневно с 8:00 до 22:00' })}
          ${fText('phone', 'Телефон', d.phone, { placeholder: '+7 (34141) 3-59-22' })}
          ${fText('phoneNote', 'Подпись к телефону', d.phoneNote, { placeholder: 'касса и дежурный администратор' })}
          ${fArea('tags', 'Теги (через запятую или с новой строки)', d.tags.join(', '), { full: true, rows: 2, hint: 'Например: Коньки, Хоккей, Массовые катания' })}
          ${fChecksRow([fChecks('popular', 'Часто выбирают', d.popular, 'Отображается как дополнительный акцент')])}
        </div>`,
      collect: (form) => ({ name: formVal(form, 'name'), category: formVal(form, 'category'), tagline: formVal(form, 'tagline'), description: formVal(form, 'description'), features: formLines(form, 'features'), hours: formVal(form, 'hours'), phone: formVal(form, 'phone'), phoneNote: formVal(form, 'phoneNote'), address: formVal(form, 'address'), image: formVal(form, 'image'), gallery: formLines(form, 'gallery'), tags: formTags(form, 'tags'), popular: formChecked(form, 'popular') }),
      validate: (it) => (it.name.length < 2 ? { field: 'name', msg: 'Укажите название объекта' } : null),
      commit: (item, id) => { const list = A.content.objects; if (id) { const i = list.findIndex((o) => o.id === id); if (i >= 0) list[i] = Object.assign({}, list[i], item, { id }); } else { list.push(item); } }
    },
    service: {
      title: (id) => (id ? 'Редактирование услуги' : 'Новая услуга'),
      sub: 'Карточка услуги с тарифом на главной и на странице «Услуги»',
      find: (id) => A.content.services.find((s) => s.id === id),
      newItem: () => ({ title: '', category: 'Лёд', objectId: '', price: '', unit: '', badge: '', description: '', details: [], image: '' }),
      render: (d) => `<div class="aform-grid">
          ${fText('title', 'Название услуги', d.title, { full: true, req: true, placeholder: 'Например: Массовые катания на льду' })}
          ${fText('category', 'Категория', d.category, { list: 'dl-service-cats', placeholder: 'Лёд, Бассейн, Залы…' })}
          ${fSelect('objectId', 'Объект', d.objectId, [{ value: '', label: 'Не указан' }].concat(A.content.objects.map((o) => ({ value: o.id, label: o.name }))))}
          ${fText('price', 'Цена', d.price, { placeholder: 'от 250 ₽, 2 200 ₽, Бесплатно' })}
          ${fText('unit', 'Единица / условие', d.unit, { placeholder: 'за сеанс, за час, в месяц' })}
          ${fText('badge', 'Плашка-акцент', d.badge, { placeholder: 'Хит, Набор, Для компании… (необязательно)' })}
          ${fImage('image', 'Изображение (необязательно)', d.image)}
          ${fArea('description', 'Краткое описание', d.description, { full: true, rows: 3 })}
          ${fArea('details', 'Что входит и тарифы (по одному пункту на строке)', d.details.join('\n'), { full: true, rows: 6, hint: 'Каждый пункт показывается в списке на карточке услуги. На главной видны первые 3 пункта, на странице «Услуги» — все.' })}
        </div>${fDatalist('dl-service-cats', A.options.serviceCategories)}`,
      collect: (form) => ({ title: formVal(form, 'title'), category: formVal(form, 'category'), objectId: formVal(form, 'objectId'), price: formVal(form, 'price'), unit: formVal(form, 'unit'), badge: formVal(form, 'badge'), description: formVal(form, 'description'), details: formLines(form, 'details'), image: formVal(form, 'image') }),
      validate: (it) => (it.title.length < 2 ? { field: 'title', msg: 'Укажите название услуги' } : null),
      commit: (item, id) => { const list = A.content.services; if (id) { const i = list.findIndex((s) => s.id === id); if (i >= 0) list[i] = Object.assign({}, list[i], item, { id }); } else { list.push(item); } }
    },
    schedule: {
      title: (id) => (id ? 'Редактирование занятия' : 'Новое занятие в расписании'),
      sub: 'Еженедельное занятие или сеанс в расписании',
      find: (id) => A.content.schedule.find((s) => s.id === id),
      newItem: () => ({ objectId: '', day: 1, start: '18:00', end: '19:00', title: '', audience: '', note: '' }),
      render: (d) => `<div class="aform-grid">
          ${fText('title', 'Название занятия / сеанса', d.title, { full: true, req: true, placeholder: 'Например: Массовое катание на коньках' })}
          ${fSelect('objectId', 'Объект', d.objectId, [{ value: '', label: 'Не указан' }].concat(A.content.objects.map((o) => ({ value: o.id, label: o.name }))))}
          ${fSelect('day', 'День недели', d.day, A.options.days.map((x) => ({ value: x.id, label: x.label })))}
          ${fText('start', 'Время начала', d.start, { type: 'time', req: true })}
          ${fText('end', 'Время окончания', d.end, { type: 'time', req: true })}
          ${fText('audience', 'Для кого', d.audience, { placeholder: 'Для всех · 6+, дети 6–10 лет · по записи' })}
          ${fText('note', 'Примечание', d.note, { placeholder: 'Вход по билетам, тренер, свободные дорожки…' })}
        </div>`,
      collect: (form) => ({ title: formVal(form, 'title'), objectId: formVal(form, 'objectId'), day: Number(formVal(form, 'day')), start: formVal(form, 'start'), end: formVal(form, 'end'), audience: formVal(form, 'audience'), note: formVal(form, 'note') }),
      validate: (it) => {
        if (it.title.length < 2) return { field: 'title', msg: 'Укажите название занятия' };
        if (!it.start) return { field: 'start', msg: 'Укажите время начала' };
        if (!it.end) return { field: 'end', msg: 'Укажите время окончания' };
        if (it.end <= it.start) return { field: 'end', msg: 'Время окончания должно быть позже начала' };
        return null;
      },
      commit: (item, id) => { const list = A.content.schedule; if (id) { const i = list.findIndex((s) => s.id === id); if (i >= 0) list[i] = Object.assign({}, list[i], item, { id }); } else { list.push(item); } }
    },
    document: {
      title: (id) => (id ? 'Редактирование документа' : 'Новый документ'),
      sub: 'Документ в разделе «Документы» и в блоке документов спортивной школы',
      find: (id) => A.content.documents.find((d) => d.id === id),
      newItem: () => ({ title: '', scope: 'school', category: '', date: '', size: '', url: '' }),
      render: (d) => `<div class="aform-grid">
          ${fText('title', 'Название документа', d.title, { full: true, req: true, placeholder: 'Например: Положение о спортивной школе' })}
          ${fSelect('scope', 'Раздел', d.scope, A.options.docScopes.map((s) => ({ value: s.id, label: s.label })))}
          ${fText('category', 'Категория (группа)', d.category, { placeholder: 'Локальные акты, Уставные документы…' })}
          ${fText('date', 'Дата документа', d.date, { placeholder: 'например, 01.09.2026' })}
          ${fText('size', 'Размер файла', d.size, { placeholder: 'например, 1,8 МБ' })}
          ${fText('url', 'Ссылка на файл', d.url, { full: true, placeholder: 'https://… или /uploads/…', hint: 'Внешняя ссылка откроется в новой вкладке. Если поле пустое, на сайте будет написано «Файл по запросу».' })}
        </div>`,
      collect: (form) => ({ title: formVal(form, 'title'), scope: formVal(form, 'scope'), category: formVal(form, 'category'), date: formVal(form, 'date'), size: formVal(form, 'size'), url: formVal(form, 'url') }),
      validate: (it) => (it.title.length < 2 ? { field: 'title', msg: 'Укажите название документа' } : null),
      commit: (item, id) => { const list = A.content.documents; if (id) { const i = list.findIndex((d) => d.id === id); if (i >= 0) list[i] = Object.assign({}, list[i], item, { id }); } else { list.push(item); } }
    },
    coach: {
      title: (id) => (id ? 'Редактирование тренера' : 'Новый тренер'),
      sub: 'Карточка тренера-преподавателя спортивной школы',
      back: { section: 'school', tab: 'coaches' },
      find: (id) => A.content.school.coaches.find((c) => c.id === id),
      newItem: () => ({ name: '', role: 'Тренер-преподаватель', groups: '', experience: '', education: '', photo: '' }),
      render: (d) => `<div class="aform-grid">
          ${fText('name', 'ФИО', d.name, { full: true, req: true, placeholder: 'Иванов Иван Иванович' })}
          ${fText('role', 'Должность', d.role, { full: true })}
          ${fText('groups', 'Группы', d.groups, { placeholder: 'Группы 2011 и 2014 г. р.' })}
          ${fText('experience', 'Стаж / опыт', d.experience, { placeholder: 'Стаж работы — 10 лет' })}
          ${fText('education', 'Образование', d.education, { full: true, placeholder: 'Высшее образование' })}
          ${fImage('photo', 'Фотография', d.photo, { hint: 'Портрет 3:4, ширина от 480 px' })}
        </div>`,
      collect: (form) => ({ name: formVal(form, 'name'), role: formVal(form, 'role'), groups: formVal(form, 'groups'), experience: formVal(form, 'experience'), education: formVal(form, 'education'), photo: formVal(form, 'photo') }),
      validate: (it) => (it.name.length < 3 ? { field: 'name', msg: 'Укажите ФИО тренера' } : null),
      commit: (item, id) => { const list = A.content.school.coaches; if (id) { const i = list.findIndex((c) => c.id === id); if (i >= 0) list[i] = Object.assign({}, list[i], item, { id }); } else { list.push(item); } }
    },
    timeline: {
      title: (id) => (id ? 'Редактирование события хронологии' : 'Новое событие хронологии'),
      sub: 'Ключевая дата в истории учреждения',
      back: { section: 'pages', tab: 'history' },
      find: (id) => A.content.about.timeline.find((t) => t.id === id),
      newItem: () => ({ year: '', title: '', text: '' }),
      render: (d) => `<div class="aform-grid">
          ${fText('year', 'Год или дата', d.year, { placeholder: '02.10.1995 или «Сегодня»', req: true })}
          ${fText('title', 'Заголовок', d.title, { req: true, placeholder: 'Что произошло' })}
          ${fArea('text', 'Описание', d.text, { full: true, rows: 3 })}
        </div>`,
      collect: (form) => ({ year: formVal(form, 'year'), title: formVal(form, 'title'), text: formVal(form, 'text') }),
      validate: (it) => (it.title.length < 2 ? { field: 'title', msg: 'Укажите заголовок' } : null),
      commit: (item, id) => { const list = A.content.about.timeline; if (id) { const i = list.findIndex((t) => t.id === id); if (i >= 0) list[i] = Object.assign({}, list[i], item, { id }); } else { list.push(item); } }
    },
    leader: {
      title: (id) => (id ? 'Редактирование руководителя' : 'Новый руководитель'),
      sub: 'Контакт руководителя или подразделения',
      back: { section: 'pages', tab: 'leadership' },
      find: (id) => A.content.leadership.find((p) => p.id === id),
      newItem: () => ({ name: '', role: '', phone: '', email: '' }),
      render: (d) => `<div class="aform-grid">
          ${fText('name', 'ФИО', d.name, { full: true, req: true, placeholder: 'Иванов Иван Иванович' })}
          ${fText('role', 'Должность', d.role, { full: true, placeholder: 'Генеральный директор' })}
          ${fText('phone', 'Телефон', d.phone, { placeholder: '8 (34141) 7-51-60' })}
          ${fText('email', 'E-mail', d.email, { type: 'email' })}
        </div>`,
      collect: (form) => ({ name: formVal(form, 'name'), role: formVal(form, 'role'), phone: formVal(form, 'phone'), email: formVal(form, 'email') }),
      validate: (it) => (it.name.length < 3 ? { field: 'name', msg: 'Укажите ФИО' } : null),
      commit: (item, id) => { const list = A.content.leadership; if (id) { const i = list.findIndex((p) => p.id === id); if (i >= 0) list[i] = Object.assign({}, list[i], item, { id }); } else { list.push(item); } }
    },
    faq: {
      title: (id) => (id ? 'Редактирование вопроса' : 'Новый вопрос'),
      sub: 'Вопрос и ответ в блоке «Частые вопросы»',
      back: { section: 'pages', tab: 'faq' },
      find: (id) => A.content.faq.find((f) => f.id === id),
      newItem: () => ({ q: '', a: '' }),
      render: (d) => `<div class="aform-grid">
          ${fText('q', 'Вопрос', d.q, { full: true, req: true, placeholder: 'Как записаться на услугу?' })}
          ${fArea('a', 'Ответ', d.a, { full: true, rows: 5, req: true })}
        </div>`,
      collect: (form) => ({ q: formVal(form, 'q'), a: formVal(form, 'a') }),
      validate: (it) => { if (it.q.length < 3) return { field: 'q', msg: 'Укажите вопрос' }; if (it.a.length < 3) return { field: 'a', msg: 'Укажите ответ' }; return null; },
      commit: (item, id) => { const list = A.content.faq; if (id) { const i = list.findIndex((f) => f.id === id); if (i >= 0) list[i] = Object.assign({}, list[i], item, { id }); } else { list.push(item); } }
    },
    slide: {
      title: (id) => (id !== null && id !== undefined && id !== '' ? 'Редактирование слайда' : 'Новый слайд'),
      sub: 'Слайд главного экрана',
      back: { section: 'settings' },
      find: (id) => (A.content.settings.hero.slides || [])[Number(id)],
      newItem: () => ({ image: '', label: '', objectId: '' }),
      render: (d) => `<div class="aform-grid">
          ${fImage('image', 'Изображение слайда', d.image, { hint: 'Соотношение 4:3, ширина от 1200 px' })}
          ${fText('label', 'Подпись на слайде', d.label, { full: true, req: true, placeholder: 'Например: Ледовый дворец «Глазов Арена»' })}
          ${fSelect('objectId', 'Ссылка на объект', d.objectId, [{ value: '', label: 'Не выбрано (ссылка на список объектов)' }].concat(A.content.objects.map((o) => ({ value: o.id, label: o.name }))), { full: true, hint: 'Клик по слайду откроет карточку выбранного объекта' })}
        </div>`,
      collect: (form) => ({ image: formVal(form, 'image'), label: formVal(form, 'label'), objectId: formVal(form, 'objectId') }),
      validate: (it) => { if (!it.image) return { field: 'image', msg: 'Загрузите изображение или укажите ссылку' }; if (it.label.length < 2) return { field: 'label', msg: 'Укажите подпись слайда' }; return null; },
      commit: (item, id) => { const list = A.content.settings.hero.slides; if (id !== null && id !== undefined && id !== '') { list[Number(id)] = item; } else { list.push(item); } }
    },
    stat: {
      title: (id) => (id !== null && id !== undefined && id !== '' ? 'Редактирование показателя' : 'Новый показатель'),
      sub: 'Цифра и подпись в блоке показателей',
      back: { section: 'settings' },
      find: (id) => (A.content.settings.stats || [])[Number(id)],
      newItem: () => ({ value: '', label: '' }),
      render: (d) => `<div class="aform-grid">
          ${fText('value', 'Значение', d.value, { req: true, placeholder: '9, 176, 15+' })}
          ${fText('label', 'Подпись', d.label, { req: true, placeholder: 'спортивных объектов' })}
        </div>`,
      collect: (form) => ({ value: formVal(form, 'value'), label: formVal(form, 'label') }),
      validate: (it) => { if (!it.value) return { field: 'value', msg: 'Укажите значение' }; if (!it.label) return { field: 'label', msg: 'Укажите подпись' }; return null; },
      commit: (item, id) => { const list = A.content.settings.stats; if (id !== null && id !== undefined && id !== '') { list[Number(id)] = item; } else { list.push(item); } }
    },
    link: {
      title: (id) => (id !== null && id !== undefined && id !== '' ? 'Редактирование ссылки' : 'Новая полезная ссылка'),
      sub: 'Ссылка в блоке «Полезные ссылки» на главной',
      back: { section: 'settings' },
      find: (id) => (A.content.settings.links || [])[Number(id)],
      newItem: () => ({ label: '', url: '' }),
      render: (d) => `<div class="aform-grid">
          ${fText('label', 'Название', d.label, { req: true, placeholder: 'Госуслуги' })}
          ${fText('url', 'Адрес ссылки', d.url, { req: true, type: 'url', placeholder: 'https://…' })}
        </div>`,
      collect: (form) => ({ label: formVal(form, 'label'), url: formVal(form, 'url') }),
      validate: (it) => { if (it.label.length < 2) return { field: 'label', msg: 'Укажите название' }; if (!/^https?:\/\//i.test(it.url)) return { field: 'url', msg: 'Ссылка должна начинаться с http:// или https://' }; return null; },
      commit: (item, id) => { const list = A.content.settings.links; if (id !== null && id !== undefined && id !== '') { list[Number(id)] = item; } else { list.push(item); } }
    }
  };

  function startEditor(type, id) {
    const cfg = EDITORS[type];
    if (!cfg) return;
    let item;
    if (id !== null && id !== undefined && id !== '') {
      item = cfg.find(id);
      if (!item) { toast('Запись не найдена — возможно, она уже удалена', 'error'); return; }
    } else {
      item = cfg.newItem();
    }
    A.editor = { type, id: id === undefined ? null : id, draft: clone(item), back: cfg.back || null };
    closeSide();
    renderSection();
    window.scrollTo(0, 0);
  }

  function closeEditor() {
    if (!A.editor) return;
    const back = A.editor.back;
    if (back && back.tab) A.tabs[back.section] = back.tab;
    A.editor = null;
    renderSection();
    window.scrollTo(0, 0);
  }

  function renderEditor() {
    const ed = A.editor;
    const cfg = EDITORS[ed.type];
    const isNew = ed.id === null || ed.id === undefined || ed.id === '';
    if (els.title) els.title.textContent = cfg.title(isNew ? null : ed.id);
    els.content.innerHTML = `${editorHead(cfg.title(isNew ? null : ed.id), cfg.sub)}
      <form class="acard aform" data-editor-form="1" novalidate>
        ${formAlertHtml()}
        ${cfg.render(ed.draft, isNew)}
        ${editorFooter(isNew ? 'Создать и опубликовать' : 'Сохранить изменения')}
      </form>`;
  }

  async function onEditorSubmit(form) {
    const ed = A.editor;
    if (!ed) return;
    const cfg = EDITORS[ed.type];
    clearFormErrors(form);
    if (A.uploadsBusy > 0) { setFormError(form, null, 'Дождитесь окончания загрузки изображений и повторите сохранение'); return; }
    const item = cfg.collect(form);
    const err = cfg.validate(item);
    if (err) { setFormError(form, err.field, err.msg); return; }
    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    const ok = await saveContent(() => cfg.commit(item, ed.id), ed.id === null ? 'Запись создана' : 'Изменения сохранены');
    if (btn) btn.disabled = false;
    if (ok) closeEditor();
  }

  /* ======================================================================
     Inline-формы (настройки, школа, страницы)
     ====================================================================== */
  async function onInlineSubmit(form) {
    const kind = form.dataset.inline;
    clearFormErrors(form);
    const setErr = (field, msg) => setFormError(form, field, msg);
    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    let ok = false;
    if (kind === 'settings-main') {
      const name = formVal(form, 'name');
      const phone = formVal(form, 'phone');
      if (name.length < 2) { setErr('name', 'Укажите название учреждения'); btn.disabled = false; return; }
      if (phone.length < 5) { setErr('phone', 'Укажите телефон'); btn.disabled = false; return; }
      ok = await saveContent((c) => {
        const s = c.settings;
        ['name', 'fullName', 'shortName', 'udmurtName', 'city', 'phone', 'phone2', 'phone2Label', 'email', 'address', 'addressShort', 'hours', 'foundedYear', 'vk', 'bookingNote', 'ticker'].forEach((k) => { s[k] = formVal(form, k); });
      }, 'Настройки сохранены');
    } else if (kind === 'settings-hero') {
      if (formVal(form, 'title').length < 2) { setErr('title', 'Укажите заголовок'); btn.disabled = false; return; }
      ok = await saveContent((c) => {
        const h = c.settings.hero;
        ['eyebrow', 'title', 'titleAccent', 'text'].forEach((k) => { h[k] = formVal(form, k); });
      }, 'Главный экран сохранён');
    } else if (kind === 'settings-requisites') {
      ok = await saveContent((c) => { c.settings.requisites = formVal(form, 'requisites'); }, 'Реквизиты сохранены');
    } else if (kind === 'school-info') {
      if (formVal(form, 'title').length < 2) { setErr('title', 'Укажите название школы'); btn.disabled = false; return; }
      ok = await saveContent((c) => {
        const sc = c.school;
        ['title', 'lead', 'founder', 'founded', 'address', 'students', 'form', 'language', 'head', 'headPhone', 'email', 'about', 'admission', 'antidoping'].forEach((k) => { sc[k] = formVal(form, k); });
        sc.programs = formLines(form, 'programs');
      }, 'Сведения о школе сохранены');
    } else if (kind === 'pages-history') {
      ok = await saveContent((c) => { c.about.lead = formVal(form, 'lead'); c.about.history = formVal(form, 'history'); }, 'История сохранена');
    } else if (kind === 'page-terrorism' || kind === 'page-corruption') {
      const key = kind === 'page-terrorism' ? 'terrorism' : 'corruption';
      if (formVal(form, 'title').length < 2) { setErr('title', 'Укажите заголовок страницы'); btn.disabled = false; return; }
      ok = await saveContent((c) => { c.pages[key].title = formVal(form, 'title'); c.pages[key].lead = formVal(form, 'lead'); c.pages[key].body = formVal(form, 'body'); }, 'Страница сохранена');
    }
    if (btn) btn.disabled = false;
    if (ok && A.route.section) updateNav();
  }

  /* ======================================================================
     Действия: удаление, перемещение, загрузка изображений
     ====================================================================== */
  const DELETE_INFO = {
    news: { label: 'новость', get: (id) => A.content.news.find((n) => n.id === id), list: () => A.content.news, title: (x) => x.title, back: null },
    event: { label: 'событие', get: (id) => A.content.events.find((e) => e.id === id), list: () => A.content.events, title: (x) => x.title, back: null },
    object: { label: 'объект', get: (id) => A.content.objects.find((o) => o.id === id), list: () => A.content.objects, title: (x) => x.name, back: null, note: 'Услуги и расписание, привязанные к объекту, останутся в списках без привязки.' },
    service: { label: 'услугу', get: (id) => A.content.services.find((s) => s.id === id), list: () => A.content.services, title: (x) => x.title, back: null },
    schedule: { label: 'занятие', get: (id) => A.content.schedule.find((s) => s.id === id), list: () => A.content.schedule, title: (x) => x.title, back: null },
    document: { label: 'документ', get: (id) => A.content.documents.find((d) => d.id === id), list: () => A.content.documents, title: (x) => x.title, back: null },
    coach: { label: 'тренера', get: (id) => A.content.school.coaches.find((c) => c.id === id), list: () => A.content.school.coaches, title: (x) => x.name, back: { section: 'school', tab: 'coaches' } },
    timeline: { label: 'событие хронологии', get: (id) => A.content.about.timeline.find((t) => t.id === id), list: () => A.content.about.timeline, title: (x) => x.title, back: { section: 'pages', tab: 'history' } },
    leader: { label: 'руководителя', get: (id) => A.content.leadership.find((p) => p.id === id), list: () => A.content.leadership, title: (x) => x.name, back: { section: 'pages', tab: 'leadership' } },
    faq: { label: 'вопрос', get: (id) => A.content.faq.find((f) => f.id === id), list: () => A.content.faq, title: (x) => x.q, back: { section: 'pages', tab: 'faq' } },
    slide: { label: 'слайд', get: (id) => A.content.settings.hero.slides[Number(id)], list: () => A.content.settings.hero.slides, title: (x) => x.label, back: { section: 'settings' }, index: true },
    stat: { label: 'показатель', get: (id) => A.content.settings.stats[Number(id)], list: () => A.content.settings.stats, title: (x) => x.label, back: { section: 'settings' }, index: true },
    link: { label: 'ссылку', get: (id) => A.content.settings.links[Number(id)], list: () => A.content.settings.links, title: (x) => x.label, back: { section: 'settings' }, index: true }
  };

  async function deleteItem(type, id) {
    const info = DELETE_INFO[type];
    if (!info) return;
    const item = info.get(id);
    if (!item) return;
    const ok = await confirmDialog({
      title: `Удалить ${info.label}?`,
      text: `«${info.title(item)}» будет удалён${type === 'news' || type === 'service' || type === 'object' ? '' : 'о'} с сайта. Это действие нельзя отменить.${info.note ? ' ' + info.note : ''}`,
      confirmLabel: 'Удалить',
      danger: true
    });
    if (!ok) return;
    const saved = await saveContent((c) => {
      const live = info.list();
      const idx = info.index ? Number(id) : live.findIndex((x) => x.id === id);
      if (idx >= 0) live.splice(idx, 1);
    }, 'Удалено');
    if (saved) {
      if (info.back && info.back.tab) A.tabs[info.back.section] = info.back.tab;
      renderSection();
    }
  }

  async function moveItem(type, id, dir) {
    const saved = await saveContent((c) => {
      const list = type === 'objects' ? c.objects : (type === 'services' ? c.services : null);
      if (!list) return;
      const i = list.findIndex((x) => x.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= list.length) return;
      const tmp = list[i]; list[i] = list[j]; list[j] = tmp;
    }, 'Порядок изменён');
    if (saved) renderSection();
  }

  async function saveImageUrl(widget, url) {
    const input = widget.querySelector('input[type="text"]');
    const preview = widget.querySelector('.aimg__preview');
    if (input) input.value = url;
    if (preview) preview.innerHTML = url ? `<img src="${esc(url)}" alt="">` : `<span class="aimg__empty">${icon('image')}<small>Нет изображения</small></span>`;
  }

  async function handleImageUpload(input) {
    const file = input.files && input.files[0];
    const widget = input.closest('[data-image-widget]');
    if (!file || !widget) return;
    const status = widget.querySelector('[data-image-status]');
    const setStatus = (text, isErr) => { if (status) { status.textContent = text || ''; status.classList.toggle('is-error', Boolean(isErr)); } };
    widget.classList.add('is-loading');
    A.uploadsBusy += 1;
    setStatus('Готовим изображение…');
    try {
      const dataUrl = await compressImageFile(file);
      setStatus('Загружаем на сервер…');
      const res = await api('/api/admin/upload', { method: 'POST', body: { dataUrl } });
      if (!res.ok) throw new Error(res.error || 'Не удалось загрузить изображение');
      await saveImageUrl(widget, res.url);
      setStatus('Загружено');
      toast('Изображение загружено');
    } catch (err) {
      setStatus(err.message || 'Ошибка загрузки', true);
      toast(err.message || 'Не удалось загрузить изображение', 'error');
    } finally {
      widget.classList.remove('is-loading');
      A.uploadsBusy = Math.max(0, A.uploadsBusy - 1);
      input.value = '';
    }
  }

  function loadImageEl(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Не удалось прочитать файл изображения')); };
      img.src = url;
    });
  }

  async function compressImageFile(file) {
    if (!/^image\//.test(file.type || '')) throw new Error('Выберите файл изображения: PNG, JPEG или WebP');
    let source;
    try { source = await createImageBitmap(file); } catch (err) { source = await loadImageEl(file); }
    const w0 = source.width || source.naturalWidth || 0;
    const h0 = source.height || source.naturalHeight || 0;
    if (!w0 || !h0) throw new Error('Не удалось определить размеры изображения');
    const MAX = 1600;
    const scale = Math.min(1, MAX / Math.max(w0, h0));
    const w = Math.max(1, Math.round(w0 * scale));
    const h = Math.max(1, Math.round(h0 * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(source, 0, 0, w, h);
    if (source.close) { try { source.close(); } catch (err) { /* ignore */ } }
    let dataUrl = canvas.toDataURL('image/webp', 0.82);
    if (!dataUrl.startsWith('data:image/webp')) dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const approxBytes = Math.round((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75);
    if (approxBytes > 3.9 * 1024 * 1024) throw new Error('Изображение слишком большое даже после сжатия — выберите файл меньше');
    return dataUrl;
  }

  async function exportBackup() {
    const payload = { exportedAt: new Date().toISOString(), site: 'МАУ СКК «Прогресс»', content: A.content, applications: A.applications };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skk-progress-backup-${todayIso()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Резервная копия скачана');
  }

  /* ======================================================================
     Обработчики событий
     ====================================================================== */
  async function onActionClick(el) {
    const action = el.dataset.action;
    switch (action) {
      case 'logout': doLogout(); break;
      case 'toggle-side': openSide(); break;
      case 'close-side': closeSide(); break;
      case 'editor-cancel': {
        const ok = await confirmDialog({ title: 'Закрыть без сохранения?', text: 'Несохранённые изменения будут потеряны.', confirmLabel: 'Закрыть', cancelLabel: 'Продолжить редактирование' });
        if (ok) closeEditor();
        break;
      }
      case 'quick-new': startEditor(el.dataset.type, null); break;
      case 'item-edit': startEditor(el.dataset.type, el.dataset.id); break;
      case 'item-delete': deleteItem(el.dataset.type, el.dataset.id); break;
      case 'item-move': moveItem(el.dataset.type, el.dataset.id, Number(el.dataset.dir)); break;
      case 'export-csv': exportCsv(); break;
      case 'export-backup': exportBackup(); break;
      case 'app-status': A.appFilter.status = el.dataset.value; renderSection(); break;
      case 'app-set-status': {
        const ok = await patchApplication(el.dataset.id, { status: el.dataset.status }, 'Статус обращения обновлён');
        if (ok) renderSection();
        break;
      }
      case 'app-save-note': {
        const noteEl = document.getElementById('app-note');
        const ok = await patchApplication(el.dataset.id, { adminNote: noteEl ? noteEl.value : '' }, 'Заметка сохранена');
        if (ok) renderSection();
        break;
      }
      case 'app-delete': {
        const ok = await confirmDialog({ title: 'Удалить обращение?', text: 'Сообщение и заметки к нему будут удалены без возможности восстановления.', confirmLabel: 'Удалить', danger: true });
        if (!ok) break;
        const res = await api(`/api/admin/applications/${encodeURIComponent(el.dataset.id)}`, { method: 'DELETE' });
        if (!res.ok) { toast(res.error || 'Не удалось удалить обращение', 'error'); break; }
        A.applications = A.applications.filter((a) => a.id !== el.dataset.id);
        toast('Обращение удалено');
        location.hash = '#/applications';
        if (location.hash === '#/applications') renderSection(); else updateNav();
        break;
      }
      case 'set-tab': A.tabs[el.dataset.group] = el.dataset.tab; A.tabDirty = false; renderSection(); break;
      case 'image-clear': {
        const widget = el.closest('[data-image-widget]');
        if (widget) saveImageUrl(widget, '');
        break;
      }
      default: break;
    }
  }

  function bindEvents() {
    document.addEventListener('click', (e) => {
      const modal = e.target.closest('[data-modal-backdrop]');
      if (modal) {
        if (e.target.closest('[data-modal-confirm]')) { closeConfirm(true); return; }
        if (e.target.closest('[data-modal-cancel]') || e.target === modal) { closeConfirm(false); return; }
      }
      const actionEl = e.target.closest('[data-action]');
      if (actionEl) {
        e.preventDefault();
        onActionClick(actionEl);
      }
    });
    document.addEventListener('submit', (e) => {
      const form = e.target;
      if (form.matches('form[data-editor-form]')) { e.preventDefault(); onEditorSubmit(form); }
      else if (form.matches('form[data-inline]')) { e.preventDefault(); onInlineSubmit(form); }
    });
    document.addEventListener('change', (e) => {
      const t = e.target;
      if (t.matches('input[data-image-upload]')) { handleImageUpload(t); return; }
    });
    document.addEventListener('input', (e) => {
      const t = e.target;
      if (t.id === 'app-search') { A.appFilter.q = t.value; refreshAppList(); }
      if (t.matches('[data-image-widget] input[type="text"]')) {
        const widget = t.closest('[data-image-widget]');
        const preview = widget.querySelector('.aimg__preview');
        const v = t.value.trim();
        if (preview) preview.innerHTML = v ? `<img src="${esc(v)}" alt="">` : `<span class="aimg__empty">${icon('image')}<small>Нет изображения</small></span>`;
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (A.confirmResolver) { closeConfirm(false); return; }
        closeSide();
      }
      if (e.key === 'Enter' && A.confirmResolver) {
        const modal = document.querySelector('[data-modal-backdrop]');
        if (modal && e.target && !e.target.closest('[data-modal-cancel]')) { e.preventDefault(); closeConfirm(true); }
      }
    });
    window.addEventListener('hashchange', () => {
      if (!A.content) return;
      A.editor = null;
      renderSection();
    });
  }

  /* ======================================================================
     Загрузка
     ====================================================================== */
  async function boot() {
    bindEvents();
    try { A.token = sessionStorage.getItem(TOKEN_KEY) || ''; } catch (err) { A.token = ''; }
    if (!A.token) { renderLogin(); return; }
    const ok = await loadState();
    if (!ok) { if (!A.token) renderLogin(); return; }
    renderShell();
    renderSection();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
