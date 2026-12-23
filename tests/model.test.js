'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const defaults = require('../shared/defaults.js');
const M = require('../shared/model.js');

test('normalizeRuPhone: приводит российские номера к единому формату', () => {
  assert.equal(M.normalizeRuPhone('9121234567'), '+7 (912) 123-45-67');
  assert.equal(M.normalizeRuPhone('89121234567'), '+7 (912) 123-45-67');
  assert.equal(M.normalizeRuPhone('+7 (34141) 3-59-22'), '+7 (341) 413-59-22', 'канонический формат для 11 цифр');
  assert.equal(M.normalizeRuPhone('+7 912 123 45 67'), '+7 (912) 123-45-67');
  assert.equal(M.normalizeRuPhone('12345'), '');
  assert.equal(M.normalizeRuPhone('+1 555 123 4567'), '');
  assert.equal(M.normalizeRuPhone(''), '');
});

test('cleanUrl: пропускает только безопасные ссылки', () => {
  assert.equal(M.cleanUrl('https://vk.com/skkprogress', { relative: false }), 'https://vk.com/skkprogress');
  assert.equal(M.cleanUrl('http://example.com/a?b=1#c'), 'http://example.com/a?b=1#c');
  assert.equal(M.cleanUrl('javascript:alert(1)'), '');
  assert.equal(M.cleanUrl('JaVaScRiPt:alert(1)'), '');
  assert.equal(M.cleanUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(M.cleanUrl('//evil.example/x'), '');
  assert.equal(M.cleanUrl('/uploads/abc.png'), '/uploads/abc.png');
  assert.equal(M.cleanUrl('/\\evil.example'), '');
  assert.equal(M.cleanUrl('mailto:test@example.com'), '');
  assert.equal(M.cleanUrl('mailto:test@example.com', { contact: true }), 'mailto:test@example.com');
  assert.equal(M.cleanUrl('https://example.com/путь'), 'https://example.com/путь');
});

test('cleanImage: не пропускает data:, mailto: и внешние схемы', () => {
  assert.equal(M.cleanImage('/assets/img/objects/fok.webp'), '/assets/img/objects/fok.webp');
  assert.equal(M.cleanImage('https://cdn.example.com/photo.jpg'), 'https://cdn.example.com/photo.jpg');
  assert.equal(M.cleanImage('data:image/png;base64,AAAA'), '');
  assert.equal(M.cleanImage('javascript:alert(1)'), '');
  assert.equal(M.cleanImage('//cdn.example.com/a.jpg'), '');
  assert.equal(M.cleanImage(' /uploads/a.png '), '/uploads/a.png');
});

test('slugify и uniqueId: транслитерация и уникальность', () => {
  assert.equal(M.slugify('Массовые катания на льду!'), 'massovye-kataniya-na-ldu');
  assert.equal(M.slugify('  ФОК на Карла Маркса  '), 'fok-na-karla-marksa');
  const seen = new Set();
  assert.equal(M.uniqueId('news', 'news', seen), 'news');
  assert.equal(M.uniqueId('news', 'news', seen), 'news-2');
  assert.equal(M.uniqueId('', 'item', seen), 'item');
  assert.equal(M.uniqueId('', 'item', seen), 'item-2');
});

test('normalizeContent: базовый контент корректен', () => {
  const content = M.normalizeContent(defaults(), defaults());
  assert.equal(content.objects.length, 9);
  assert.equal(content.objects[0].id, 'ledovyj-dvorets');
  assert.ok(content.services.length >= 8);
  assert.ok(content.events.length >= 8);
  assert.ok(content.news.length >= 7);
  assert.ok(content.schedule.length >= 20);
  assert.equal(content.school.coaches.length, 4);
  assert.ok(content.leadership.length >= 6);
  assert.ok(content.documents.length >= 10);
  assert.equal(content.faq.length, 6);
  assert.equal(content.settings.hero.slides.length, 4);
  assert.equal(content.settings.stats.length, 4);
  // расписание отсортировано по дню и времени
  for (let i = 1; i < content.schedule.length; i++) {
    const prev = content.schedule[i - 1], cur = content.schedule[i];
    assert.ok(prev.day < cur.day || (prev.day === cur.day && prev.start <= cur.start));
  }
});

test('normalizeContent: очищает опасные ссылки и дубликаты', () => {
  const base = defaults();
  const dirty = JSON.parse(JSON.stringify(base));
  dirty.settings.vk = 'javascript:alert(1)';
  dirty.settings.links = [{ label: 'Плохая', url: 'javascript:alert(1)' }, { label: 'Хорошая', url: 'https://gosuslugi.ru' }];
  dirty.objects[1].image = 'data:image/svg+xml,<svg onload=alert(1)>';
  dirty.objects[1].gallery = ['javascript:alert(1)', '/assets/img/objects/bassejn.webp'];
  dirty.news.push({ id: dirty.news[0].id, title: 'Дубликат', date: '2026-01-01', body: 'x', published: true });
  dirty.events.push({ id: 'bad-date', title: 'Без даты', date: 'not-a-date' });
  dirty.schedule.push({ id: 'bad-time', day: 1, start: '25:99', end: '10:00', title: 'Плохое время' });
  dirty.objects.push({ name: '', tagline: 'Без названия' });
  const clean = M.normalizeContent(dirty, base);
  assert.equal(clean.settings.vk, '');
  assert.deepEqual(clean.settings.links, [{ label: 'Хорошая', url: 'https://gosuslugi.ru' }]);
  assert.equal(clean.objects[1].image, '');
  assert.deepEqual(clean.objects[1].gallery, ['/assets/img/objects/bassejn.webp']);
  const ids = clean.news.map((n) => n.id);
  assert.equal(new Set(ids).size, ids.length, 'идентификаторы новостей уникальны');
  assert.ok(!clean.events.some((e) => e.id === 'bad-date'), 'событие с некорректной датой отбрасывается');
  assert.ok(!clean.schedule.some((s) => s.id === 'bad-time'), 'занятие с некорректным временем отбрасывается');
  assert.ok(clean.objects.every((o) => o.name.length > 0), 'объекты без названия отбрасываются');
  assert.equal(Object.prototype.hasOwnProperty.call(clean, '__proto__'), false);
  assert.equal(clean.objects.length, 9);
  assert.equal({}.polluted, undefined);
});

test('normalizeContent: устойчив к мусору и prototype pollution', () => {
  const base = defaults();
  const clean = M.normalizeContent(JSON.parse('{"__proto__":{"polluted":true},"objects":"oops","news":null,"settings":{"name":{"x":1}}}'), base);
  assert.equal(clean.settings.name, '');
  assert.equal(clean.objects.length, 9, 'при отсутствии массива используется база');
  assert.equal(({}).polluted, undefined);
  assert.equal(M.normalizeContent(null, base).objects.length, 9);
});

test('validateApplication: принимает корректное сообщение', () => {
  const content = defaults();
  const res = M.validateApplication({ type: 'feedback', name: '  Анна  ', phone: '8 912 123-45-67', email: 'anna@example.com', message: '  Здравствуйте!\nКогда работает бассейн?  ', consent: true, objectId: 'hack', extra: 'x' }, content);
  assert.deepEqual(res, {
    type: 'feedback', name: 'Анна', phone: '+7 (912) 123-45-67', email: 'anna@example.com', message: 'Здравствуйте!\nКогда работает бассейн?'
  });
});

test('validateApplication: отклоняет некорректные данные с указанием поля', () => {
  const content = defaults();
  const valid = { type: 'feedback', name: 'Анна', phone: '+79121234567', message: 'Хочу узнать расписание на январь', consent: true };
  const check = (patch, field) => {
    try {
      M.validateApplication(Object.assign({}, valid, patch), content);
      assert.fail('ожидалась ошибка для поля ' + field);
    } catch (err) {
      assert.ok(err instanceof M.ValidationError);
      assert.equal(err.field, field);
    }
  };
  check({ name: 'A' }, 'name');
  check({ name: '   ' }, 'name');
  check({ phone: '123' }, 'phone');
  check({ email: 'not-an-email' }, 'email');
  check({ message: 'ok' }, 'message');
  check({ message: 'x'.repeat(1300) }, 'message');
  check({ consent: false }, 'consent');
  check({ consent: 'yes' }, 'consent');
});
