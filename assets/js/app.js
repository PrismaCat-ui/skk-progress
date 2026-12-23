/* МАУ СКК «Прогресс» — публичный сайт (SPA без зависимостей) */
(function () {
  'use strict';

  /* ======================================================================
     Константы и утилиты
     ====================================================================== */
  const MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const DAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const DAYS_LABEL = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
  const A11Y_KEY = 'skk_a11y_v1';

  const ICONS = {
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    'arrow-right': '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    'arrow-up-right': '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
    ticket: '<path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a3 3 0 0 0 0 6v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a3 3 0 0 0 0-6Z"/><path d="M14 5v3M14 11v3M14 17v2"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h6"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>',
    waves: '<path d="M2 15c1.5 0 1.5-1.5 3-1.5s1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5"/><path d="M2 20c1.5 0 1.5-1.5 3-1.5s1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5"/><path d="M8 12V5a2 2 0 1 1 4 0M16 12V5a2 2 0 1 1 4 0"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 19h16"/>',
    building: '<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16"/><path d="M15 9h3a2 2 0 0 1 2 2v10"/><path d="M2 21h20"/><path d="M8 7h3M8 11h3M8 15h3"/>',
    shield: '<path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    vk: '<path d="M12.9 17.2c-5.1 0-8.4-3.5-8.6-9.4h2.6c.1 4.3 2.1 6.2 3.6 6.6V7.8h2.5v4.4c1.4-.2 2.9-1.8 3.4-4.4h2.5c-.4 2.9-2 4.6-3.1 5.4 1.1.6 2.9 2.2 3.6 4h-2.8c-.5-1.6-1.9-2.9-3.6-3.1v3.1Z" fill="currentColor" stroke="none"/>'
  };

  const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const pad2 = (n) => String(n).padStart(2, '0');
  const prefersReducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function parseIso(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    return m ? { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) } : null;
  }
  function todayIso() {
    const d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }
  function addDaysIso(iso, days) {
    const p = parseIso(iso);
    if (!p) return iso;
    const dt = new Date(p.y, p.m - 1, p.d + days);
    return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
  }
  function dateRu(iso, withYear) {
    const p = parseIso(iso);
    if (!p) return String(iso || '');
    return `${p.d} ${MONTHS_GEN[p.m - 1]}${withYear === false ? '' : ` ${p.y}`}`;
  }
  function eventRange(ev) {
    if (!ev.dateEnd || ev.dateEnd === ev.date) return dateRu(ev.date);
    const a = parseIso(ev.date), b = parseIso(ev.dateEnd);
    if (!a || !b) return dateRu(ev.date);
    if (a.y === b.y) return `${a.d} ${MONTHS_GEN[a.m - 1]} — ${b.d} ${MONTHS_GEN[b.m - 1]} ${b.y}`;
    return `${dateRu(ev.date, false)} ${a.y} — ${dateRu(ev.dateEnd)}`;
  }
  function eventIsPast(ev) {
    return (ev.dateEnd || ev.date) < todayIso();
  }
  function phoneHref(value) {
    let d = String(value || '').replace(/\D/g, '');
    if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1);
    if (d.length === 10) d = '7' + d;
    return d.length >= 10 ? `tel:+${d}` : '#';
  }
  function formatPhoneInput(value) {
    let d = String(value || '').replace(/\D/g, '');
    if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1);
    if (d.length === 10) d = '7' + d;
    if (d.length !== 11 || d[0] !== '7') return value;
    return `+7 (${d.slice(1, 4)}) ${d.slice(4, 7)}-${d.slice(7, 9)}-${d.slice(9, 11)}`;
  }
  function initials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '—';
    return (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
  }
  function plural(n, forms) {
    const a = Math.abs(n) % 100;
    const b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    if (b === 1) return forms[0];
    return forms[2];
  }

  /* Безопасный мини-Markdown: ## заголовок, - список, **жирный**, каждая строка — абзац */
  function md(src) {
    const lines = String(src || '').replace(/\r\n?/g, '\n').split('\n');
    let html = '';
    let list = [];
    const inline = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    const flushList = () => {
      if (list.length) { html += '<ul>' + list.map((li) => `<li>${inline(li)}</li>`).join('') + '</ul>'; list = []; }
    };
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) { flushList(); continue; }
      if (line.startsWith('## ')) { flushList(); html += `<h3>${inline(line.slice(3))}</h3>`; continue; }
      if (/^[-–—]\s+/.test(line)) { list.push(line.replace(/^[-–—]\s+/, '')); continue; }
      flushList();
      html += `<p>${inline(line)}</p>`;
    }
    flushList();
    return html;
  }

  /* ======================================================================
     Состояние
     ====================================================================== */
  const state = {
    content: null,
    filters: { eventsCat: 'all', showPast: false, servicesCat: 'all', scheduleObject: 'all', docsScope: 'all' },
    a11y: { on: false, scale: 1, scheme: 'wb', images: true },
    slider: null,
    els: {}
  };

  const c = () => state.content;
  const objectById = (id) => (c().objects || []).find((o) => o.id === id) || null;
  const serviceById = (id) => (c().services || []).find((s) => s.id === id) || null;
  const eventById = (id) => (c().events || []).find((e) => e.id === id) || null;
  const newsById = (id) => (c().news || []).find((n) => n.id === id) || null;
  const publishedEvents = () => (c().events || []).filter((e) => e.published);
  const publishedNews = () => (c().news || []).filter((n) => n.published);
  const sortEventsAsc = (a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || '');
  const sortEventsDesc = (a, b) => b.date.localeCompare(a.date);
  const sortNewsDesc = (a, b) => (Number(b.pinned) - Number(a.pinned)) || b.date.localeCompare(a.date);

  /* ======================================================================
     Режим для слабовидящих
     ====================================================================== */
  function loadA11y() {
    try {
      const raw = JSON.parse(localStorage.getItem(A11Y_KEY) || '{}');
      state.a11y = {
        on: raw.on === true,
        scale: [1, 1.15, 1.3].includes(Number(raw.scale)) ? Number(raw.scale) : 1,
        scheme: ['wb', 'bw', 'yb'].includes(raw.scheme) ? raw.scheme : 'wb',
        images: raw.images !== false
      };
    } catch (err) { /* localStorage недоступен — используем значения по умолчанию */ }
  }
  function saveA11y() {
    try { localStorage.setItem(A11Y_KEY, JSON.stringify(state.a11y)); } catch (err) { /* ignore */ }
  }
  function applyA11y() {
    const a = state.a11y;
    const root = document.documentElement;
    if (a.on) {
      root.setAttribute('data-a11y', 'on');
      root.setAttribute('data-a11y-scheme', a.scheme);
      root.setAttribute('data-a11y-images', a.images ? 'on' : 'off');
      root.style.fontSize = `${(16 * a.scale).toFixed(2)}px`;
    } else {
      root.removeAttribute('data-a11y');
      root.removeAttribute('data-a11y-scheme');
      root.removeAttribute('data-a11y-images');
      root.style.fontSize = '';
    }
    updateA11yPanel();
    document.querySelectorAll('[data-action="a11y-open"]').forEach((btn) => {
      btn.setAttribute('aria-pressed', a.on ? 'true' : 'false');
    });
    saveA11y();
  }
  function setA11y(patch) {
    Object.assign(state.a11y, patch);
    applyA11y();
  }
  function updateA11yPanel() {
    const panel = document.getElementById('a11y-panel');
    if (!panel) return;
    const a = state.a11y;
    panel.querySelectorAll('[data-action="a11y-scale"]').forEach((b) => b.classList.toggle('is-active', a.on && Number(b.dataset.scale) === a.scale));
    panel.querySelectorAll('[data-action="a11y-scheme"]').forEach((b) => b.classList.toggle('is-active', a.on && b.dataset.scheme === a.scheme));
    panel.querySelectorAll('[data-action="a11y-images"]').forEach((b) => b.classList.toggle('is-active', a.on && (b.dataset.value === 'on') === a.images));
  }

  /* ======================================================================
     Тосты, копирование, мета
     ====================================================================== */
  function toast(message, type) {
    let host = document.getElementById('toasts');
    if (!host) {
      host = document.createElement('div');
      host.id = 'toasts';
      host.className = 'toasts';
      host.setAttribute('role', 'status');
      host.setAttribute('aria-live', 'polite');
      document.body.appendChild(host);
    }
    const el = document.createElement('div');
    el.className = 'toast' + (type === 'error' ? ' toast--error' : '');
    el.innerHTML = icon(type === 'error' ? 'info' : 'check') + `<span>${esc(message)}</span>`;
    host.appendChild(el);
    setTimeout(() => { el.classList.add('is-leaving'); setTimeout(() => el.remove(), 280); }, 3800);
  }
  async function copyText(text, okMessage) {
    try {
      await navigator.clipboard.writeText(text);
      toast(okMessage || 'Скопировано');
    } catch (err) {
      toast('Не удалось скопировать автоматически — выделите текст вручную', 'error');
    }
  }
  function setMetaDescription(text) {
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', text || '');
  }

  /* ======================================================================
     Разметка шапки, подвала и оверлеев
     ====================================================================== */
  function navItems() {
    return [
      { key: 'objects', label: 'Объекты', href: '/objects', drop: 'objects' },
      { key: 'services', label: 'Услуги', href: '/services' },
      { key: 'afisha', label: 'Афиша', href: '/afisha' },
      { key: 'news', label: 'Новости', href: '/news' },
      { key: 'schedule', label: 'Расписание', href: '/schedule' },
      { key: 'school', label: 'Спортшкола', href: '/school', drop: 'school' },
      { key: 'about', label: 'Об учреждении', href: '/about', drop: 'about' },
      { key: 'contacts', label: 'Контакты', href: '/contacts' }
    ];
  }

  function dropdownHtml(kind) {
    const c1 = c();
    if (kind === 'objects') {
      const links = c1.objects.map((o) => `<a href="/objects/${esc(o.id)}" data-nav="/objects/${esc(o.id)}">${esc(o.name)}</a>`).join('');
      return `<div class="nav__drop nav__drop--wide"><div class="nav__drop-note">${c1.objects.length} ${plural(c1.objects.length, ['спортивный объект', 'спортивных объекта', 'спортивных объектов'])} комплекса</div>${links}<div class="nav__drop-note" style="padding-top:.45rem">${icon('pin')} Все объекты — на одной странице</div></div>`;
    }
    if (kind === 'school') {
      return `<div class="nav__drop">
        <a href="/school" data-nav="/school">О школе и тренеры</a>
        <a href="/school#schedule" data-nav="/school">Расписание занятий</a>
        <a href="/school#docs" data-nav="/documents">Документы школы</a>
        <a href="/school#antidoping" data-nav="/school">Антидопинг</a>
      </div>`;
    }
    return `<div class="nav__drop">
      <a href="/about" data-nav="/about">История и руководство</a>
      <a href="/documents" data-nav="/documents">Документы</a>
      <a href="/about#requisites" data-nav="/about">Реквизиты</a>
      <a href="/terrorism" data-nav="/terrorism">Противодействие терроризму</a>
      <a href="/corruption" data-nav="/corruption">Противодействие коррупции</a>
      <a href="/contacts" data-nav="/contacts">Контакты</a>
    </div>`;
  }

  function renderHeader() {
    const s = c().settings;
    const items = navItems();
    const navHtml = items.map((it) => {
      if (!it.drop) return `<div class="nav__item"><a class="nav__link" href="${it.href}" data-nav="${it.href}">${esc(it.label)}</a></div>`;
      return `<div class="nav__item"><a class="nav__link" href="${it.href}" data-nav="${it.href}" aria-haspopup="true">${esc(it.label)}${icon('chevron-down')}</a>${dropdownHtml(it.drop)}</div>`;
    }).join('');

    state.els.header.innerHTML = `
      <div class="topbar">
        <div class="container topbar__inner">
          <div class="topbar__group">
            <span class="topbar__item topbar__item--address">${icon('pin')} ${esc(s.addressShort)}</span>
            <span class="topbar__item topbar__item--hours">${icon('clock')} ${esc(s.hours)}</span>
          </div>
          <div class="topbar__group">
            <a class="topbar__phone" href="${esc(phoneHref(s.phone))}">${esc(s.phone)}</a>
            <button type="button" class="topbar__btn" data-action="open-search" aria-label="Поиск по сайту">${icon('search')}<span>Поиск</span></button>
            <button type="button" class="topbar__btn" data-action="a11y-open" aria-label="Версия для слабовидящих">${icon('eye')}<span>Для слабовидящих</span></button>
          </div>
        </div>
      </div>
      <div class="header" id="header-bar">
        <div class="container header__inner">
          <a href="/" class="brand" aria-label="${esc(s.name)} — на главную">
            <img class="brand__logo" src="/assets/img/logo.png" width="196" height="74" alt="Логотип МАУ СКК «Прогресс»">
            <span class="brand__text">
              <span class="brand__name">СКК «Прогресс»</span>
              <span class="brand__sub">Спортивно-культурный комплекс · ${esc(s.city)}</span>
            </span>
          </a>
          <nav class="nav" aria-label="Основная навигация">${navHtml}</nav>
          <div class="header__actions">
            <a class="btn btn--primary btn--sm header__cta" href="${esc(phoneHref(s.phone))}" aria-label="Позвонить: ${esc(s.phone)}">${icon('phone')} ${esc(s.phone)}</a>
            <button type="button" class="burger" data-action="open-menu" aria-label="Открыть меню" aria-expanded="false">${icon('menu')}</button>
          </div>
        </div>
      </div>`;
  }

  function renderFooter() {
    const s = c().settings;
    const objLinks = c().objects.map((o) => `<li><a href="/objects/${esc(o.id)}">${esc(o.name)}</a></li>`).join('');
    state.els.footer.innerHTML = `
      <div class="container">
        <div class="footer__top">
          <div>
            <a class="footer__logo" href="/" aria-label="На главную"><img src="/assets/img/logo.png" width="196" height="74" alt="МАУ СКК «Прогресс»"></a>
            <p class="footer__about">${esc(s.fullName)} — спорт и культура для жителей Глазова с ${esc(s.foundedYear)} года.</p>
            <p class="footer__udmurt">${esc(s.udmurtName)}</p>
            <a class="footer__vk" href="${esc(s.vk)}" target="_blank" rel="noopener noreferrer">${icon('vk')} Мы во «ВКонтакте»</a>
          </div>
          <div>
            <div class="footer__title">Наши объекты</div>
            <ul class="footer__list">${objLinks || '<li>Список объектов скоро появится</li>'}</ul>
          </div>
          <div>
            <div class="footer__title">Разделы</div>
            <ul class="footer__list">
              <li><a href="/services">Услуги и тарифы</a></li>
              <li><a href="/afisha">Афиша мероприятий</a></li>
              <li><a href="/news">Новости</a></li>
              <li><a href="/schedule">Расписание</a></li>
              <li><a href="/school">Спортивная школа</a></li>
              <li><a href="/documents">Документы</a></li>
              <li><a href="/about">Об учреждении</a></li>
              <li><a href="/contacts#feedback">Написать нам</a></li>
              <li><a href="/contacts">Контакты</a></li>
            </ul>
          </div>
          <div>
            <div class="footer__title">Контакты</div>
            <div class="footer__contacts">
              <div class="footer__contact">${icon('pin')}<span>${esc(s.address)}</span></div>
              <div class="footer__contact">${icon('phone')}<span><a href="${esc(phoneHref(s.phone))}">${esc(s.phone)}</a><br><span style="font-size:.8rem;opacity:.8">${esc(s.phone2Label)}: <a href="${esc(phoneHref(s.phone2))}">${esc(s.phone2)}</a></span></span></div>
              <div class="footer__contact">${icon('mail')}<span><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></span></div>
              <div class="footer__contact">${icon('clock')}<span>${esc(s.hours)}</span></div>
            </div>
          </div>
        </div>
        <div class="footer__bottom">
          <span>© ${new Date().getFullYear()} ${esc(s.name)}. Все права защищены.</span>
          <div class="footer__bottom-links">
            <a href="/privacy">Политика конфиденциальности</a>
            <a href="/terrorism">Безопасность</a>
            <button type="button" class="linklike" data-action="a11y-open">Версия для слабовидящих</button>
            <a href="/admin.html" rel="nofollow">Панель управления</a>
          </div>
        </div>
      </div>`;
  }

  function renderOverlays() {
    const s = c().settings;
    state.els.overlays.innerHTML = `
      <div class="mobile-menu" id="mobile-menu" hidden data-close-backdrop="menu">
        <div class="mobile-menu__panel" role="dialog" aria-modal="true" aria-label="Меню сайта">
          <div class="mobile-menu__head">
            <a href="/" aria-label="На главную"><img src="/assets/img/logo.png" width="196" height="74" alt="МАУ СКК «Прогресс»"></a>
            <button type="button" class="icon-btn" data-action="close-menu" aria-label="Закрыть меню">${icon('close')}</button>
          </div>
          <a class="mm-link" href="/" data-nav="/">Главная</a>
          <details class="mm-group">
            <summary class="mm-link">Объекты ${icon('chevron-down')}</summary>
            <div class="mm-sub">${c().objects.map((o) => `<a href="/objects/${esc(o.id)}">${esc(o.name)}</a>`).join('')}</div>
          </details>
          <a class="mm-link" href="/services" data-nav="/services">Услуги</a>
          <a class="mm-link" href="/afisha" data-nav="/afisha">Афиша</a>
          <a class="mm-link" href="/news" data-nav="/news">Новости</a>
          <a class="mm-link" href="/schedule" data-nav="/schedule">Расписание</a>
          <details class="mm-group">
            <summary class="mm-link">Спортшкола ${icon('chevron-down')}</summary>
            <div class="mm-sub">
              <a href="/school">О школе и тренеры</a>
              <a href="/school#schedule">Расписание занятий</a>
              <a href="/school#docs">Документы</a>
              <a href="/school#antidoping">Антидопинг</a>
            </div>
          </details>
          <details class="mm-group">
            <summary class="mm-link">Об учреждении ${icon('chevron-down')}</summary>
            <div class="mm-sub">
              <a href="/about">История и руководство</a>
              <a href="/documents">Документы</a>
              <a href="/about#requisites">Реквизиты</a>
              <a href="/terrorism">Противодействие терроризму</a>
              <a href="/corruption">Противодействие коррупции</a>
            </div>
          </details>
          <a class="mm-link" href="/contacts" data-nav="/contacts">Контакты</a>
          <div class="mobile-menu__foot">
            <a class="btn btn--primary btn--block" href="${esc(phoneHref(s.phone))}">${icon('phone')} Позвонить: ${esc(s.phone)}</a>
            <a class="btn btn--outline btn--sm" href="${esc(s.vk)}" target="_blank" rel="noopener noreferrer">${icon('vk')} Мы во «ВКонтакте»</a>
            <button type="button" class="btn btn--outline btn--sm" data-action="a11y-open">${icon('eye')} Версия для слабовидящих</button>
          </div>
        </div>
      </div>

      <div class="search-overlay" id="search-overlay" hidden data-close-backdrop="search">
        <div class="search-panel" role="dialog" aria-modal="true" aria-label="Поиск по сайту">
          <div class="search-input-wrap">
            ${icon('search')}
            <input class="search-input" id="search-input" type="search" placeholder="Объект, услуга, событие, новость…" autocomplete="off" aria-label="Поиск по сайту">
            <button type="button" class="icon-btn" data-action="close-search" aria-label="Закрыть поиск">${icon('close')}</button>
          </div>
          <div class="search-body" id="search-body"></div>
        </div>
      </div>

      <div class="a11y-panel" id="a11y-panel" role="dialog" aria-label="Настройки версии для слабовидящих" hidden>
        <div class="a11y-panel__head">
          <span class="a11y-panel__title">Особые настройки</span>
          <button type="button" class="icon-btn" data-action="a11y-close" aria-label="Закрыть настройки">${icon('close')}</button>
        </div>
        <div>
          <div class="a11y-label">Размер шрифта</div>
          <div class="a11y-opts">
            <button type="button" class="a11y-opt" data-action="a11y-scale" data-scale="1" aria-label="Обычный шрифт">A</button>
            <button type="button" class="a11y-opt" data-action="a11y-scale" data-scale="1.15" aria-label="Крупный шрифт">A+</button>
            <button type="button" class="a11y-opt" data-action="a11y-scale" data-scale="1.3" aria-label="Очень крупный шрифт">A++</button>
          </div>
        </div>
        <div>
          <div class="a11y-label">Цветовая схема</div>
          <div class="a11y-opts">
            <button type="button" class="a11y-opt" data-action="a11y-scheme" data-scheme="wb"><span class="a11y-swatch" style="background:#fff"></span>Ч/Б</button>
            <button type="button" class="a11y-opt" data-action="a11y-scheme" data-scheme="bw"><span class="a11y-swatch" style="background:#000"></span>Б/Ч</button>
            <button type="button" class="a11y-opt" data-action="a11y-scheme" data-scheme="yb"><span class="a11y-swatch" style="background:#000;border-color:#ffe14d;box-shadow:inset 0 0 0 3px #ffe14d"></span>Ж/Ч</button>
          </div>
        </div>
        <div>
          <div class="a11y-label">Изображения</div>
          <div class="a11y-opts">
            <button type="button" class="a11y-opt" data-action="a11y-images" data-value="on">Показывать</button>
            <button type="button" class="a11y-opt" data-action="a11y-images" data-value="off">Скрыть</button>
          </div>
        </div>
        <div class="a11y-panel__foot">
          <button type="button" class="btn btn--outline btn--sm" data-action="a11y-off">Обычная версия сайта</button>
        </div>
      </div>

      <div id="lightbox-host"></div>`;
    updateA11yPanel();
  }

  function updateHeaderActive(path) {
    document.querySelectorAll('.nav [data-nav]').forEach((a) => {
      const nav = a.dataset.nav;
      const active = nav === '/' ? path === '/' : (path === nav || path.startsWith(nav + '/'));
      a.classList.toggle('is-active', active);
    });
  }

  /* ======================================================================
     Общие фрагменты разметки
     ====================================================================== */
  const breadcrumbs = (items, light) => `<nav class="breadcrumbs${light ? ' breadcrumbs--light' : ''}" aria-label="Хлебные крошки">${items.map((it, i) => {
    const last = i === items.length - 1;
    const part = last ? `<span class="current" aria-current="page">${esc(it.label)}</span>` : `<a href="${esc(it.href)}">${esc(it.label)}</a>`;
    return part + (last ? '' : '<span class="sep">/</span>');
  }).join('')}</nav>`;

  function pageHero(opts) {
    return `<section class="page-hero${opts.compact ? ' page-hero--compact' : ''}">
      <div class="container">
        ${opts.crumbs ? breadcrumbs(opts.crumbs, true) : ''}
        ${opts.eyebrow ? `<div class="eyebrow">${esc(opts.eyebrow)}</div>` : ''}
        <div class="page-hero__inner">
          <h1>${esc(opts.title)}</h1>
          ${opts.lead ? `<p class="page-hero__lead">${esc(opts.lead)}</p>` : ''}
        </div>
      </div>
    </section>`;
  }

  function sectionHead(eyebrow, title, lead, linkHref, linkLabel) {
    return `<div class="section-head">
      <div class="section-head__title">
        <div class="eyebrow">${esc(eyebrow)}</div>
        <h2 class="h2">${esc(title)}</h2>
        ${lead ? `<p class="lead" style="margin-top:.75rem">${esc(lead)}</p>` : ''}
      </div>
      ${linkHref ? `<a class="link-more" href="${esc(linkHref)}">${esc(linkLabel || 'Подробнее')} ${icon('arrow-right')}</a>` : ''}
    </div>`;
  }

  function emptyState(title, text) {
    return `<div class="empty-state"><b>${esc(title)}</b>${esc(text || '')}</div>`;
  }

  function objectCard(o, featured) {
    const media = o.image
      ? `<img class="obj-card__img" src="${esc(o.image)}" alt="${esc(o.name)}" loading="lazy">`
      : `<div class="obj-card__media--empty">${esc((o.name || 'П').slice(0, 1))}</div>`;
    const tags = (o.tags || []).slice(0, featured ? 4 : 3).map((t) => `<span class="tag">${esc(t)}</span>`).join('');
    return `<a class="obj-card${featured ? ' obj-card--featured' : ''}" href="/objects/${esc(o.id)}">
      <div class="obj-card__media">${media}</div>
      ${o.category ? `<span class="obj-card__badge">${esc(o.category)}</span>` : ''}
      <div class="obj-card__body">
        <h3 class="obj-card__title">${esc(o.name)}</h3>
        ${o.tagline ? `<p class="obj-card__text">${esc(o.tagline)}</p>` : ''}
        <div class="obj-card__foot">
          <div class="obj-card__tags">${tags}</div>
          <span class="obj-card__more" aria-hidden="true">${icon('arrow-right')}</span>
        </div>
      </div>
    </a>`;
  }

  function eventCard(ev) {
    const past = eventIsPast(ev);
    const obj = objectById(ev.objectId);
    const p = parseIso(ev.date) || { d: '', m: 1 };
    const media = ev.image
      ? `<img class="event-card__img" src="${esc(ev.image)}" alt="${esc(ev.title)}" loading="lazy">`
      : `<div class="event-card__media--empty">${esc(ev.category || 'Событие')}</div>`;
    return `<a class="event-card${past ? ' is-past' : ''}" href="/afisha/${esc(ev.id)}">
      <div class="event-card__media">
        ${media}
        ${ev.category ? `<span class="event-chip">${esc(ev.category)}</span>` : ''}
        ${past ? '<span class="event-card__past">Завершено</span>' : ''}
        <span class="event-card__date"><b>${esc(p.d)}</b><span>${esc(MONTHS_SHORT[p.m - 1] || '')}</span></span>
      </div>
      <div class="event-card__body">
        <h3 class="event-card__title">${esc(ev.title)}</h3>
        ${ev.excerpt ? `<p class="event-card__text">${esc(ev.excerpt)}</p>` : ''}
        <div class="event-card__meta">
          <span class="meta-row">${icon('calendar')} ${esc(eventRange(ev))}${ev.time ? `, ${esc(ev.time)}` : ''}</span>
          <span class="meta-row">${icon('pin')} ${esc(obj ? obj.name : c().settings.addressShort)}</span>
        </div>
        <div class="event-card__foot">
          <span class="price-tag">${esc(ev.price || 'Уточняйте по телефону')}</span>
          <span class="card-link">Подробнее ${icon('arrow-right')}</span>
        </div>
      </div>
    </a>`;
  }

  function newsCard(n) {
    const media = n.image
      ? `<img class="news-card__img" src="${esc(n.image)}" alt="${esc(n.title)}" loading="lazy">`
      : `<div class="news-card__media--empty">${esc(n.category || 'Новости')}</div>`;
    return `<a class="news-card" href="/news/${esc(n.id)}">
      <div class="news-card__media">${media}${n.pinned ? '<span class="event-chip event-chip--red" style="top:.9rem;left:.9rem">Важно</span>' : ''}</div>
      <div class="news-card__body">
        <div class="news-card__meta">
          <span class="date">${icon('calendar')} ${esc(dateRu(n.date))}</span>
          ${n.category ? `<span class="news-card__cat">${esc(n.category)}</span>` : ''}
        </div>
        <h3 class="news-card__title">${esc(n.title)}</h3>
        ${n.excerpt ? `<p class="news-card__text">${esc(n.excerpt)}</p>` : ''}
        <span class="news-card__more">Читать ${icon('arrow-right')}</span>
      </div>
    </a>`;
  }

  function serviceCard(sv, opts) {
    const o = sv.objectId ? objectById(sv.objectId) : null;
    const details = (sv.details || []).map((d) => `<li>${esc(d)}</li>`).join('');
    const phoneTarget = o && o.phone ? o.phone.split(',')[0].trim() : c().settings.phone;
    return `<article class="service-card" id="service-${esc(sv.id)}">
      <div class="service-card__head">
        ${sv.category ? `<span class="cat-chip">${esc(sv.category)}</span>` : '<span></span>'}
        ${sv.badge ? `<span class="badge">${esc(sv.badge)}</span>` : ''}
      </div>
      <h3 class="service-card__title">${esc(sv.title)}</h3>
      ${o ? `<a class="meta-row" href="/objects/${esc(o.id)}">${icon('pin')} ${esc(o.name)}</a>` : ''}
      ${sv.description ? `<p class="service-card__desc">${esc(sv.description)}</p>` : ''}
      ${details && !opts?.hideDetails ? `<ul class="service-card__details">${details}</ul>` : ''}
      <div class="service-card__foot">
        <div>
          <span class="service-card__price-value">${esc(sv.price || 'По запросу')}</span>
          ${sv.unit ? `<span class="service-card__price-unit">${esc(sv.unit)}</span>` : ''}
        </div>
        <a class="btn btn--dark btn--sm" href="${esc(phoneHref(phoneTarget))}" aria-label="Позвонить по услуге «${esc(sv.title)}»: ${esc(phoneTarget)}">${icon('phone')} Позвонить</a>
      </div>
    </article>`;
  }

  function docItem(d) {
    const url = d.url || '';
    const isExternal = /^https?:\/\//i.test(url);
    const hasUrl = isExternal || (url.startsWith('/') && url.length > 1);
    const meta = [d.category, d.date, d.size].filter(Boolean).map((x) => `<span>${esc(x)}</span>`).join('');
    const action = hasUrl
      ? `<a class="doc-item__action" href="${esc(url)}" ${isExternal ? 'target="_blank" rel="noopener noreferrer"' : ''}>${icon(isExternal ? 'external' : 'download')} ${isExternal ? 'Открыть' : 'Скачать'}</a>`
      : '<span class="doc-item__action">Файл по запросу</span>';
    return `<div class="doc-item${hasUrl ? '' : ' doc-item--disabled'}">
      <span class="doc-item__icon">${icon('file')}</span>
      <div class="doc-item__body">
        <div class="doc-item__title">${esc(d.title)}</div>
        ${meta ? `<div class="doc-item__meta">${meta}</div>` : ''}
      </div>
      ${action}
    </div>`;
  }

  function personCard(p, i) {
    return `<div class="person-card">
      <span class="avatar${i % 3 === 1 ? ' avatar--cyan' : ''}" aria-hidden="true">${esc(initials(p.name))}</span>
      <div>
        <div class="person-card__name">${esc(p.name)}</div>
        ${p.role ? `<div class="person-card__role">${esc(p.role)}</div>` : ''}
        ${p.phone ? `<a class="person-card__phone" href="${esc(phoneHref(p.phone))}">${icon('phone')} ${esc(p.phone)}</a>` : ''}
        ${p.email ? `<a class="person-card__phone" href="mailto:${esc(p.email)}">${icon('mail')} ${esc(p.email)}</a>` : ''}
      </div>
    </div>`;
  }

  function faqHtml() {
    const items = c().faq || [];
    if (!items.length) return '';
    return `<div class="faq">${items.map((f) => `<details class="faq__item"><summary>${esc(f.q)}</summary><div class="faq__a">${esc(f.a)}</div></details>`).join('')}</div>`;
  }

  /* расписание: мини-блок по дням */
  function miniScheduleHtml(entries) {
    const byDay = DAYS_SHORT.map((_, idx) => entries.filter((e) => e.day === idx + 1).sort((a, b) => a.start.localeCompare(b.start)));
    const rows = byDay.map((list, idx) => {
      if (!list.length) return '';
      return `<div class="mini-schedule__row">
        <div class="mini-schedule__day">${DAYS_LABEL[idx]}</div>
        <div>${list.map((e) => {
          const obj = objectById(e.objectId);
          const sub = [e.audience, e.note, obj ? obj.name : ''].filter(Boolean).join(' · ');
          return `<div class="mini-slot"><b>${esc(e.start)}–${esc(e.end)}</b> ${esc(e.title)}${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
        }).join('')}</div>
      </div>`;
    }).join('');
    return rows ? `<div class="mini-schedule">${rows}</div>` : '';
  }

  /* «Сегодня» на главной */
  function todaySchedule() {
    const sch = c().schedule || [];
    const jsDay = new Date().getDay();
    const todayNum = jsDay === 0 ? 7 : jsDay;
    const now = new Date();
    const items = (day) => sch.filter((e) => e.day === day).sort((a, b) => a.start.localeCompare(b.start));
    let targetDay = todayNum;
    let isToday = true;
    if (!items(todayNum).length) {
      isToday = false;
      for (let off = 1; off <= 7; off++) {
        const d = ((todayNum - 1 + off) % 7) + 1;
        if (items(d).length) { targetDay = d; break; }
      }
    }
    const list = items(targetDay).slice(0, 4);
    return {
      isToday,
      dayLabel: isToday ? 'Сегодня' : `Ближайший день · ${DAYS_LABEL[targetDay - 1]}`,
      dateLabel: `${DAYS_LABEL[todayNum - 1]}, ${dateRu(todayIso(), false)}`,
      items: list
    };
  }

  /* ======================================================================
     Страницы
     ====================================================================== */
  function homePage() {
    const s = c().settings;
    const h = s.hero || { slides: [] };
    const slides = (h.slides || []).map((sl) => {
      const obj = sl.objectId ? objectById(sl.objectId) : null;
      return { image: sl.image, label: sl.label || (obj && obj.name) || '', href: obj ? `/objects/${obj.id}` : '/objects' };
    });
    const slideHtml = slides.length
      ? slides.map((sl, i) => `<div class="hero-slide${i === 0 ? ' is-active' : ''}" data-slide="${i}">
          <img src="${esc(sl.image)}" alt="${esc(sl.label)}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>
          <a class="hero-slide__label" href="${esc(sl.href)}">${esc(sl.label)} ${icon('arrow-up-right')}</a>
        </div>`).join('')
      : `<div class="hero-slide is-active"><img src="/assets/img/hero-arena.webp" alt="Ледовый дворец «Глазов Арена»"></div>`;
    const dots = slides.length > 1
      ? `<div class="hero-dots" role="group" aria-label="Слайды">${slides.map((sl, i) => `<button type="button" class="hero-dot${i === 0 ? ' is-active' : ''}" data-action="slider-go" data-index="${i}" aria-label="Слайд ${i + 1}: ${esc(sl.label)}"></button>`).join('')}</div>`
      : '';

    const tickerItems = String(s.ticker || '').split('·').map((x) => x.trim()).filter(Boolean);
    const tickerGroup = `<div class="ticker__group">${tickerItems.map((t) => `<span class="ticker__item">${esc(t)}</span><span class="ticker__dot"></span>`).join('')}</div>`;
    const ticker = tickerItems.length ? `<div class="ticker" aria-hidden="true"><div class="ticker__track">${tickerGroup}${tickerGroup}</div></div>` : '';

    const statsHtml = (s.stats || []).length
      ? `<div class="stats"><div class="container"><div class="stats__grid">${s.stats.map((st) => `<div class="stat"><div class="stat__value">${esc(st.value)}</div><div class="stat__label">${esc(st.label)}</div></div>`).join('')}</div></div></div>`
      : '';

    const obj = c().objects || [];
    const objectsSection = `<section class="section section--soft" id="objects">
      <div class="container">
        ${sectionHead('Наши объекты', 'Девять площадок — один комплекс', 'От ледовой арены и бассейна до стрелкового тира и манежа. Выберите объект — покажем описание, расписание и контакты.', '/objects', 'Все объекты')}
        ${obj.length ? `<div class="obj-grid">${obj.map((o, i) => objectCard(o, i === 0)).join('')}</div>` : emptyState('Объекты скоро появятся', 'Информация уже готовится к публикации.')}
      </div>
    </section>`;

    const allPublished = publishedEvents();
    const upcoming = allPublished.filter((e) => !eventIsPast(e)).sort(sortEventsAsc);
    const eventsList = upcoming.length ? upcoming.slice(0, 3) : allPublished.slice().sort(sortEventsDesc).slice(0, 3);
    const eventsSection = eventsList.length
      ? `<section class="section" id="events">
          <div class="container">
            ${sectionHead('Афиша', upcoming.length ? 'Ближайшие события' : 'События комплекса', 'Соревнования, массовые катания, турниры и праздники для всей семьи. Выбирайте событие и приходите — или запишитесь заранее.', '/afisha', 'Вся афиша')}
            <div class="event-grid">${eventsList.map(eventCard).join('')}</div>
          </div>
        </section>`
      : '';

    const services = (c().services || []).slice(0, 6);
    const servicesSection = services.length
      ? `<section class="section section--dark" id="services">
          <div class="container">
            ${sectionHead('Услуги и тарифы', 'Занимайтесь и отдыхайте в «Прогрессе»', 'Массовые катания, бассейн, спортивная школа, ГТО и аренда залов. Цены и условия — в карточках услуг, запись на услуги — по телефону или в кассе объекта.', '/services', 'Все услуги и тарифы')}
            <div class="service-grid service-grid--short">${services.map((sv) => serviceCard(sv)).join('')}</div>
            <p class="notice-line">${icon('info')} <span>Тарифы могут меняться — актуальные цены и наличие свободных мест уточняйте по телефону ${esc(s.phone)} или у администраторов объектов. Запись на услуги — по телефону или при личном обращении.</span></p>
          </div>
        </section>`
      : '';

    const today = todaySchedule();
    const todaySection = today.items.length
      ? `<section class="section section--soft" id="today">
          <div class="container today-panel">
            <div>
              <div class="eyebrow">Расписание</div>
              <h2 class="h2">${today.isToday ? 'Сегодня в «Прогрессе»' : 'Ближайшие занятия'}</h2>
              <p class="lead" style="margin-top:.8rem">Массовые катания, свободное плавание, секции и тренировки спортивной школы — всё расписание на неделю в одном месте.</p>
              <div class="btn-row" style="margin-top:1.4rem">
                <a class="btn btn--dark" href="/schedule">Всё расписание ${icon('arrow-right')}</a>
                <a class="btn btn--outline" href="/services">Услуги и тарифы</a>
              </div>
            </div>
            <div class="today-card">
              <div class="today-card__head">
                <span class="today-card__title">${esc(today.dayLabel)}</span>
                <span class="today-card__date">${esc(today.dateLabel)}</span>
              </div>
              ${today.items.map((e) => {
                const o = objectById(e.objectId);
                return `<div class="today-item">
                  <div class="today-item__time">${esc(e.start)}<span>до ${esc(e.end)}</span></div>
                  <div>
                    <div class="today-item__title">${esc(e.title)}</div>
                    <div class="today-item__meta">${esc([e.audience, e.note].filter(Boolean).join(' · '))}</div>
                    ${o ? `<a class="today-item__obj" href="/objects/${esc(o.id)}">${esc(o.name)}</a>` : ''}
                  </div>
                </div>`;
              }).join('')}
            </div>
          </div>
        </section>`
      : '';

    const school = c().school;
    const schoolSection = `<section class="section" id="school">
      <div class="container split">
        <div class="split__visual">
          <div class="split__img"><img src="/assets/img/objects/abk.webp" alt="Спортивный зал АБК — тренировки спортивной школы" loading="lazy"></div>
          <div class="split__float"><b>${esc(school.students)}</b><span>учащихся занимаются в спортивной школе бесплатно</span></div>
        </div>
        <div>
          <div class="eyebrow">Спортивная школа</div>
          <h2 class="h2">Мини-футбол и футзал для детей и подростков</h2>
          <p class="lead" style="margin-top:.9rem">${esc(school.lead)}</p>
          <ul class="check-list">
            <li>${icon('check')}<span>Бесплатное обучение по программам «Футбол» (футзал) с ${esc(school.founded)}</span></li>
            <li>${icon('check')}<span>${(school.coaches || []).length} ${plural((school.coaches || []).length, ['тренер-преподаватель', 'тренера-преподавателя', 'тренеров-преподавателей'])} и группы по годам рождения</span></li>
            <li>${icon('check')}<span>Тренировки в залах АБК и ФОК, участие в городских и республиканских турнирах</span></li>
          </ul>
          <div class="btn-row">
            <a class="btn btn--primary" href="/school">О школе и тренерах</a>
            <a class="btn btn--outline" href="${esc(phoneHref(school.headPhone || s.phone))}">${icon('phone')} Позвонить в школу</a>
          </div>
        </div>
      </div>
    </section>`;

    const newsList = publishedNews().slice().sort(sortNewsDesc).slice(0, 3);
    const newsSection = newsList.length
      ? `<section class="section section--soft" id="news">
          <div class="container">
            ${sectionHead('Новости', 'Что нового в «Прогрессе»', 'Итоги соревнований, объявления, изменения в расписании и жизни комплекса.', '/news', 'Все новости')}
            <div class="news-grid">${newsList.map(newsCard).join('')}</div>
          </div>
        </section>`
      : '';

    const promoSection = `<section class="section section--tight">
      <div class="container">
        <div class="promo-band">
          <div class="promo-band__content">
            <div class="eyebrow">Связаться с нами</div>
            <h2>Нужно арендовать лёд или зал, уточнить расписание?</h2>
            <p>Позвоните нам — администратор подскажет свободное время, стоимость и условия. Запись на услуги и в секции проводится по телефону или при личном обращении.</p>
          </div>
          <div class="promo-band__actions">
            <a class="btn btn--primary btn--lg" href="${esc(phoneHref(s.phone))}">${icon('phone')} Позвонить</a>
            <a class="btn btn--ghost" href="/contacts#feedback">${icon('send')} Написать нам</a>
            <a class="promo-band__phone" href="${esc(phoneHref(s.phone))}">${esc(s.phone)}</a>
          </div>
        </div>
      </div>
    </section>`;

    const links = s.links || [];
    const linksSection = links.length
      ? `<section class="section section--tight" style="padding-top:1rem">
          <div class="container">
            <div class="eyebrow">Полезные ссылки</div>
            <div class="link-grid">${links.map((l) => `<a class="link-card" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(l.label)}</span>${icon('arrow-up-right')}</a>`).join('')}</div>
          </div>
        </section>`
      : '';

    const html = `<section class="hero">
        <div class="hero__bg" aria-hidden="true"><span></span><span></span><span></span></div>
        <div class="container hero__inner">
          <div class="hero__content">
            <p class="hero__eyebrow">${esc(h.eyebrow || '')}</p>
            <h1 class="hero__title">${esc(h.title || '')} <span>${esc(h.titleAccent || '')}</span></h1>
            <p class="hero__text">${esc(h.text || '')}</p>
            <div class="hero__actions">
              <a class="btn btn--primary btn--lg" href="/objects">${icon('building')} Наши объекты</a>
              <a class="btn btn--ghost btn--lg" href="/afisha">Афиша мероприятий ${icon('arrow-right')}</a>
            </div>
            <div class="hero__chips">
              <a class="hero__chip" href="${obj.some((o) => o.id === 'ledovyj-dvorets') ? '/objects/ledovyj-dvorets' : '/objects'}">${icon('star')} Массовые катания</a>
              <a class="hero__chip" href="${obj.some((o) => o.id === 'bassejn') ? '/objects/bassejn' : '/objects'}">${icon('waves')} Бассейн</a>
              <a class="hero__chip" href="/school">${icon('users')} Спортивная школа</a>
              <a class="hero__chip" href="/services">${icon('ticket')} Услуги и цены</a>
            </div>
          </div>
          <div class="hero__visual">
            <div class="hero__stamp">с ${esc(s.foundedYear)} года<small>${esc(s.city)}</small></div>
            <div class="hero-slider" data-slider>${slideHtml}${dots}</div>
          </div>
        </div>
        ${ticker}
      </section>
      ${statsHtml}
      ${objectsSection}
      ${eventsSection}
      ${servicesSection}
      ${todaySection}
      ${schoolSection}
      ${newsSection}
      ${promoSection}
      ${linksSection}`;

    return {
      title: `${s.name} — официальный сайт`,
      description: `Спортивно-культурный комплекс «Прогресс» в Глазове: ледовая арена, бассейн, стадион, спортивная школа, афиша, расписание и контакты. ${s.addressShort}.`,
      html,
      after: initSlider
    };
  }

  function objectsPage() {
    const objs = c().objects || [];
    return {
      title: `Наши объекты — ${c().settings.name}`,
      description: 'Девять спортивных объектов МАУ СКК «Прогресс»: Ледовый дворец «Глазов Арена», бассейн, стадион, Дом спорта, АБК, тир, манеж, зал гимнастики и ФОК.',
      html: `${pageHero({
        crumbs: [{ label: 'Главная', href: '/' }, { label: 'Наши объекты' }],
        eyebrow: 'Наши объекты',
        title: 'Девять спортивных объектов комплекса',
        lead: 'Ледовая арена, плавательный бассейн, стадион, игровые и гимнастические залы, легкоатлетический манеж и стрелковый тир. Выберите объект, чтобы посмотреть описание, расписание и контакты.'
      })}
      <section class="section section--soft">
        <div class="container">
          ${objs.length ? `<div class="obj-grid">${objs.map((o, i) => objectCard(o, i === 0)).join('')}</div>` : emptyState('Объекты скоро появятся', 'Информация уже готовится к публикации.')}
          <p class="notice-line">${icon('info')} <span>Все объекты находятся в городе Глазове. Уточнить адрес и время работы можно в карточке объекта или по телефону ${esc(c().settings.phone)}.</span></p>
        </div>
      </section>`
    };
  }

  function objectPage(id) {
    const o = objectById(id);
    if (!o) return notFoundPage();
    const services = (c().services || []).filter((sv) => sv.objectId === o.id);
    const sch = (c().schedule || []).filter((e) => e.objectId === o.id);
    const gallery = (o.gallery && o.gallery.length ? o.gallery : [o.image]).filter(Boolean);
    const others = (c().objects || []).filter((x) => x.id !== o.id).slice(0, 4);
    const s = c().settings;
    const mainPhone = (o.phone || '').split(',')[0].trim();

    const facts = [
      o.address ? `<div class="fact-row">${icon('pin')}<div><b>Адрес:</b> ${esc(o.address)}</div></div>` : '',
      o.hours ? `<div class="fact-row">${icon('clock')}<div><b>Режим работы:</b> ${esc(o.hours)}</div></div>` : '',
      o.phone ? `<div class="fact-row">${icon('phone')}<div><b>Телефон:</b> <a href="${esc(phoneHref(mainPhone))}">${esc(o.phone)}</a>${o.phoneNote ? `<small>${esc(o.phoneNote)}</small>` : ''}</div></div>` : ''
    ].filter(Boolean).join('');

    const html = `<div class="detail-hero">
        <div class="container">
          ${breadcrumbs([{ label: 'Главная', href: '/' }, { label: 'Наши объекты', href: '/objects' }, { label: o.name }])}
          <div class="detail-hero__grid">
            <div>
              ${o.category ? `<span class="cat-chip">${esc(o.category)}</span>` : ''}
              <h1>${esc(o.name)}</h1>
              ${o.tagline ? `<p class="detail-hero__tagline">${esc(o.tagline)}</p>` : ''}
              ${facts ? `<div class="detail-facts">${facts}</div>` : ''}
              <div class="btn-row">
                <a class="btn btn--primary" href="${esc(phoneHref(mainPhone || s.phone))}">${icon('phone')} Позвонить: ${esc(mainPhone || s.phone)}</a>
                <a class="btn btn--outline" href="/contacts#feedback">${icon('send')} Задать вопрос</a>
              </div>
              ${(o.tags || []).length ? `<div class="tag-row">${o.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
            </div>
            <div class="detail-hero__media${o.image ? '' : ' detail-hero__media--empty'}">${o.image ? `<img src="${esc(o.image)}" alt="${esc(o.name)}" fetchpriority="high">` : esc(o.name.slice(0, 1))}</div>
          </div>
        </div>
      </div>
      <section class="section section--tight">
        <div class="container">
          <div class="detail-grid">
            <div>
              <h2 class="block-title">Об объекте</h2>
              <div class="prose">${o.description ? md(o.description) : '<p>Описание объекта скоро появится.</p>'}</div>
              ${(o.features || []).length ? `<h2 class="block-title mt-3">Что здесь есть</h2>
                <ul class="check-list check-list--cols">${o.features.map((f) => `<li>${icon('check')}<span>${esc(f)}</span></li>`).join('')}</ul>` : ''}
              ${gallery.length > 1 ? `<h2 class="block-title mt-3">Фотогалерея</h2>
                <div class="gallery">${gallery.map((g, i) => `<button type="button" class="gallery__item" data-action="lightbox-open" data-src="${esc(g)}" aria-label="Открыть фотографию ${i + 1}"><img src="${esc(g)}" alt="${esc(o.name)} — фото ${i + 1}" loading="lazy"></button>`).join('')}</div>` : ''}
            </div>
            <aside class="aside-card">
              <div class="aside-card__title">Аренда и вопросы</div>
              <p style="font-size:.9rem;color:var(--muted);line-height:1.55">Хотите арендовать зал или лёд, уточнить расписание и стоимость? Позвоните администратору — подскажем свободное время и условия. Запись на услуги проводится по телефону или при личном обращении.</p>
              ${mainPhone ? `<a class="btn btn--primary" href="${esc(phoneHref(mainPhone))}">${icon('phone')} ${esc(mainPhone)}</a>` : ''}
              ${o.phone && o.phone.includes(',') ? `<a class="btn btn--outline" href="${esc(phoneHref(o.phone.split(',')[1]))}">${icon('phone')} ${esc(o.phone.split(',').slice(1).join(',').trim())}</a>` : ''}
              <a class="btn btn--outline" href="/contacts#feedback">${icon('send')} Написать нам</a>
              <a class="btn btn--outline" href="${esc(s.vk)}" target="_blank" rel="noopener noreferrer">${icon('vk')} Мы во «ВКонтакте»</a>
              <div class="aside-card__row">${icon('pin')}<div><b>Адрес</b>${esc(o.address || s.address)}</div></div>
              ${o.hours ? `<div class="aside-card__row">${icon('clock')}<div><b>Режим работы</b>${esc(o.hours)}</div></div>` : ''}
            </aside>
          </div>

          ${sch.length ? `<div class="mt-3">
            <div class="section-head" style="margin-bottom:1rem">
              <div class="section-head__title"><div class="eyebrow">Расписание</div><h2 class="h2" style="font-size:clamp(1.6rem,2.6vw,2.2rem)">Расписание на объекте</h2></div>
              <a class="link-more" href="/schedule">Общее расписание ${icon('arrow-right')}</a>
            </div>
            ${miniScheduleHtml(sch)}
            <p class="schedule-note">${icon('info')}<span>В расписании возможны изменения — уточняйте по телефону ${esc(mainPhone || s.phone)}.</span></p>
          </div>` : ''}

          ${services.length ? `<div class="mt-3">
            <div class="section-head" style="margin-bottom:1.2rem">
              <div class="section-head__title"><div class="eyebrow">Услуги</div><h2 class="h2" style="font-size:clamp(1.6rem,2.6vw,2.2rem)">Услуги на объекте</h2></div>
              <a class="link-more" href="/services">Все услуги ${icon('arrow-right')}</a>
            </div>
            <div class="service-grid">${services.slice(0, 3).map((sv) => serviceCard(sv)).join('')}</div>
          </div>` : ''}
        </div>
      </section>
      ${others.length ? `<section class="section section--soft section--tight">
        <div class="container">
          ${sectionHead('Другие объекты', 'Рядом с вами', '', '/objects', 'Все объекты')}
          <div class="obj-grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">${others.map((x) => objectCard(x, false)).join('')}</div>
        </div>
      </section>` : ''}`;

    return {
      title: `${o.name} — ${s.name}`,
      description: o.tagline || `${o.name}: адрес, режим работы, расписание, услуги и телефоны для связи.`,
      html
    };
  }

  function servicesPage(query) {
    const all = c().services || [];
    const cats = [];
    all.forEach((sv) => { if (sv.category && !cats.includes(sv.category)) cats.push(sv.category); });
    let active = state.filters.servicesCat;
    if (query && query.category && cats.includes(query.category)) { active = query.category; state.filters.servicesCat = active; }
    if (active !== 'all' && !cats.includes(active)) { active = 'all'; state.filters.servicesCat = 'all'; }
    const list = active === 'all' ? all : all.filter((sv) => sv.category === active);
    const chips = [`<button type="button" class="filter-chip${active === 'all' ? ' is-active' : ''}" data-action="filter" data-filter="servicesCat" data-value="all">Все услуги<span class="filter-chip__count">${all.length}</span></button>`]
      .concat(cats.map((cat) => {
        const n = all.filter((sv) => sv.category === cat).length;
        return `<button type="button" class="filter-chip${active === cat ? ' is-active' : ''}" data-action="filter" data-filter="servicesCat" data-value="${esc(cat)}">${esc(cat)}<span class="filter-chip__count">${n}</span></button>`;
      })).join('');

    return {
      title: `Услуги и тарифы — ${c().settings.name}`,
      description: 'Массовые катания, бассейн, спортивная школа, ГТО, аренда льда и залов — услуги и тарифы МАУ СКК «Прогресс».',
      html: `${pageHero({
        crumbs: [{ label: 'Главная', href: '/' }, { label: 'Услуги и тарифы' }],
        eyebrow: 'Услуги и тарифы',
        title: 'Услуги комплекса «Прогресс»',
        lead: 'Массовые катания и бассейн, обучение плаванию и спортивная школа, ГТО, аренда льда и залов. Цены и условия — в карточках услуг. Запись на услуги — по телефону или при личном обращении в кассу объекта.'
      })}
      <section class="section section--soft">
        <div class="container">
          <div class="filters" role="group" aria-label="Фильтр услуг по категориям">${chips}</div>
          ${list.length ? `<div class="service-grid">${list.map((sv) => serviceCard(sv)).join('')}</div>` : emptyState('Услуги не найдены', 'Попробуйте выбрать другую категорию или позвоните нам.')}
          <p class="notice-line">${icon('info')} <span>Тарифы носят информационный характер и могут меняться — актуальные цены и наличие свободных мест уточняйте по телефону ${esc(c().settings.phone)} или у администраторов объектов. Оплата производится в кассе.</span></p>
        </div>
      </section>`
    };
  }

  function eventsPage() {
    const all = publishedEvents();
    const cats = [];
    all.forEach((e) => { if (e.category && !cats.includes(e.category)) cats.push(e.category); });
    const { eventsCat, showPast } = state.filters;
    const visible = all.filter((e) => (showPast || !eventIsPast(e)) && (eventsCat === 'all' || e.category === eventsCat)).sort((a, b) => {
      const pa = eventIsPast(a), pb = eventIsPast(b);
      if (pa !== pb) return pa ? 1 : -1;
      return pa ? sortEventsDesc(a, b) : sortEventsAsc(a, b);
    });
    const upcomingCount = all.filter((e) => !eventIsPast(e)).length;
    const pastCount = all.length - upcomingCount;
    const scope = all.filter((e) => showPast || !eventIsPast(e));
    const chips = [`<button type="button" class="filter-chip${eventsCat === 'all' ? ' is-active' : ''}" data-action="filter" data-filter="eventsCat" data-value="all">Все<span class="filter-chip__count">${scope.length}</span></button>`]
      .concat(cats.map((cat) => {
        const n = scope.filter((e) => e.category === cat).length;
        return `<button type="button" class="filter-chip${eventsCat === cat ? ' is-active' : ''}" data-action="filter" data-filter="eventsCat" data-value="${esc(cat)}">${esc(cat)}<span class="filter-chip__count">${n}</span></button>`;
      }))
      .concat(`<button type="button" class="filter-chip filter-chip--ghost${showPast ? ' is-active' : ''}" data-action="events-past" aria-pressed="${showPast}">${showPast ? 'Скрыть прошедшие' : `Показать прошедшие (${pastCount})`}</button>`)
      .join('');

    return {
      title: `Афиша мероприятий — ${c().settings.name}`,
      description: 'Спортивные и культурные события комплекса «Прогресс»: соревнования, массовые катания, праздники и турниры.',
      html: `${pageHero({
        crumbs: [{ label: 'Главная', href: '/' }, { label: 'Афиша мероприятий' }],
        eyebrow: 'Афиша',
        title: 'Мероприятия комплекса',
        lead: 'Массовые катания и соревнования, турниры и праздники для всей семьи. Следите за анонсами — мы регулярно добавляем новые события.'
      })}
      <section class="section section--soft">
        <div class="container">
          <div class="filters" role="group" aria-label="Фильтр мероприятий">${chips}</div>
          ${visible.length ? `<div class="event-grid">${visible.map(eventCard).join('')}</div>` : emptyState('Мероприятий пока нет', showPast || eventsCat !== 'all' ? 'Попробуйте изменить фильтр или загляните позже.' : 'Скоро здесь появятся новые события — загляните позже.')}
        </div>
      </section>`
    };
  }

  function eventPage(id) {
    const ev = eventById(id);
    if (!ev || !ev.published) return notFoundPage();
    const obj = objectById(ev.objectId);
    const s = c().settings;
    const past = eventIsPast(ev);
    const others = publishedEvents().filter((e) => e.id !== ev.id && !eventIsPast(e)).sort(sortEventsAsc).slice(0, 3);
    const fallbackOthers = others.length ? others : publishedEvents().filter((e) => e.id !== ev.id).sort(sortEventsDesc).slice(0, 3);

    const html = `${pageHero({
      compact: true,
      crumbs: [{ label: 'Главная', href: '/' }, { label: 'Афиша', href: '/afisha' }, { label: ev.title }],
      title: ev.title,
      lead: ev.excerpt || ''
    })}
    <section class="section section--tight">
      <div class="container">
        <div class="article-layout">
          <article>
            ${ev.image ? `<div class="article-media"><img src="${esc(ev.image)}" alt="${esc(ev.title)}"></div>` : ''}
            <div class="article-meta">
              ${ev.category ? `<span class="pill">${esc(ev.category)}</span>` : ''}
              <span>${icon('calendar')} ${esc(eventRange(ev))}</span>
              ${ev.age ? `<span>${esc(ev.age)}</span>` : ''}
              ${past ? '<span class="pill" style="background:#f1f4f9;color:#5c6b86">Событие завершено</span>' : ''}
            </div>
            <div class="prose">${ev.description ? md(ev.description) : `<p>${esc(ev.excerpt || '')}</p>`}</div>
            <div class="share-row">
              <button type="button" class="btn btn--outline btn--sm" data-action="copy-link">${icon('copy')} Скопировать ссылку</button>
              ${!past ? `<button type="button" class="btn btn--outline btn--sm" data-action="event-ics" data-id="${esc(ev.id)}">${icon('calendar')} В календарь</button>` : ''}
              <a class="btn btn--outline btn--sm" href="/afisha">${icon('arrow-right')} Ко всем мероприятиям</a>
            </div>
          </article>
          <aside class="aside-card">
            <div class="aside-card__title">${past ? 'Событие завершено' : 'Приходите на событие'}</div>
            <div class="aside-card__row">${icon('calendar')}<div><b>Когда</b>${esc(eventRange(ev))}${ev.time ? `<br>${esc(ev.time)}` : ''}</div></div>
            <div class="aside-card__row">${icon('pin')}<div><b>Где</b>${obj ? `<a href="/objects/${esc(obj.id)}" style="text-decoration:underline">${esc(obj.name)}</a><br>${esc(obj.address || '')}` : esc(s.address)}</div></div>
            <div class="aside-card__row">${icon('ticket')}<div><b>Стоимость</b>${esc(ev.price || 'Уточняйте по телефону')}${ev.age ? ` · ${esc(ev.age)}` : ''}</div></div>
            ${!past ? `<a class="btn btn--primary" href="${esc(phoneHref(s.phone))}">${icon('phone')} ${esc(s.phone)}</a>
            <a class="btn btn--outline" href="/contacts#feedback">${icon('send')} Задать вопрос</a>` : `<a class="btn btn--outline" href="/afisha">${icon('calendar')} Смотреть афишу</a>`}
            ${obj && obj.phone ? `<a class="btn btn--outline" href="${esc(phoneHref(obj.phone.split(',')[0]))}">${icon('phone')} ${esc(obj.phone.split(',')[0].trim())}</a>` : ''}
            <p style="font-size:.82rem;color:var(--muted);line-height:1.5">${esc(past ? 'Событие уже прошло. Загляните в афишу — впереди новые встречи.' : 'Подробности и стоимость уточняйте по телефону. Запись на услуги — по телефону или в кассе объекта.')}</p>
          </aside>
        </div>
      </div>
    </section>
    ${fallbackOthers.length ? `<section class="section section--soft section--tight">
      <div class="container">
        ${sectionHead('Афиша', 'Другие события', '', '/afisha', 'Вся афиша')}
        <div class="event-grid">${fallbackOthers.map(eventCard).join('')}</div>
      </div>
    </section>` : ''}`;

    return {
      title: `${ev.title} — ${s.name}`,
      description: ev.excerpt || `${ev.title}: ${eventRange(ev)}, ${obj ? obj.name : s.addressShort}.`,
      html
    };
  }

  function newsPage() {
    const all = publishedNews().slice().sort(sortNewsDesc);
    const cats = [];
    all.forEach((n) => { if (n.category && !cats.includes(n.category)) cats.push(n.category); });
    const active = cats.includes(state.filters.newsCat) ? state.filters.newsCat : 'all';
    const list = active === 'all' ? all : all.filter((n) => n.category === active);
    const chips = [`<button type="button" class="filter-chip${active === 'all' ? ' is-active' : ''}" data-action="filter" data-filter="newsCat" data-value="all">Все новости<span class="filter-chip__count">${all.length}</span></button>`]
      .concat(cats.map((cat) => `<button type="button" class="filter-chip${active === cat ? ' is-active' : ''}" data-action="filter" data-filter="newsCat" data-value="${esc(cat)}">${esc(cat)}<span class="filter-chip__count">${all.filter((n) => n.category === cat).length}</span></button>`)).join('');

    return {
      title: `Новости — ${c().settings.name}`,
      description: 'Новости и объявления МАУ СКК «Прогресс»: соревнования, набор в секции, изменения в расписании.',
      html: `${pageHero({
        crumbs: [{ label: 'Главная', href: '/' }, { label: 'Новости' }],
        eyebrow: 'Пресс-центр',
        title: 'Новости и объявления',
        lead: 'Итоги соревнований, набор в секции, изменения в расписании и события комплекса.'
      })}
      <section class="section section--soft">
        <div class="container">
          ${all.length ? `<div class="filters" role="group" aria-label="Фильтр новостей по рубрикам">${chips}</div>` : ''}
          ${list.length ? `<div class="news-grid">${list.map(newsCard).join('')}</div>` : emptyState('Новостей пока нет', 'Загляните позже — мы регулярно публикуем новости комплекса.')}
        </div>
      </section>`
    };
  }

  function newsItemPage(id) {
    const n = newsById(id);
    if (!n || !n.published) return notFoundPage();
    const s = c().settings;
    const others = publishedNews().filter((x) => x.id !== n.id).sort(sortNewsDesc).slice(0, 5);
    return {
      title: `${n.title} — ${s.name}`,
      description: n.excerpt || `${n.title} — новости ${s.name}.`,
      html: `${pageHero({
        compact: true,
        crumbs: [{ label: 'Главная', href: '/' }, { label: 'Новости', href: '/news' }, { label: n.title }],
        title: n.title
      })}
      <section class="section section--tight">
        <div class="container">
          <div class="article-layout">
            <article>
              <div class="article-meta">
                <span class="pill">${icon('calendar')} ${esc(dateRu(n.date))}</span>
                ${n.category ? `<span class="news-card__cat">${esc(n.category)}</span>` : ''}
              </div>
              ${n.image ? `<div class="article-media"><img src="${esc(n.image)}" alt="${esc(n.title)}"></div>` : ''}
              ${n.excerpt ? `<p class="lead" style="margin-bottom:1.2rem;max-width:none">${esc(n.excerpt)}</p>` : ''}
              <div class="prose">${n.body ? md(n.body) : ''}</div>
              <div class="share-row">
                <button type="button" class="btn btn--outline btn--sm" data-action="copy-link">${icon('copy')} Скопировать ссылку</button>
                <a class="btn btn--outline btn--sm" href="/news">${icon('arrow-right')} Все новости</a>
              </div>
            </article>
            <aside class="aside-card">
              <div class="aside-card__title">Другие новости</div>
              ${others.length ? `<div class="side-list">${others.map((x) => `<a href="/news/${esc(x.id)}"><b>${esc(x.title)}</b><span>${esc(dateRu(x.date))}${x.category ? ' · ' + esc(x.category) : ''}</span></a>`).join('')}</div>` : '<p style="font-size:.9rem;color:var(--muted)">Других новостей пока нет.</p>'}
              <a class="btn btn--primary" href="/afisha">${icon('calendar')} Афиша мероприятий</a>
              <a class="btn btn--outline" href="/contacts">${icon('phone')} Контакты</a>
            </aside>
          </div>
        </div>
      </section>`
    };
  }

  function schedulePage() {
    const sch = c().schedule || [];
    const usedObjects = [];
    sch.forEach((e) => { if (e.objectId && !usedObjects.includes(e.objectId)) usedObjects.push(e.objectId); });
    const active = state.filters.scheduleObject !== 'all' && usedObjects.includes(state.filters.scheduleObject) ? state.filters.scheduleObject : 'all';
    const list = active === 'all' ? sch : sch.filter((e) => e.objectId === active);
    const jsDay = new Date().getDay();
    const todayNum = jsDay === 0 ? 7 : jsDay;

    const chips = [`<button type="button" class="filter-chip${active === 'all' ? ' is-active' : ''}" data-action="filter" data-filter="scheduleObject" data-value="all">Все объекты<span class="filter-chip__count">${sch.length}</span></button>`]
      .concat(usedObjects.map((oid) => {
        const o = objectById(oid);
        const n = sch.filter((e) => e.objectId === oid).length;
        return `<button type="button" class="filter-chip${active === oid ? ' is-active' : ''}" data-action="filter" data-filter="scheduleObject" data-value="${esc(oid)}">${esc(o ? o.name : oid)}<span class="filter-chip__count">${n}</span></button>`;
      })).join('');

    const columns = DAYS_SHORT.map((short, idx) => {
      const day = idx + 1;
      const entries = list.filter((e) => e.day === day).sort((a, b) => a.start.localeCompare(b.start));
      const isToday = day === todayNum;
      return `<div class="day-col${isToday ? ' is-today' : ''}">
        <div class="day-col__head"><span class="day-col__name">${DAYS_LABEL[idx]}</span>${isToday ? '<span class="day-col__today">Сегодня</span>' : ''}</div>
        ${entries.length ? entries.map((e) => {
          const o = objectById(e.objectId);
          const school = /спортивная школа|тренер/i.test(e.title + ' ' + e.note);
          return `<div class="slot${school ? ' slot--school' : ''}">
            <span class="slot__time">${esc(e.start)}–${esc(e.end)}</span>
            <span class="slot__title">${esc(e.title)}</span>
            ${e.audience ? `<span class="slot__meta">${esc(e.audience)}</span>` : ''}
            ${e.note ? `<span class="slot__meta">${esc(e.note)}</span>` : ''}
            ${o ? `<a class="slot__object" href="/objects/${esc(o.id)}">${esc(o.name)}</a>` : ''}
          </div>`;
        }).join('') : '<span class="day-col__empty">Занятий нет</span>'}
      </div>`;
    }).join('');

    return {
      title: `Расписание занятий — ${c().settings.name}`,
      description: 'Расписание массовых катаний, свободного плавания, секций и спортивной школы МАУ СКК «Прогресс» на неделю.',
      html: `${pageHero({
        crumbs: [{ label: 'Главная', href: '/' }, { label: 'Расписание' }],
        eyebrow: 'Расписание',
        title: 'Расписание на неделю',
        lead: 'Сеансы массового катания, свободного плавания, занятия секций и спортивной школы. Выберите объект, чтобы отфильтровать расписание.'
      })}
      <section class="section section--soft">
        <div class="container">
          <div class="filters" role="group" aria-label="Фильтр расписания по объектам">${chips}</div>
          ${sch.length ? `<div class="week-board">${columns}</div>` : emptyState('Расписание скоро появится', 'Уточнить время занятий можно по телефону.')}
          <p class="schedule-note">${icon('info')}<span>В расписании возможны изменения. Уточняйте время сеансов по телефону ${esc(c().settings.phone)} или у администраторов объектов. Расписание спортивной школы — в разделе <a href="/school#schedule" style="text-decoration:underline">«Спортивная школа»</a>.</span></p>
          <div class="btn-row mt-2">
            <a class="btn btn--primary" href="/services">${icon('ticket')} Услуги и тарифы</a>
            <a class="btn btn--outline" href="/contacts">${icon('phone')} Контакты и телефоны</a>
          </div>
        </div>
      </section>`
    };
  }

  function coachCard(coach) {
    const photo = coach.photo
      ? `<div class="coach-card__photo"><img src="${esc(coach.photo)}" alt="${esc(coach.name)}" loading="lazy"></div>`
      : `<div class="coach-card__photo coach-card__photo--empty">${esc(initials(coach.name))}</div>`;
    return `<article class="coach-card">
      ${photo}
      <div class="coach-card__body">
        <h3 class="coach-card__name">${esc(coach.name)}</h3>
        ${coach.role ? `<div class="coach-card__role">${esc(coach.role)}</div>` : ''}
        <div class="coach-card__info">
          ${coach.groups ? `<div>${esc(coach.groups)}</div>` : ''}
          ${[coach.experience, coach.education].filter(Boolean).map((x) => `<div>${esc(x)}</div>`).join('')}
        </div>
      </div>
    </article>`;
  }

  function schoolPage() {
    const sc = c().school;
    const s = c().settings;
    const docs = (c().documents || []).filter((d) => d.scope === 'school');
    const schoolSchedule = (c().schedule || []).filter((e) => /спортивная школа|тренер/i.test(e.title + ' ' + e.note));
    const facts = [
      ['Учредитель', sc.founder],
      ['Дата создания', sc.founded],
      ['Учащихся', `${sc.students} ${plural(Number(sc.students) || 0, ['учащийся', 'учащихся', 'учащихся'])}`],
      ['Адрес', sc.address],
      ['Форма и язык обучения', `${sc.form} · ${sc.language}`],
      ['Руководитель', `${sc.head}${sc.headPhone ? ' · ' + sc.headPhone : ''}`]
    ];

    const html = `${pageHero({
      crumbs: [{ label: 'Главная', href: '/' }, { label: 'Спортивная школа' }],
      eyebrow: 'Спортивная школа',
      title: sc.title,
      lead: sc.lead
    })}
    <section class="section section--tight">
      <div class="container">
        <div class="facts-grid">
          ${facts.map(([label, value]) => `<div class="fact-card"><div class="fact-card__label">${esc(label)}</div><div class="fact-card__value">${esc(value)}</div></div>`).join('')}
        </div>
      </div>
    </section>
    <section class="section section--tight" style="padding-top:0">
      <div class="container">
        <nav class="pills-nav" aria-label="Разделы страницы">
          <a href="#about">О школе</a>
          <a href="#coaches">Тренеры</a>
          <a href="#schedule">Расписание</a>
          <a href="#docs">Документы</a>
          <a href="#antidoping">Антидопинг</a>
          <a href="#join">Как поступить</a>
        </nav>

        <div id="about" class="anchor split-2">
          <div>
            <h2 class="block-title">О спортивной школе</h2>
            <div class="prose">${md(sc.about)}</div>
            ${(sc.programs || []).length ? `<h2 class="block-title mt-2" style="font-size:1.3rem">Программы обучения</h2>
              <ul class="check-list">${sc.programs.map((p) => `<li>${icon('check')}<span>${esc(p)}</span></li>`).join('')}</ul>` : ''}
            <div class="btn-row">
              <a class="btn btn--primary" href="${esc(phoneHref(sc.headPhone || s.phone))}">${icon('phone')} Позвонить: ${esc(sc.headPhone || s.phone)}</a>
              <a class="btn btn--outline" href="/contacts#feedback">${icon('send')} Написать нам</a>
            </div>
          </div>
          <div class="aside-card" style="position:static">
            <div class="aside-card__title">Как поступить</div>
            <div class="prose" style="font-size:.92rem">${md(sc.admission)}</div>
            <a class="btn btn--primary" href="${esc(phoneHref(sc.headPhone || s.phone))}">${icon('phone')} Позвонить в школу</a>
            <a class="btn btn--outline" href="/contacts#feedback">${icon('send')} Написать нам</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--soft" id="coaches">
      <div class="container anchor">
        ${sectionHead('Тренеры', 'Педагогический состав', 'Тренеры-преподаватели спортивной школы — опытные специалисты, которые ведут группы по годам рождения.')}
        ${(sc.coaches || []).length ? `<div class="coach-grid">${sc.coaches.map(coachCard).join('')}</div>` : emptyState('Состав тренеров скоро появится', '')}
      </div>
    </section>

    <section class="section" id="schedule">
      <div class="container anchor">
        ${sectionHead('Расписание', 'Расписание занятий спортивной школы', 'Занятия проходят в спортивных залах АБК (ул. Парковая, 45а) и ФОК (ул. Карла Маркса, 14а).')}
        ${schoolSchedule.length ? miniScheduleHtml(schoolSchedule) : emptyState('Расписание занятий уточняйте по телефону', esc(sc.headPhone || s.phone))}
        <p class="schedule-note">${icon('info')}<span>Возможны изменения в расписании — уточняйте у тренера-преподавателя или по телефону ${esc(sc.headPhone || s.phone)}.</span></p>
      </div>
    </section>

    <section class="section section--soft" id="docs">
      <div class="container anchor">
        ${sectionHead('Документы', 'Документы спортивной школы', 'Локальные акты, образовательные программы, порядок приёма и отчисления.', '/documents?scope=school', 'Все документы')}
        ${docs.length ? `<div class="doc-list">${docs.slice(0, 8).map(docItem).join('')}</div>` : emptyState('Документы скоро появятся', '')}
      </div>
    </section>

    <section class="section" id="antidoping">
      <div class="container anchor anti-grid">
        <div>
          <div class="eyebrow">Антидопинг</div>
          <h2 class="h2 mb-2">Чистый спорт</h2>
          <div class="prose">${md(sc.antidoping)}</div>
        </div>
        <aside class="aside-card" style="position:static">
          <div class="aside-card__title">Полезные ссылки</div>
          <div class="aside-card__row">${icon('shield')}<div><b>РАА «РУСАДА»</b>Официальные материалы и онлайн-курсы</div></div>
          <a class="btn btn--outline" href="https://rusada.ru/" target="_blank" rel="noopener noreferrer">${icon('external')} rusada.ru</a>
          <a class="btn btn--outline" href="/documents?scope=school">Документы школы</a>
        </aside>
      </div>
    </section>

    <section class="section section--tight" id="join">
      <div class="container anchor">
        <div class="promo-band">
          <div class="promo-band__content">
            <div class="eyebrow">Набор в спортивную школу</div>
            <h2>Хотите записать ребёнка на мини-футбол (футзал)?</h2>
            <p>Занятия бесплатные, группы формируются по годам рождения. Позвоните заведующему школой или напишите нам — подскажем, есть ли места в группе вашего года рождения, и пригласим на первую тренировку. Онлайн-записи нет: запись проводится по телефону или при личном обращении.</p>
          </div>
          <div class="promo-band__actions">
            <a class="btn btn--primary btn--lg" href="${esc(phoneHref(sc.headPhone || s.phone))}">${icon('phone')} Позвонить</a>
            <a class="btn btn--ghost" href="/contacts#feedback">${icon('send')} Написать нам</a>
            <a class="promo-band__phone" href="${esc(phoneHref(sc.headPhone || s.phone))}">${esc(sc.headPhone || s.phone)}</a>
          </div>
        </div>
      </div>
    </section>`;

    return {
      title: `${sc.title} — ${s.name}`,
      description: sc.lead || 'Спортивная школа по мини-футболу (футзалу): программы, тренеры, расписание, документы и правила приёма.',
      html
    };
  }

  function requisitesHtml() {
    const text = c().settings.requisites || '';
    const rows = text.split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
      const idx = line.indexOf(':');
      if (idx > 0 && idx <= 70) {
        return `<div class="requisites__row"><span>${esc(line.slice(0, idx))}</span><b>${esc(line.slice(idx + 1).trim())}</b></div>`;
      }
      return `<div class="requisites__row requisites__row--wide"><b>${esc(line)}</b></div>`;
    }).join('');
    return `<div class="requisites" id="requisites">
      ${rows || '<p style="color:var(--muted)">Реквизиты скоро появятся.</p>'}
      <div class="requisites__actions">
        <button type="button" class="btn btn--outline btn--sm" data-action="copy-requisites">${icon('copy')} Скопировать реквизиты</button>
      </div>
    </div>`;
  }

  function aboutPage() {
    const a = c().about;
    const s = c().settings;
    const leaders = c().leadership || [];
    return {
      title: `Об учреждении — ${s.name}`,
      description: 'История, руководство и реквизиты МАУ СКК «Прогресс»: создано в 1995 году, автономное учреждение с 2013 года.',
      html: `${pageHero({
        crumbs: [{ label: 'Главная', href: '/' }, { label: 'Об учреждении' }],
        eyebrow: 'Об учреждении',
        title: 'История, руководство и реквизиты',
        lead: a.lead
      })}
      <section class="section">
        <div class="container">
          <nav class="pills-nav" aria-label="Разделы страницы">
            <a href="#history">История</a>
            <a href="#team">Руководство</a>
            <a href="#requisites">Реквизиты</a>
            <a href="/documents">Документы</a>
          </nav>

          <div id="history" class="anchor">
            <div class="eyebrow">История</div>
            <h2 class="h2 mb-2">С 1995 года — для жителей Глазова</h2>
            <div class="prose">${md(a.history)}</div>
            ${(a.timeline || []).length ? `<div class="timeline mt-2">${a.timeline.map((t) => `<div class="timeline__item"><span class="timeline__dot" aria-hidden="true"></span><div><span class="timeline__year">${esc(t.year)}</span><div class="timeline__title">${esc(t.title)}</div><div class="timeline__text">${esc(t.text)}</div></div></div>`).join('')}</div>` : ''}
          </div>
        </div>
      </section>

      <section class="section section--soft" id="team">
        <div class="container anchor">
          ${sectionHead('Руководство', 'Команда учреждения', 'По вопросам работы комплекса, спортивной школы и бассейна обращайтесь к профильным специалистам.')}
          ${leaders.length ? `<div class="person-grid">${leaders.map(personCard).join('')}</div>` : emptyState('Информация о руководстве скоро появится', '')}
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="eyebrow">Реквизиты</div>
          <h2 class="h2 mb-2">Реквизиты учреждения</h2>
          <div class="detail-grid" style="margin-top:0">
            <div>${requisitesHtml()}</div>
            <aside class="aside-card">
              <div class="aside-card__title">Нужна справка или документ?</div>
              <p style="font-size:.9rem;color:var(--muted);line-height:1.55">Официальные документы учреждения и спортивной школы опубликованы в открытом доступе.</p>
              <a class="btn btn--primary" href="/documents">${icon('file')} Перейти к документам</a>
              <a class="btn btn--outline" href="/corruption">Противодействие коррупции</a>
              <a class="btn btn--outline" href="/terrorism">Противодействие терроризму</a>
            </aside>
          </div>
        </div>
      </section>`
    };
  }

  function documentsPage() {
    const docs = c().documents || [];
    const active = ['all', 'institution', 'school'].includes(state.filters.docsScope) ? state.filters.docsScope : 'all';
    const list = active === 'all' ? docs : docs.filter((d) => d.scope === active);
    const chips = [
      ['all', 'Все документы', docs.length],
      ['institution', 'Учреждение', docs.filter((d) => d.scope === 'institution').length],
      ['school', 'Спортивная школа', docs.filter((d) => d.scope === 'school').length]
    ].map(([val, label, n]) => `<button type="button" class="filter-chip${active === val ? ' is-active' : ''}" data-action="filter" data-filter="docsScope" data-value="${val}">${label}<span class="filter-chip__count">${n}</span></button>`).join('');

    const groups = [];
    list.forEach((d) => {
      let g = groups.find((x) => x.title === d.category);
      if (!g) { g = { title: d.category, scope: d.scope, items: [] }; groups.push(g); }
      g.items.push(d);
    });

    return {
      title: `Документы — ${c().settings.name}`,
      description: 'Официальные документы МАУ СКК «Прогресс» и спортивной школы: устав, планы, локальные акты, программы, бланки заявлений.',
      html: `${pageHero({
        crumbs: [{ label: 'Главная', href: '/' }, { label: 'Документы' }],
        eyebrow: 'Документы',
        title: 'Официальные документы',
        lead: 'Устав, финансовые и локальные документы учреждения, а также документы спортивной школы: программы, положения и бланки заявлений.'
      })}
      <section class="section section--soft">
        <div class="container">
          <div class="filters" role="group" aria-label="Фильтр документов">${chips}</div>
          ${groups.length ? groups.map((g) => `<div class="doc-group">
            <div class="doc-group__title">${esc(g.title)}</div>
            <div class="doc-list">${g.items.map(docItem).join('')}</div>
          </div>`).join('') : emptyState('Документов пока нет', 'Попробуйте выбрать другой раздел.')}
          <p class="notice-line">${icon('info')} <span>Документы учреждения открываются на официальном сайте skk-progress.ru в новой вкладке. Заверенные копии можно запросить в приёмной по телефону ${esc(c().settings.phone)}.</span></p>
        </div>
      </section>`
    };
  }

  function contactsPage() {
    const s = c().settings;
    const leaders = c().leadership || [];
    const objects = c().objects || [];
    const mapUrl = `https://yandex.ru/maps/?text=${encodeURIComponent(s.address)}`;
    return {
      title: `Контакты — ${s.name}`,
      description: `Контакты МАУ СКК «Прогресс»: ${s.address}, телефон ${s.phone}, электронная почта ${s.email}.`,
      html: `${pageHero({
        crumbs: [{ label: 'Главная', href: '/' }, { label: 'Контакты' }],
        eyebrow: 'Контакты',
        title: 'Как с нами связаться',
        lead: 'Звоните, пишите на почту или оставляйте сообщение в форме обратной связи. Мы на связи в рабочие дни с 8:00 до 17:00, объекты комплекса работают ежедневно.'
      })}
      <section class="section section--tight">
        <div class="container">
          <div class="contact-grid">
            <div class="contact-card contact-card--accent">
              <span class="contact-card__icon">${icon('pin')}</span>
              <div class="contact-card__title">Наш адрес</div>
              <div class="contact-card__text">${esc(s.address)}</div>
              <div class="contact-card__text"><b>${esc(s.hours)}</b></div>
              <a class="contact-link" href="${esc(mapUrl)}" target="_blank" rel="noopener noreferrer">${icon('external')} Открыть в Яндекс.Картах</a>
            </div>
            <div class="contact-card">
              <span class="contact-card__icon">${icon('phone')}</span>
              <div class="contact-card__title">Телефоны</div>
              <a class="contact-link" href="${esc(phoneHref(s.phone))}">${icon('phone')} ${esc(s.phone)}</a>
              <div class="contact-card__text">Приёмная, общие вопросы</div>
              ${s.phone2 ? `<a class="contact-link" href="${esc(phoneHref(s.phone2))}">${icon('phone')} ${esc(s.phone2)}</a><div class="contact-card__text">${esc(s.phone2Label || 'Дежурный администратор')}</div>` : ''}
            </div>
            <div class="contact-card">
              <span class="contact-card__icon">${icon('mail')}</span>
              <div class="contact-card__title">Почта и соцсети</div>
              <a class="contact-link" href="mailto:${esc(s.email)}">${icon('mail')} ${esc(s.email)}</a>
              <div class="contact-card__text">Ответим в рабочие дни</div>
              <a class="contact-link" href="${esc(s.vk)}" target="_blank" rel="noopener noreferrer">${icon('vk')} vk.com/skkprogress</a>
              <div class="contact-card__text">Анонсы и расписание в группе</div>
            </div>
          </div>
        </div>
      </section>

      <section class="section section--soft section--tight">
        <div class="container">
          <div class="section-head" style="margin-bottom:1.3rem">
            <div class="section-head__title"><div class="eyebrow">Руководство</div><h2 class="h2" style="font-size:clamp(1.6rem,2.8vw,2.3rem)">Контакты подразделений</h2></div>
            <a class="link-more" href="/about#team">Подробнее о руководстве ${icon('arrow-right')}</a>
          </div>
          ${leaders.length ? `<div class="person-grid">${leaders.map(personCard).join('')}</div>` : emptyState('Контакты руководства скоро появятся', '')}
        </div>
      </section>

      <section class="section section--tight">
        <div class="container">
          <div class="section-head" style="margin-bottom:1.3rem">
            <div class="section-head__title"><div class="eyebrow">Объекты</div><h2 class="h2" style="font-size:clamp(1.6rem,2.8vw,2.3rem)">Адреса и телефоны объектов</h2></div>
            <a class="link-more" href="/objects">Все объекты ${icon('arrow-right')}</a>
          </div>
          <div class="contact-grid">
            ${objects.map((o) => `<div class="contact-card">
              <div class="contact-card__title">${esc(o.name)}</div>
              <div class="contact-card__text">${icon('pin')} ${esc(o.address || s.address)}</div>
              ${o.phone ? `<a class="contact-link" href="${esc(phoneHref(o.phone.split(',')[0]))}">${icon('phone')} ${esc(o.phone)}</a>` : ''}
              ${o.hours ? `<div class="contact-card__text">${icon('clock')} ${esc(o.hours)}</div>` : ''}
              <a class="link-more" href="/objects/${esc(o.id)}" style="font-size:.82rem">Подробнее ${icon('arrow-right')}</a>
            </div>`).join('')}
          </div>
          <div class="map-card mt-3">
            <svg class="map-card__art" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <defs><pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#9fbcd8" stroke-width="1"/></pattern></defs>
              <rect width="1200" height="320" fill="url(#grid)"/>
              <path d="M-20 220 C 200 160, 320 260, 560 200 S 900 120, 1240 190" fill="none" stroke="#00a7e0" stroke-width="10" opacity=".35"/>
              <path d="M180 -20 C 240 100, 160 200, 300 340" fill="none" stroke="#9fbcd8" stroke-width="16"/>
              <path d="M820 -20 C 760 120, 880 220, 800 340" fill="none" stroke="#9fbcd8" stroke-width="16"/>
              <path d="M-20 100 C 300 60, 700 140, 1220 70" fill="none" stroke="#c3d6e8" stroke-width="12"/>
            </svg>
            <div class="map-card__inner">
              ${icon('pin')}
              <b>${esc(s.addressShort)}</b>
              <span>${esc(s.fullName)}</span>
              <a class="btn btn--dark btn--sm" href="${esc(mapUrl)}" target="_blank" rel="noopener noreferrer">${icon('external')} Построить маршрут</a>
            </div>
          </div>
        </div>
      </section>

      <section class="section section--soft" id="feedback">
        <div class="container">
          <div class="section-head">
            <div class="section-head__title">
              <div class="eyebrow">Обратная связь</div>
              <h2 class="h2">Напишите нам</h2>
              <p class="lead" style="margin-top:.7rem">Есть вопрос или предложение? Оставьте сообщение — мы ответим в рабочие дни. Срочные вопросы лучше решать по телефону.</p>
            </div>
          </div>
          <div class="booking-layout">
            <div data-form-wrap="feedback">
              ${feedbackFormHtml()}
            </div>
            <div class="booking-aside">
              <div class="aside-note aside-note--dark">
                <div class="aside-note__title">Нужно срочно?</div>
                <p>Позвоните нам — администраторы подскажут по расписанию, стоимости услуг и наличию свободных мест.</p>
                <a class="btn btn--primary" href="${esc(phoneHref(s.phone))}">${icon('phone')} ${esc(s.phone)}</a>
              </div>
              <div class="aside-note">
                <div class="aside-note__title">Частые вопросы</div>
                <p>Собрали ответы на популярные вопросы о бассейне, спортивной школе, скидках и оплате.</p>
                <a class="btn btn--outline btn--sm" href="#faq">Открыть вопросы и ответы</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section section--tight" id="faq">
        <div class="container anchor">
          <div class="section-head" style="margin-bottom:1.4rem">
            <div class="section-head__title">
              <div class="eyebrow">Вопросы и ответы</div>
              <h2 class="h2" style="font-size:clamp(1.7rem,3vw,2.4rem)">Частые вопросы</h2>
            </div>
          </div>
          ${faqHtml() || emptyState('Вопросы скоро появятся', '')}
          <p class="schedule-note">${icon('info')}<span>Не нашли ответ? Позвоните по телефону ${esc(s.phone)} или напишите нам — контакты выше.</span></p>
        </div>
      </section>`
    };
  }

  /* ---------- формы ---------- */
  function consentField() {
    return `<div class="field field--full">
      <label class="checkbox"><input type="checkbox" name="consent"><span>Согласен(на) на обработку персональных данных в соответствии с <a href="/privacy" target="_blank" rel="noopener">политикой обработки персональных данных</a> и даю согласие на получение ответа.</span></label>
      <div class="field__error" data-error-for="consent">Необходимо согласие на обработку персональных данных</div>
    </div>`;
  }
  function honeypotField() {
    return '<div class="hp-field" aria-hidden="true"><label>Не заполняйте это поле<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>';
  }

  function feedbackFormHtml() {
    return `<form class="form-card" data-form="feedback" novalidate>
      <div class="form-alert" data-form-alert role="alert"></div>
      <div class="form-grid">
        <div class="field">
          <label class="field__label" for="fb-name">Ваше имя <span class="req">*</span></label>
          <input class="field__control" id="fb-name" name="name" type="text" maxlength="60" autocomplete="name" placeholder="Как к вам обращаться">
          <div class="field__error">Укажите имя — минимум 2 символа</div>
        </div>
        <div class="field">
          <label class="field__label" for="fb-phone">Телефон <span class="req">*</span></label>
          <input class="field__control" id="fb-phone" name="phone" type="tel" maxlength="20" autocomplete="tel" inputmode="tel" placeholder="+7 (___) ___-__-__">
          <div class="field__error">Укажите телефон в формате +7 (999) 123-45-67</div>
        </div>
        <div class="field field--full">
          <label class="field__label" for="fb-email">Электронная почта</label>
          <input class="field__control" id="fb-email" name="email" type="email" maxlength="120" autocomplete="email" placeholder="Необязательно — для ответа на письме">
          <div class="field__error">Проверьте адрес электронной почты</div>
        </div>
        <div class="field field--full">
          <label class="field__label" for="fb-message">Сообщение <span class="req">*</span></label>
          <textarea class="field__control" id="fb-message" name="message" maxlength="1200" placeholder="Опишите ваш вопрос или предложение"></textarea>
          <div class="field__error">Напишите сообщение — минимум 5 символов</div>
        </div>
        ${consentField()}
      </div>
      ${honeypotField()}
      <div class="form-actions">
        <button type="submit" class="btn btn--primary btn--lg">${icon('send')} Отправить сообщение</button>
      </div>
      <p class="form-note">${icon('shield')}<span>Отвечаем в рабочие дни. Если вопрос срочный — позвоните по телефону ${esc(c().settings.phone)}.</span></p>
    </form>`;
  }

  function textPage(key) {
    const page = c().pages[key];
    const s = c().settings;
    const html = `${pageHero({
      crumbs: [{ label: 'Главная', href: '/' }, { label: 'Об учреждении', href: '/about' }, { label: page.title }],
      eyebrow: 'Безопасность и право',
      title: page.title,
      lead: page.lead
    })}
    <section class="section section--tight">
      <div class="container">
        <div class="detail-grid" style="margin-top:0">
          <div class="prose prose--wide">${md(page.body)}</div>
          <aside class="aside-card">
            <div class="aside-card__title">Контакты для обращений</div>
            <div class="aside-card__row">${icon('phone')}<div><b>Телефон</b>${esc(s.phone)}</div></div>
            <div class="aside-card__row">${icon('mail')}<div><b>Электронная почта</b>${esc(s.email)}</div></div>
            <div class="aside-card__row">${icon('pin')}<div><b>Адрес</b>${esc(s.address)}</div></div>
            <a class="btn btn--primary" href="/contacts">${icon('send')} Связаться с нами</a>
            ${key === 'terrorism' ? '<a class="btn btn--outline" href="/corruption">Противодействие коррупции</a>' : '<a class="btn btn--outline" href="/terrorism">Противодействие терроризму</a>'}
          </aside>
        </div>
      </div>
    </section>`;
    return { title: `${page.title} — ${s.name}`, description: page.lead || page.title, html };
  }

  function privacyPage() {
    const s = c().settings;
    const body = [
      'Настоящая Политика определяет порядок обработки и меры по обеспечению безопасности персональных данных пользователей сайта МАУ СКК «Прогресс» (далее — Оператор).',
      '## 1. Оператор',
      `Оператор: ${s.fullName}. Адрес: ${s.address}. Телефон: ${s.phone}. Электронная почта: ${s.email}.`,
      '## 2. Какие данные мы обрабатываем',
      '- Фамилия, имя (указанные в форме обратной связи)',
      '- Номер телефона и адрес электронной почты',
      '- Текст сообщения, которое вы добровольно указываете в форме обратной связи',
      '- Технические данные: IP-адрес, сведения о браузере — в объёме, необходимом для защиты сайта от злоупотреблений',
      '## 3. Цели обработки',
      '- Обработка обращений, вопросов и предложений, обратная связь с заявителем',
      '- Исполнение требований законодательства Российской Федерации',
      '## 4. Правовые основания',
      'Обработка осуществляется на основании согласия субъекта персональных данных, которое он даёт при отправке формы на сайте (отметка в соответствующем поле).',
      '## 5. Порядок и сроки обработки',
      'Персональные данные обрабатываются с использованием средств автоматизации и без них, хранятся на сервере Оператора с ограниченным доступом. Данные не передаются третьим лицам, за исключением случаев, предусмотренных законодательством Российской Федерации. Срок хранения — до достижения целей обработки или до отзыва согласия.',
      '## 6. Права субъекта персональных данных',
      'Вы вправе запросить сведения об обработке ваших данных, потребовать их уточнения, блокирования или уничтожения, а также отозвать согласие на обработку, направив обращение на электронную почту Оператора или письмом по адресу, указанному в разделе 1.',
      '## 7. Файлы cookie и локальное хранилище',
      'Сайт не использует рекламные или аналитические файлы cookie. В локальном хранилище браузера сохраняются только выбранные вами настройки отображения (версия для слабовидящих), а в сессии администратора — служебный токен авторизации.',
      '## 8. Заключительные положения',
      'Оператор вправе вносить изменения в настоящую Политику. Актуальная редакция всегда доступна на этой странице. По всем вопросам, связанным с обработкой персональных данных, обращайтесь к Оператору по контактам, указанным выше.'
    ].join('\n');
    return {
      title: `Политика обработки персональных данных — ${s.name}`,
      description: 'Политика в отношении обработки персональных данных МАУ СКК «Прогресс».',
      html: `${pageHero({
        crumbs: [{ label: 'Главная', href: '/' }, { label: 'Политика конфиденциальности' }],
        eyebrow: 'Документы',
        title: 'Политика обработки персональных данных',
        lead: 'Как МАУ СКК «Прогресс» обрабатывает и защищает данные, которые вы оставляете на сайте.'
      })}
      <section class="section section--tight">
        <div class="container">
          <div class="prose prose--wide">${md(body)}</div>
          <p class="notice-line">${icon('info')}<span>Редакция от ${esc(dateRu(todayIso()))}. По вопросам обработки данных пишите на <a href="mailto:${esc(s.email)}" style="text-decoration:underline">${esc(s.email)}</a>.</span></p>
        </div>
      </section>`
    };
  }

  function notFoundPage() {
    const s = c().settings;
    return {
      title: `Страница не найдена — ${s.name}`,
      description: 'Запрашиваемая страница не найдена.',
      html: `<div class="container not-found">
        <div class="not-found__code">4<span>0</span>4</div>
        <h1>Такой страницы нет</h1>
        <p>Возможно, ссылка устарела или в адресе опечатка. Начните с главной страницы или воспользуйтесь поиском.</p>
        <div class="btn-row">
          <a class="btn btn--primary" href="/">На главную</a>
          <a class="btn btn--outline" href="/objects">Наши объекты</a>
          <button type="button" class="btn btn--outline" data-action="open-search">${icon('search')} Поиск по сайту</button>
        </div>
      </div>`
    };
  }

  /* ======================================================================
     Роутер
     ====================================================================== */
  function normalizePath(pathname) {
    let p = pathname || '/';
    try { p = decodeURIComponent(p); } catch (err) { /* ignore */ }
    if (p.length > 1) p = p.replace(/\/+$/, '');
    return p || '/';
  }

  function resolveRoute(path, query) {
    let m;
    if (path === '/' || path === '/index.html') return homePage();
    if (path === '/objects') return objectsPage();
    if ((m = /^\/objects\/([a-z0-9-]+)$/.exec(path))) return objectPage(m[1]);
    if (path === '/services') return servicesPage(query);
    if (path === '/afisha') return eventsPage();
    if ((m = /^\/afisha\/([a-z0-9-]+)$/.exec(path))) return eventPage(m[1]);
    if (path === '/news') return newsPage();
    if ((m = /^\/news\/([a-z0-9-]+)$/.exec(path))) return newsItemPage(m[1]);
    if (path === '/schedule') return schedulePage();
    if (path === '/school') return schoolPage();
    if (path === '/about') return aboutPage();
    if (path === '/documents') return documentsPage();
    if (path === '/contacts') return contactsPage();
    if (path === '/terrorism') return textPage('terrorism');
    if (path === '/corruption') return textPage('corruption');
    if (path === '/privacy') return privacyPage();
    return notFoundPage();
  }

  function paint(withScroll) {
    const path = normalizePath(location.pathname);
    const query = {};
    try { new URLSearchParams(location.search).forEach((v, k) => { query[k] = v; }); } catch (err) { /* ignore */ }
    if (path === '/documents' && (query.scope === 'school' || query.scope === 'institution')) state.filters.docsScope = query.scope;
    const result = resolveRoute(path, query);
    document.getElementById('app').innerHTML = result.html;
    document.title = result.title;
    setMetaDescription(result.description);
    updateHeaderActive(path);
    document.body.dataset.page = path === '/' ? 'home' : path.split('/')[1] || 'page';
    if (withScroll) {
      if (location.hash) {
        const target = document.getElementById(location.hash.slice(1));
        if (target) { setTimeout(() => target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' }), 40); return; }
      }
      try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (err) { window.scrollTo(0, 0); }
    }
    if (typeof result.after === 'function') {
      try { result.after(); } catch (err) { console.error(err); }
    }
  }

  function navigate(url, opts) {
    const o = opts || {};
    if (o.replace) history.replaceState({}, '', url); else history.pushState({}, '', url);
    onRoute();
  }

  function onRoute() {
    stopSlider();
    closeMenu(true);
    closeSearch(true);
    closeA11y();
    closeLightbox();
    paint(true);
  }

  /* ======================================================================
     Слайдер hero
     ====================================================================== */
  function stopSlider() {
    if (state.slider && state.slider.timer) clearInterval(state.slider.timer);
    state.slider = null;
  }
  function showSlide(index) {
    const sl = state.slider;
    if (!sl) return;
    const count = sl.slides.length;
    if (!count) return;
    sl.index = ((index % count) + count) % count;
    sl.slides.forEach((el, i) => el.classList.toggle('is-active', i === sl.index));
    sl.dots.forEach((el, i) => el.classList.toggle('is-active', i === sl.index));
  }
  function initSlider() {
    stopSlider();
    const root = document.querySelector('[data-slider]');
    if (!root) return;
    const slides = Array.from(root.querySelectorAll('.hero-slide'));
    const dots = Array.from(root.querySelectorAll('.hero-dot'));
    if (slides.length < 2) return;
    const sl = { root, slides, dots, index: 0, timer: null, paused: false };
    state.slider = sl;
    const start = () => { if (sl.timer) clearInterval(sl.timer); sl.timer = setInterval(() => { if (!sl.paused) showSlide(sl.index + 1); }, 6000); };
    if (!prefersReducedMotion()) start();
    const pause = () => { sl.paused = true; };
    const resume = () => { sl.paused = false; };
    root.addEventListener('mouseenter', pause);
    root.addEventListener('mouseleave', resume);
    root.addEventListener('focusin', pause);
    root.addEventListener('focusout', resume);
  }

  /* ======================================================================
     Мобильное меню, поиск, панель a11y, лайтбокс
     ====================================================================== */
  function openMenu() {
    const el = document.getElementById('mobile-menu');
    if (!el) return;
    el.hidden = false;
    document.body.classList.add('no-scroll');
    document.querySelectorAll('[data-action="open-menu"]').forEach((b) => b.setAttribute('aria-expanded', 'true'));
    const closeBtn = el.querySelector('[data-action="close-menu"]');
    if (closeBtn) closeBtn.focus();
  }
  function closeMenu(silent) {
    const el = document.getElementById('mobile-menu');
    if (!el || el.hidden) return;
    el.hidden = true;
    document.body.classList.remove('no-scroll');
    document.querySelectorAll('[data-action="open-menu"]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  }

  function openA11y() {
    const panel = document.getElementById('a11y-panel');
    if (!panel) return;
    closeSearch(true);
    panel.hidden = false;
    updateA11yPanel();
    const first = panel.querySelector('.a11y-opt');
    if (first) first.focus();
  }
  function closeA11y() {
    const panel = document.getElementById('a11y-panel');
    if (panel) panel.hidden = true;
  }

  /* поиск */
  const SEARCH_PAGES = [
    { title: 'Наши объекты', sub: '9 спортивных объектов комплекса', url: '/objects', icon: 'building', words: 'объекты площадки арена стадион залы' },
    { title: 'Услуги и тарифы', sub: 'Цены, абонементы, аренда', url: '/services', icon: 'ticket', words: 'услуги цены тарифы прайс аренда абонемент' },
    { title: 'Афиша мероприятий', sub: 'События и праздники', url: '/afisha', icon: 'calendar', words: 'афиша мероприятия события концерт праздник' },
    { title: 'Расписание занятий', sub: 'Расписание на неделю', url: '/schedule', icon: 'clock', words: 'расписание сеансы время график' },
    { title: 'Спортивная школа', sub: 'Мини-футбол (футзал), тренеры, документы', url: '/school', icon: 'users', words: 'школа секция футзал мини-футбол тренер дети' },
    { title: 'Об учреждении', sub: 'История, руководство, реквизиты', url: '/about', icon: 'info', words: 'история руководство директор реквизиты учреждение' },
    { title: 'Документы', sub: 'Устав, локальные акты, бланки', url: '/documents', icon: 'file', words: 'документы устав положения бланки заявление' },
    { title: 'Контакты и обратная связь', sub: 'Адреса, телефоны, написать нам', url: '/contacts', icon: 'phone', words: 'контакты телефон адрес почта обратная связь написать связаться' },
    { title: 'Противодействие терроризму', sub: 'Памятки и правила безопасности', url: '/terrorism', icon: 'shield', words: 'безопасность терроризм памятка' },
    { title: 'Противодействие коррупции', sub: 'Телефон доверия, обращения', url: '/corruption', icon: 'shield', words: 'коррупция антикоррупция' }
  ];

  function searchItems(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return null;
    const tokens = q.split(/\s+/).filter(Boolean);
    const groups = [];
    const add = (group, items) => { if (items.length) groups.push({ label: group, items: items.slice(0, 5) }); };
    const rank = (tokensArr, title, fields) => {
      const t = title.toLowerCase();
      const hay = (t + ' ' + fields.join(' ')).toLowerCase();
      let score = 0;
      for (const tok of tokensArr) {
        if (!hay.includes(tok)) return 0;
        if (t.startsWith(tok)) score += 4;
        else if (t.includes(tok)) score += 3;
        else score += 1;
      }
      return score;
    };
    const collect = (arr, toItem) => arr.map(toItem).map((item) => ({ item, score: rank(tokens, item.title, item.fields) })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).map((x) => x.item.view);

    add('Объекты', collect(c().objects || [], (o) => ({ title: o.name, fields: [o.category, o.tagline, o.tags.join(' '), o.address], view: { title: o.name, sub: [o.category, o.tagline].filter(Boolean).join(' · '), url: `/objects/${o.id}`, icon: 'building' } })));
    add('Услуги', collect(c().services || [], (sv) => { const o = objectById(sv.objectId); return { title: sv.title, fields: [sv.description, sv.category, o ? o.name : ''], view: { title: sv.title, sub: [sv.category, sv.price].filter(Boolean).join(' · '), url: '/services', icon: 'ticket' } }; }));
    add('Афиша', collect(publishedEvents().sort(sortEventsDesc), (ev) => { const o = objectById(ev.objectId); return { title: ev.title, fields: [ev.excerpt, ev.category, o ? o.name : ''], view: { title: ev.title, sub: `${eventRange(ev)}${o ? ' · ' + o.name : ''}${eventIsPast(ev) ? ' · завершено' : ''}`, url: `/afisha/${ev.id}`, icon: 'calendar' } }; }));
    add('Новости', collect(publishedNews().sort(sortNewsDesc), (n) => ({ title: n.title, fields: [n.excerpt, n.category, n.body], view: { title: n.title, sub: `${dateRu(n.date)}${n.category ? ' · ' + n.category : ''}`, url: `/news/${n.id}`, icon: 'file' } })));
    add('Разделы сайта', collect(SEARCH_PAGES, (p) => ({ title: p.title, fields: [p.sub, p.words], view: { title: p.title, sub: p.sub, url: p.url, icon: p.icon } })));
    return groups;
  }

  function renderSearchResults(query) {
    const body = document.getElementById('search-body');
    if (!body) return;
    const q = String(query || '').trim();
    if (!q) {
      body.innerHTML = `<div class="search-hint">Начните вводить запрос — например, «бассейн», «массовые катания», «спортивная школа» или «ГТО».</div>
        <div class="search-chips">
          ${['Массовые катания', 'Бассейн', 'Спортивная школа', 'Расписание', 'Аренда', 'ГТО'].map((s) => `<button type="button" class="search-chip" data-action="search-chip" data-q="${esc(s)}">${esc(s)}</button>`).join('')}
        </div>`;
      return;
    }
    const groups = searchItems(q);
    if (!groups || !groups.length) {
      body.innerHTML = `<div class="search-empty">По запросу «${esc(q)}» ничего не найдено. Попробуйте изменить формулировку или <a href="/contacts" style="text-decoration:underline">свяжитесь с нами</a>.</div>`;
      return;
    }
    const total = groups.reduce((n, g) => n + g.items.length, 0);
    body.innerHTML = `<div class="search-hint">Найдено: ${total}</div>` + groups.map((g) => `<div class="search-group__label">${esc(g.label)}</div>` + g.items.map((it) => `<button type="button" class="search-result" data-action="search-go" data-href="${esc(it.url)}">
        <span class="search-result__icon">${icon(it.icon)}</span>
        <span class="search-result__text"><b>${esc(it.title)}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span>
        <span class="search-result__go">${icon('arrow-right')}</span>
      </button>`).join('')).join('');
  }

  function openSearch() {
    const overlay = document.getElementById('search-overlay');
    if (!overlay) return;
    closeMenu(true);
    closeA11y();
    overlay.hidden = false;
    document.body.classList.add('no-scroll');
    const input = document.getElementById('search-input');
    if (input) { input.value = ''; renderSearchResults(''); setTimeout(() => input.focus(), 30); }
  }
  function closeSearch(silent) {
    const overlay = document.getElementById('search-overlay');
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    document.body.classList.remove('no-scroll');
    if (!silent) { /* nothing */ }
  }

  function openLightbox(src) {
    const host = document.getElementById('lightbox-host');
    if (!host) return;
    host.innerHTML = `<div class="lightbox" role="dialog" aria-modal="true" aria-label="Просмотр фотографии" data-action="lightbox-close">
      <button type="button" class="lightbox__close" data-action="lightbox-close" aria-label="Закрыть">${icon('close')}</button>
      <img src="${esc(src)}" alt="Фотография объекта">
    </div>`;
    document.body.classList.add('no-scroll');
    const btn = host.querySelector('.lightbox__close');
    if (btn) btn.focus();
  }
  function closeLightbox() {
    const host = document.getElementById('lightbox-host');
    if (!host) return;
    if (host.innerHTML) { host.innerHTML = ''; document.body.classList.remove('no-scroll'); }
  }

  /* ======================================================================
     Форма обратной связи
     ====================================================================== */
  function setFormAlert(form, message) {
    const alert = form.querySelector('[data-form-alert]');
    if (!alert) return;
    alert.textContent = message || '';
    alert.classList.toggle('is-visible', Boolean(message));
  }
  function clearFormErrors(form) {
    form.querySelectorAll('.field.is-invalid').forEach((f) => f.classList.remove('is-invalid'));
    setFormAlert(form, '');
  }
  function setFieldError(form, name, message) {
    const control = form.querySelector(`[name="${name}"]`);
    if (!control) return;
    const field = control.closest('.field');
    if (!field) return;
    field.classList.add('is-invalid');
    const err = field.querySelector('.field__error');
    if (err) err.textContent = message;
  }

  function validateFeedbackForm(form, payload) {
    clearFormErrors(form);
    let firstInvalid = null;
    const fail = (name, msg) => {
      setFieldError(form, name, msg);
      if (!firstInvalid) firstInvalid = form.querySelector(`[name="${name}"]`);
    };
    if (payload.name.length < 2) fail('name', 'Укажите имя — минимум 2 символа');
    const digits = payload.phone.replace(/\D/g, '');
    if (!(digits.length === 11 || digits.length === 10)) fail('phone', 'Укажите телефон в формате +7 (999) 123-45-67');
    if (payload.email && !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(payload.email)) fail('email', 'Проверьте адрес электронной почты');
    if (payload.message.length < 5) fail('message', 'Напишите сообщение — минимум 5 символов');
    if (!payload.consent) fail('consent', 'Необходимо согласие на обработку персональных данных');
    if (firstInvalid) {
      firstInvalid.focus();
      setFormAlert(form, 'Проверьте выделенные поля — их нужно заполнить, чтобы отправить сообщение.');
      return false;
    }
    return true;
  }

  function successHtml(data) {
    const s = c().settings;
    return `<div class="form-card">
      <div class="form-success" role="status">
        <span class="form-success__icon">${icon('check')}</span>
        <div class="form-success__title">Сообщение отправлено!</div>
        <div class="form-success__code">№ ${esc(data.publicId || '')}</div>
        <p>Спасибо! Мы получили ваше сообщение и ответим в рабочие дни. ${esc(s.bookingNote)}</p>
        <div class="btn-row" style="justify-content:center">
          <button type="button" class="btn btn--outline" data-action="feedback-reset">${icon('plus')} Написать ещё</button>
          <a class="btn btn--primary" href="${esc(phoneHref(s.phone))}">${icon('phone')} Позвонить: ${esc(s.phone)}</a>
        </div>
      </div>
    </div>`;
  }

  async function handleFormSubmit(form) {
    if (form.dataset.busy === '1') return;
    const el = (n) => form.querySelector(`[name="${n}"]`);
    const val = (n) => { const x = el(n); return x ? String(x.value || '').trim() : ''; };
    const payload = {
      type: 'feedback', name: val('name'), phone: val('phone'), email: val('email'), message: val('message'),
      consent: Boolean(el('consent') && el('consent').checked), website: val('website')
    };
    if (!validateFeedbackForm(form, payload)) return;
    const btn = form.querySelector('button[type="submit"]');
    const originalHtml = btn ? btn.innerHTML : '';
    form.dataset.busy = '1';
    if (btn) { btn.disabled = true; btn.textContent = 'Отправляем…'; }
    try {
      const res = await fetch('/api/applications', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
      let data = {};
      try { data = await res.json(); } catch (err) { data = {}; }
      if (res.ok && data.ok) {
        const wrap = form.closest('[data-form-wrap]') || form.parentElement;
        if (wrap) wrap.innerHTML = successHtml(data);
        toast('Сообщение отправлено — мы свяжемся с вами');
        const successEl = wrap ? wrap.querySelector('.form-success') : null;
        if (successEl) successEl.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
        return;
      }
      const message = data.error || 'Не удалось отправить сообщение. Попробуйте ещё раз или позвоните нам.';
      if (data.field) setFieldError(form, data.field, message);
      setFormAlert(form, message);
      if (data.field) { const ctrl = form.querySelector(`[name="${data.field}"]`); if (ctrl) ctrl.focus(); }
    } catch (err) {
      setFormAlert(form, 'Нет связи с сервером. Проверьте подключение к интернету или позвоните по телефону ' + c().settings.phone + '.');
    } finally {
      delete form.dataset.busy;
      if (document.body.contains(form) && btn) { btn.disabled = false; btn.innerHTML = originalHtml; }
    }
  }

  /* ======================================================================
     Календарь (.ics)
     ====================================================================== */
  function icsEscape(v) {
    return String(v == null ? '' : v).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  }
  function icsFold(line) {
    const parts = [];
    let rest = line;
    while (rest.length > 72) { parts.push(rest.slice(0, 72)); rest = ' ' + rest.slice(72); }
    parts.push(rest);
    return parts.join('\r\n');
  }
  function downloadIcs(id) {
    const ev = eventById(id);
    if (!ev) return;
    const obj = objectById(ev.objectId);
    const s = c().settings;
    const endDate = addDaysIso(ev.dateEnd || ev.date, 1);
    const dt = (iso) => iso.replace(/-/g, '');
    const lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SKC Progress//Website//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${ev.id}@skk-progress`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
      `DTSTART;VALUE=DATE:${dt(ev.date)}`,
      `DTEND;VALUE=DATE:${dt(endDate)}`,
      `SUMMARY:${icsEscape(ev.title)}`,
      `LOCATION:${icsEscape(obj ? `${obj.name}, ${obj.address || s.address}` : s.address)}`,
      `DESCRIPTION:${icsEscape(`${ev.excerpt || ''}\n${ev.time ? 'Время: ' + ev.time + '\n' : ''}${location.origin}/afisha/${ev.id}`)}`,
      'END:VEVENT', 'END:VCALENDAR'
    ].map(icsFold).join('\r\n');
    const blob = new Blob([lines + '\r\n'], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sobytie-${ev.id}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Файл календаря скачан — откройте его, чтобы добавить событие');
  }

  /* ======================================================================
     Действия (делегированные)
     ====================================================================== */
  const actions = {
    'open-menu': () => openMenu(),
    'close-menu': () => closeMenu(),
    'open-search': () => openSearch(),
    'close-search': () => closeSearch(),
    'a11y-open': () => openA11y(),
    'a11y-close': () => closeA11y(),
    'a11y-off': () => { setA11y({ on: false }); toast('Обычная версия сайта включена'); },
    'a11y-scale': (el) => { setA11y({ on: true, scale: Number(el.dataset.scale) || 1 }); },
    'a11y-scheme': (el) => { setA11y({ on: true, scheme: el.dataset.scheme || 'wb' }); },
    'a11y-images': (el) => { setA11y({ on: true, images: el.dataset.value !== 'off' }); },
    'slider-go': (el) => { showSlide(Number(el.dataset.index) || 0); },
    'filter': (el) => {
      const key = el.dataset.filter;
      if (!key) return;
      state.filters[key] = el.dataset.value;
      // фильтры не должны зависеть от параметров адреса (например, /documents?scope=school)
      if (key === 'docsScope') { try { history.replaceState({}, '', location.pathname); } catch (err) { /* ignore */ } }
      paint(false);
    },
    'events-past': () => { state.filters.showPast = !state.filters.showPast; paint(false); },
    'lightbox-open': (el) => openLightbox(el.dataset.src),
    'lightbox-close': (el, e) => { if (e.target.closest('.lightbox__close') || e.target.classList.contains('lightbox')) closeLightbox(); },
    'copy-link': () => copyText(location.href, 'Ссылка скопирована'),
    'copy-requisites': () => copyText(c().settings.requisites || '', 'Реквизиты скопированы'),
    'event-ics': (el) => downloadIcs(el.dataset.id),
    'search-chip': (el) => {
      const input = document.getElementById('search-input');
      if (input) { input.value = el.dataset.q || ''; input.focus(); renderSearchResults(input.value); }
    },
    'search-go': (el) => { const href = el.dataset.href; if (href) navigate(href); },
    'feedback-reset': () => {
      const wrap = document.querySelector('[data-form-wrap="feedback"]');
      if (!wrap) return;
      wrap.innerHTML = feedbackFormHtml();
      wrap.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      const first = wrap.querySelector('input');
      if (first) first.focus();
    }
  };

  function onDocumentClick(e) {
    const actionEl = e.target.closest('[data-action]');
    if (actionEl) {
      const name = actionEl.dataset.action;
      if (name === 'lightbox-close' && e.target.closest('.lightbox__close') === null && !e.target.classList.contains('lightbox')) {
        // клик по картинке внутри лайтбокса не закрывает окно
      } else if (actions[name]) {
        const tag = actionEl.tagName;
        const isFormControl = tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || tag === 'LABEL';
        if (!isFormControl) e.preventDefault();
        if (tag === 'A' || tag === 'BUTTON' || tag === 'DIV') e.stopPropagation();
        actions[name](actionEl, e);
        return;
      }
    }
    if (e.target.matches('[data-close-backdrop]')) {
      if (e.target.dataset.closeBackdrop === 'menu') closeMenu();
      if (e.target.dataset.closeBackdrop === 'search') closeSearch();
      return;
    }
    // клик вне панели a11y закрывает её
    const panel = document.getElementById('a11y-panel');
    if (panel && !panel.hidden && !e.target.closest('#a11y-panel') && !e.target.closest('[data-action="a11y-open"]')) closeA11y();

    // SPA-переходы по ссылкам
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const href = a.getAttribute('href');
    if (!href) return;
    if (href.startsWith('#')) { closeMenu(true); return; }
    if (!href.startsWith('/') || href.startsWith('//')) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(href);
  }

  function onDocumentChange(e) {
    const t = e.target;
    if (t.matches('input[type="tel"]')) {
      const formatted = formatPhoneInput(t.value);
      if (formatted !== t.value) t.value = formatted;
    }
  }

  function onDocumentInput(e) {
    const t = e.target;
    if (t && t.id === 'search-input') renderSearchResults(t.value);
  }

  function onDocumentSubmit(e) {
    const form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    handleFormSubmit(form);
  }

  function onDocumentKeydown(e) {
    if (e.key === 'Escape') {
      const lb = document.getElementById('lightbox-host');
      if (lb && lb.innerHTML) { closeLightbox(); return; }
      const panel = document.getElementById('a11y-panel');
      if (panel && !panel.hidden) { closeA11y(); return; }
      const search = document.getElementById('search-overlay');
      if (search && !search.hidden) { closeSearch(); return; }
      const menu = document.getElementById('mobile-menu');
      if (menu && !menu.hidden) { closeMenu(); return; }
    }
    if (e.key === 'Enter') {
      const t = e.target;
      if (t && t.id === 'search-input') {
        const first = document.querySelector('#search-body .search-result');
        if (first) { e.preventDefault(); first.click(); }
      }
    }
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
      e.preventDefault();
      openSearch();
    }
  }

  let scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      const bar = document.getElementById('header-bar');
      if (bar) bar.classList.toggle('is-scrolled', window.scrollY > 8);
      scrollTicking = false;
    });
  }

  /* ======================================================================
     Загрузка
     ====================================================================== */
  function showFatalError() {
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = `<div class="error-state">
      <div class="not-found__code" style="font-size:4rem">!</div>
      <h1>Не удалось загрузить сайт</h1>
      <p>Проверьте подключение к интернету и попробуйте обновить страницу. Если ошибка повторяется — позвоните нам: +7 (34141) 3-59-22.</p>
      <button type="button" class="btn btn--primary" data-action="reload">Обновить страницу</button>
    </div>`;
    actions.reload = () => location.reload();
  }

  function bindEvents() {
    document.addEventListener('click', onDocumentClick);
    document.addEventListener('change', onDocumentChange);
    document.addEventListener('input', onDocumentInput);
    document.addEventListener('submit', onDocumentSubmit);
    document.addEventListener('keydown', onDocumentKeydown);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('popstate', onRoute);
  }

  async function boot() {
    loadA11y();
    applyA11y();
    state.els.header = document.getElementById('site-header');
    state.els.footer = document.getElementById('site-footer');
    state.els.overlays = document.getElementById('overlays');
    bindEvents();
    try {
      const res = await fetch('/api/content', { headers: { Accept: 'application/json' }, cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data || !data.ok || !data.content) throw new Error('bad payload');
      state.content = data.content;
    } catch (err) {
      showFatalError();
      return;
    }
    renderHeader();
    renderFooter();
    renderOverlays();
    applyA11y();
    onRoute();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
