'use strict';

/* Общие константы, нормализация и валидация данных сайта МАУ СКК «Прогресс». */

const DAYS = [
  { id: 1, short: 'Пн', label: 'Понедельник' },
  { id: 2, short: 'Вт', label: 'Вторник' },
  { id: 3, short: 'Ср', label: 'Среда' },
  { id: 4, short: 'Чт', label: 'Четверг' },
  { id: 5, short: 'Пт', label: 'Пятница' },
  { id: 6, short: 'Сб', label: 'Суббота' },
  { id: 7, short: 'Вс', label: 'Воскресенье' }
];

const EVENT_CATEGORIES = ['Спорт', 'Лёд', 'Культура', 'Дети', 'Здоровье'];
const NEWS_CATEGORIES = ['Спорт', 'Лёд', 'Бассейн', 'Спортшкола', 'Объявления', 'Безопасность', 'Общество'];
const SERVICE_CATEGORIES = ['Лёд', 'Бассейн', 'Залы', 'Спортшкола', 'ГТО', 'Отдых'];
const DOC_SCOPES = [
  { id: 'institution', label: 'Учреждение' },
  { id: 'school', label: 'Спортивная школа' }
];
const APPLICATION_TYPES = [
  { id: 'feedback', label: 'Сообщение с сайта' }
];
const APPLICATION_STATUSES = [
  { id: 'new', label: 'Новая' },
  { id: 'in_progress', label: 'В работе' },
  { id: 'done', label: 'Завершена' },
  { id: 'rejected', label: 'Отклонена' }
];
const TIME_SLOTS = [
  { id: 'morning', label: 'Утро (8:00–12:00)' },
  { id: 'day', label: 'День (12:00–17:00)' },
  { id: 'evening', label: 'Вечер (17:00–22:00)' }
];

const TYPE_IDS = APPLICATION_TYPES.map((t) => t.id);
const STATUS_IDS = APPLICATION_STATUSES.map((s) => s.id);
const TIME_SLOT_IDS = TIME_SLOTS.map((t) => t.id);

class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.field = field || null;
  }
}

/* ---------- базовые очистители ---------- */
function isObj(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function has(o, k) {
  return isObj(o) && Object.prototype.hasOwnProperty.call(o, k) && o[k] !== undefined && o[k] !== null;
}

function primitiveString(value) {
  return (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') ? String(value) : '';
}

function cleanText(value, max) {
  const s = primitiveString(value)
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return max && s.length > max ? s.slice(0, max).trim() : s;
}

function cleanMultiline(value, max) {
  let s = primitiveString(value)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (max && s.length > max) {
    s = s.slice(0, max).trim();
  }
  return s;
}

const URL_MAX = 600;
function cleanUrl(value, opts) {
  const allowRelative = !opts || opts.relative !== false;
  const allowContact = Boolean(opts && opts.contact);
  const s = String(value == null ? '' : value).trim();
  if (!s) return '';
  if (s.length > URL_MAX) return '';
  if (/[\s<>"'`\\]/.test(s)) return '';
  if (/^https?:\/\/[A-Za-z0-9\u0400-\u04ff._~:/?#[\]@!$&'()*+,;=%-]+$/i.test(s)) {
    try {
      const parsed = new URL(s);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return s;
    } catch (err) { return ''; }
    return '';
  }
  if (allowContact && /^(mailto:[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|tel:\+?[0-9()-]{5,20})$/i.test(s)) return s;
  if (allowRelative && /^\/(?!\/)[A-Za-z0-9_\-./%?#=&+~]*$/.test(s)) return s;
  return '';
}

function cleanImage(value) {
  const s = String(value == null ? '' : value).trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return cleanUrl(s, { relative: false });
  return /^\/(?!\/)[A-Za-z0-9_\-./%]+$/.test(s) && s.length <= URL_MAX ? s : '';
}

function cleanList(value, maxItems, maxLen) {
  if (!Array.isArray(value)) return [];
  const out = [];
  for (const item of value) {
    const s = cleanText(item, maxLen);
    if (s) out.push(s);
    if (out.length >= maxItems) break;
  }
  return out;
}

function cleanSlugList(value, maxItems, maxLen) {
  if (!Array.isArray(value)) return [];
  const out = [];
  for (const item of value) {
    const s = cleanText(item, maxLen);
    if (s && !out.includes(s)) out.push(s);
    if (out.length >= maxItems) break;
  }
  return out;
}

function cleanBool(value) {
  return value === true || value === 1 || value === '1' || value === 'true' || value === 'on';
}

function cleanInt(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  const i = Math.trunc(n);
  if (i < min || i > max) return fallback;
  return i;
}

function cleanTime(value) {
  const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(value == null ? '' : value).trim());
  if (!m) return '';
  return `${m[1].padStart(2, '0')}:${m[2]}`;
}

function pad2(n) { return String(n).padStart(2, '0'); }

function isValidIsoDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
  if (!m) return false;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const dt = new Date(y, mo - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d;
}

function localIsoDate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

const TRANSLIT = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya'
};

function slugify(value) {
  const s = String(value == null ? '' : value).toLowerCase().trim();
  let out = '';
  for (const ch of s) {
    if (TRANSLIT[ch] !== undefined) out += TRANSLIT[ch];
    else if (/[a-z0-9]/.test(ch)) out += ch;
    else out += '-';
  }
  return out.replace(/-+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
}

function cleanId(value) {
  const s = String(value == null ? '' : value).trim().toLowerCase();
  return /^[a-z0-9][a-z0-9-]{0,59}$/.test(s) ? s : '';
}

function uniqueId(preferred, fallbackPrefix, seen) {
  let base = cleanId(preferred) || slugify(preferred || '') || '';
  if (!base) base = fallbackPrefix || 'item';
  if (!seen.has(base)) {
    seen.add(base);
    return base;
  }
  for (let i = 2; i < 500; i++) {
    const cand = `${base}-${i}`;
    if (!seen.has(cand)) { seen.add(cand); return cand; }
  }
  let cand = `${base}-${Math.random().toString(36).slice(2, 7)}`;
  while (seen.has(cand)) cand = `${base}-${Math.random().toString(36).slice(2, 7)}`;
  seen.add(cand);
  return cand;
}

/* ---------- телефоны ---------- */
function normalizeRuPhone(value) {
  let digits = String(value == null ? '' : value).replace(/\D/g, '');
  if (digits.length === 10) digits = '7' + digits;
  if (digits.length !== 11) return '';
  if (digits[0] === '8') digits = '7' + digits.slice(1);
  if (digits[0] !== '7') return '';
  return `+7 (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 9)}-${digits.slice(9, 11)}`;
}

function formatPhone(value) {
  return normalizeRuPhone(value) || String(value == null ? '' : value);
}

/* ---------- нормализация контента ---------- */
function normalizeSettings(inp, base) {
  const s = isObj(inp) ? inp : {};
  const b = isObj(base) ? base : {};
  const pick = (k) => (has(s, k) ? s[k] : b[k]);
  const settings = {
    name: cleanText(pick('name'), 120),
    fullName: cleanText(pick('fullName'), 300),
    shortName: cleanText(pick('shortName'), 80),
    udmurtName: cleanText(pick('udmurtName'), 300),
    city: cleanText(pick('city'), 60),
    phone: cleanText(pick('phone'), 40),
    phone2: cleanText(pick('phone2'), 40),
    phone2Label: cleanText(pick('phone2Label'), 80),
    email: cleanText(pick('email'), 120),
    address: cleanText(pick('address'), 200),
    addressShort: cleanText(pick('addressShort'), 120),
    vk: cleanUrl(pick('vk'), { relative: false }),
    hours: cleanText(pick('hours'), 120),
    foundedYear: cleanText(pick('foundedYear'), 8),
    bookingNote: cleanMultiline(pick('bookingNote'), 400),
    requisites: cleanMultiline(pick('requisites'), 4000),
    ticker: cleanText(pick('ticker'), 500)
  };

  const heroIn = isObj(s.hero) ? s.hero : {};
  const heroBase = isObj(b.hero) ? b.hero : {};
  const hero = {
    eyebrow: cleanText(pick2(heroIn, heroBase, 'eyebrow'), 160),
    title: cleanText(pick2(heroIn, heroBase, 'title'), 120),
    titleAccent: cleanText(pick2(heroIn, heroBase, 'titleAccent'), 120),
    text: cleanMultiline(pick2(heroIn, heroBase, 'text'), 600),
    slides: []
  };
  const slidesIn = Array.isArray(heroIn.slides) ? heroIn.slides : (Array.isArray(heroBase.slides) ? heroBase.slides : []);
  for (const slide of slidesIn.slice(0, 6)) {
    if (!isObj(slide)) continue;
    const image = cleanImage(slide.image);
    if (!image) continue;
    hero.slides.push({
      image,
      label: cleanText(slide.label, 100),
      objectId: cleanId(slide.objectId) || ''
    });
  }
  settings.hero = hero;

  const statsIn = Array.isArray(s.stats) ? s.stats : (Array.isArray(b.stats) ? b.stats : []);
  settings.stats = [];
  for (const st of statsIn.slice(0, 6)) {
    if (!isObj(st)) continue;
    const value = cleanText(st.value, 12);
    const label = cleanText(st.label, 80);
    if (value && label) settings.stats.push({ value, label });
  }

  const linksIn = Array.isArray(s.links) ? s.links : (Array.isArray(b.links) ? b.links : []);
  settings.links = [];
  for (const link of linksIn.slice(0, 12)) {
    if (!isObj(link)) continue;
    const url = cleanUrl(link.url, { relative: false, contact: false });
    const label = cleanText(link.label, 80);
    if (url && label) settings.links.push({ label, url });
  }
  return settings;
}

function pick2(primary, fallback, key) {
  if (has(primary, key)) return primary[key];
  return fallback[key];
}

function normalizeObjects(input, base) {
  const source = Array.isArray(input) ? input : (Array.isArray(base) ? base : []);
  const seen = new Set();
  const out = [];
  for (const raw of source.slice(0, 30)) {
    if (!isObj(raw)) continue;
    const name = cleanText(raw.name, 120);
    if (!name) continue;
    const id = uniqueId(raw.id || slugify(name), 'object', seen);
    const image = cleanImage(raw.image);
    const gallery = [];
    if (Array.isArray(raw.gallery)) {
      for (const g of raw.gallery.slice(0, 10)) {
        const img = cleanImage(g);
        if (img && !gallery.includes(img)) gallery.push(img);
      }
    }
    out.push({
      id,
      name,
      category: cleanText(raw.category, 60),
      tagline: cleanText(raw.tagline, 240),
      description: cleanMultiline(raw.description, 5000),
      features: cleanList(raw.features, 14, 160),
      hours: cleanText(raw.hours, 160),
      phone: cleanText(raw.phone, 160),
      phoneNote: cleanText(raw.phoneNote, 80),
      address: cleanText(raw.address, 160),
      image,
      gallery,
      tags: cleanList(raw.tags, 10, 40),
      popular: cleanBool(raw.popular)
    });
  }
  return out;
}

function normalizeServices(input, base) {
  const source = Array.isArray(input) ? input : (Array.isArray(base) ? base : []);
  const seen = new Set();
  const out = [];
  for (const raw of source.slice(0, 40)) {
    if (!isObj(raw)) continue;
    const title = cleanText(raw.title, 140);
    if (!title) continue;
    out.push({
      id: uniqueId(raw.id || slugify(title), 'service', seen),
      title,
      category: cleanText(raw.category, 40),
      objectId: cleanId(raw.objectId) || '',
      price: cleanText(raw.price, 60),
      unit: cleanText(raw.unit, 60),
      badge: cleanText(raw.badge, 30),
      description: cleanMultiline(raw.description, 900),
      details: cleanList(raw.details, 14, 200),
      image: cleanImage(raw.image)
    });
  }
  return out;
}

function normalizeEvents(input, base) {
  const source = Array.isArray(input) ? input : (Array.isArray(base) ? base : []);
  const seen = new Set();
  const out = [];
  for (const raw of source.slice(0, 150)) {
    if (!isObj(raw)) continue;
    const title = cleanText(raw.title, 160);
    const date = String(raw.date || '').trim();
    if (!title || !isValidIsoDate(date)) continue;
    const dateEnd = isValidIsoDate(raw.dateEnd) && raw.dateEnd >= date ? raw.dateEnd : '';
    out.push({
      id: uniqueId(raw.id || slugify(title), 'event', seen),
      title,
      date,
      dateEnd,
      time: cleanText(raw.time, 60),
      objectId: cleanId(raw.objectId) || '',
      category: cleanText(raw.category, 40),
      age: cleanText(raw.age, 12),
      price: cleanText(raw.price, 60),
      image: cleanImage(raw.image),
      excerpt: cleanText(raw.excerpt, 320),
      description: cleanMultiline(raw.description, 6000),
      published: raw.published === undefined ? true : cleanBool(raw.published),
      featured: cleanBool(raw.featured)
    });
  }
  return out;
}

function normalizeNews(input, base) {
  const source = Array.isArray(input) ? input : (Array.isArray(base) ? base : []);
  const seen = new Set();
  const out = [];
  for (const raw of source.slice(0, 300)) {
    if (!isObj(raw)) continue;
    const title = cleanText(raw.title, 180);
    const date = String(raw.date || '').trim();
    if (!title || !isValidIsoDate(date)) continue;
    out.push({
      id: uniqueId(raw.id || slugify(title), 'news', seen),
      title,
      date,
      category: cleanText(raw.category, 40),
      image: cleanImage(raw.image),
      excerpt: cleanText(raw.excerpt, 320),
      body: cleanMultiline(raw.body, 8000),
      published: raw.published === undefined ? true : cleanBool(raw.published),
      pinned: cleanBool(raw.pinned)
    });
  }
  return out;
}

function normalizeSchedule(input, base) {
  const source = Array.isArray(input) ? input : (Array.isArray(base) ? base : []);
  const seen = new Set();
  const out = [];
  for (const raw of source.slice(0, 400)) {
    if (!isObj(raw)) continue;
    const title = cleanText(raw.title, 140);
    const day = cleanInt(raw.day, 1, 7, 0);
    const start = cleanTime(raw.start);
    const end = cleanTime(raw.end);
    if (!title || !day || !start || !end) continue;
    out.push({
      id: uniqueId(raw.id, 'sch', seen),
      objectId: cleanId(raw.objectId) || '',
      day,
      start,
      end,
      title,
      audience: cleanText(raw.audience, 100),
      note: cleanText(raw.note, 140)
    });
  }
  out.sort((a, b) => a.day - b.day || a.start.localeCompare(b.start) || a.title.localeCompare(b.title, 'ru'));
  return out;
}

function normalizeSchool(inp, base) {
  const s = isObj(inp) ? inp : {};
  const b = isObj(base) ? base : {};
  const pick = (k, max, multiline) => {
    const v = has(s, k) ? s[k] : b[k];
    return multiline ? cleanMultiline(v, max) : cleanText(v, max);
  };
  const coachesIn = Array.isArray(s.coaches) ? s.coaches : (Array.isArray(b.coaches) ? b.coaches : []);
  const seen = new Set();
  const coaches = [];
  for (const raw of coachesIn.slice(0, 30)) {
    if (!isObj(raw)) continue;
    const name = cleanText(raw.name, 120);
    if (!name) continue;
    coaches.push({
      id: uniqueId(raw.id || slugify(name), 'coach', seen),
      name,
      role: cleanText(raw.role, 120),
      groups: cleanText(raw.groups, 160),
      experience: cleanText(raw.experience, 120),
      education: cleanText(raw.education, 160),
      photo: cleanImage(raw.photo)
    });
  }
  const programs = cleanList(has(s, 'programs') ? s.programs : b.programs, 10, 240);
  return {
    title: pick('title', 160),
    lead: pick('lead', 700, true),
    founder: pick('founder', 240),
    founded: pick('founded', 40),
    address: pick('address', 200),
    students: pick('students', 20),
    form: pick('form', 60),
    language: pick('language', 60),
    head: pick('head', 120),
    headPhone: pick('headPhone', 60),
    email: pick('email', 120),
    about: pick('about', 4000, true),
    programs,
    admission: pick('admission', 4000, true),
    antidoping: pick('antidoping', 5000, true),
    coaches
  };
}

function normalizeLeadership(input, base) {
  const source = Array.isArray(input) ? input : (Array.isArray(base) ? base : []);
  const seen = new Set();
  const out = [];
  for (const raw of source.slice(0, 30)) {
    if (!isObj(raw)) continue;
    const name = cleanText(raw.name, 120);
    if (!name) continue;
    out.push({
      id: uniqueId(raw.id || slugify(name), 'person', seen),
      name,
      role: cleanText(raw.role, 160),
      phone: cleanText(raw.phone, 80),
      email: cleanText(raw.email, 120)
    });
  }
  return out;
}

function normalizeDocuments(input, base) {
  const source = Array.isArray(input) ? input : (Array.isArray(base) ? base : []);
  const seen = new Set();
  const out = [];
  for (const raw of source.slice(0, 200)) {
    if (!isObj(raw)) continue;
    const title = cleanText(raw.title, 220);
    if (!title) continue;
    const scope = raw.scope === 'school' ? 'school' : 'institution';
    out.push({
      id: uniqueId(raw.id || slugify(title), 'doc', seen),
      title,
      scope,
      category: cleanText(raw.category, 80) || (scope === 'school' ? 'Документы школы' : 'Документы учреждения'),
      date: cleanText(raw.date, 24),
      size: cleanText(raw.size, 20),
      url: cleanUrl(raw.url, { contact: false })
    });
  }
  return out;
}

function normalizePages(inp, base) {
  const p = isObj(inp) ? inp : {};
  const b = isObj(base) ? base : {};
  const out = {};
  for (const key of ['terrorism', 'corruption']) {
    const src = isObj(p[key]) ? p[key] : {};
    const fb = isObj(b[key]) ? b[key] : {};
    out[key] = {
      title: cleanText(has(src, 'title') ? src.title : fb.title, 160),
      lead: cleanText(has(src, 'lead') ? src.lead : fb.lead, 400),
      body: cleanMultiline(has(src, 'body') ? src.body : fb.body, 8000)
    };
  }
  return out;
}

function normalizeAbout(inp, base) {
  const a = isObj(inp) ? inp : {};
  const b = isObj(base) ? base : {};
  const timelineIn = Array.isArray(a.timeline) ? a.timeline : (Array.isArray(b.timeline) ? b.timeline : []);
  const seen = new Set();
  const timeline = [];
  for (const raw of timelineIn.slice(0, 30)) {
    if (!isObj(raw)) continue;
    const title = cleanText(raw.title, 160);
    if (!title) continue;
    timeline.push({
      id: uniqueId(raw.id || slugify(raw.year || title), 'tl', seen),
      year: cleanText(raw.year, 40),
      title,
      text: cleanText(raw.text, 500)
    });
  }
  return {
    lead: cleanText(has(a, 'lead') ? a.lead : b.lead, 600),
    history: cleanMultiline(has(a, 'history') ? a.history : b.history, 8000),
    timeline
  };
}

function normalizeFaq(input, base) {
  const source = Array.isArray(input) ? input : (Array.isArray(base) ? base : []);
  const seen = new Set();
  const out = [];
  for (const raw of source.slice(0, 40)) {
    if (!isObj(raw)) continue;
    const q = cleanText(raw.q, 220);
    const a = cleanMultiline(raw.a, 1500);
    if (!q || !a) continue;
    out.push({ id: uniqueId(raw.id || slugify(q), 'faq', seen), q, a });
  }
  return out;
}

function normalizeContent(input, base) {
  const src = isObj(input) ? input : {};
  const fb = isObj(base) ? base : {};
  const pickArr = (key) => (Array.isArray(src[key]) ? src[key] : fb[key]);
  return {
    version: Number.isInteger(src.version) ? src.version : (Number.isInteger(fb.version) ? fb.version : 1),
    updatedAt: typeof src.updatedAt === 'string' ? src.updatedAt : (fb.updatedAt || ''),
    settings: normalizeSettings(src.settings, fb.settings),
    objects: normalizeObjects(pickArr('objects'), fb.objects),
    services: normalizeServices(pickArr('services'), fb.services),
    events: normalizeEvents(pickArr('events'), fb.events),
    news: normalizeNews(pickArr('news'), fb.news),
    schedule: normalizeSchedule(pickArr('schedule'), fb.schedule),
    school: normalizeSchool(src.school, fb.school),
    leadership: normalizeLeadership(pickArr('leadership'), fb.leadership),
    documents: normalizeDocuments(pickArr('documents'), fb.documents),
    about: normalizeAbout(src.about, fb.about),
    pages: normalizePages(src.pages, fb.pages),
    faq: normalizeFaq(pickArr('faq'), fb.faq)
  };
}

/* ---------- обращения (форма обратной связи) ---------- */
function validateApplication(body, content, now) {
  if (!isObj(body)) throw new ValidationError('Некорректное сообщение');

  const name = cleanText(body.name, 80);
  if (name.length < 2) throw new ValidationError('Укажите имя — минимум 2 символа', 'name');
  if (name.length > 60) throw new ValidationError('Имя не должно превышать 60 символов', 'name');

  const phone = normalizeRuPhone(body.phone);
  if (!phone) throw new ValidationError('Укажите телефон в формате +7 (999) 123-45-67', 'phone');

  const email = cleanText(body.email, 120);
  if (email && !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)) {
    throw new ValidationError('Проверьте адрес электронной почты', 'email');
  }

  if (body.consent !== true) throw new ValidationError('Необходимо согласие на обработку персональных данных', 'consent');

  // ограничиваем с запасом, чтобы отличить слишком длинное сообщение от допустимого
  const message = cleanMultiline(body.message, 4000);
  if (message.length < 5) throw new ValidationError('Напишите сообщение — минимум 5 символов', 'message');
  if (message.length > 1200) throw new ValidationError('Сообщение не должно превышать 1200 символов', 'message');

  return { type: 'feedback', name, phone, email, message };
}

module.exports = {
  DAYS, EVENT_CATEGORIES, NEWS_CATEGORIES, SERVICE_CATEGORIES, DOC_SCOPES,
  APPLICATION_TYPES, APPLICATION_STATUSES, TIME_SLOTS, TYPE_IDS, STATUS_IDS, TIME_SLOT_IDS,
  ValidationError,
  isObj, has, cleanText, cleanMultiline, cleanUrl, cleanImage, cleanList, cleanSlugList,
  cleanBool, cleanInt, cleanTime, cleanId, uniqueId, slugify,
  isValidIsoDate, localIsoDate, pad2,
  normalizeRuPhone, formatPhone,
  normalizeSettings, normalizeObjects, normalizeServices, normalizeEvents, normalizeNews,
  normalizeSchedule, normalizeSchool, normalizeLeadership, normalizeDocuments, normalizePages,
  normalizeAbout, normalizeFaq, normalizeContent, validateApplication
};
