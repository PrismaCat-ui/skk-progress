'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { startApp, call, login } = require('./helpers.js');

const PNG_1X1 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

function htmlGet(base, pathname) {
  return fetch(base + pathname, { headers: { Accept: 'text/html,application/xhtml+xml' }, redirect: 'manual' });
}

test('API: health и контент', async (t) => {
  const s = await startApp();
  t.after(() => s.close());

  const health = await call(s.base, '/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.ok, true);
  assert.equal(health.data.service, 'skk-progress');

  const content = await call(s.base, '/api/content');
  assert.equal(content.status, 200);
  assert.equal(content.data.ok, true);
  assert.equal(content.data.content.objects.length, 9);
  assert.equal(content.headers.get('cache-control'), 'no-store');
  assert.equal(content.text.includes('applications'), false, 'публичный API не отдаёт обращения');

  const missing = await call(s.base, '/api/does-not-exist');
  assert.equal(missing.status, 404);
  assert.equal(missing.data.ok, false);
});

test('Обратная связь: приём, валидация и хранение', async (t) => {
  const s = await startApp();
  t.after(() => s.close());

  const valid = { type: 'feedback', name: 'Ольга Иванова', phone: '8 (912) 555-12-34', email: 'olga@example.com', message: 'Когда работает бассейн в январские праздники?', consent: true };
  const created = await call(s.base, '/api/applications', { method: 'POST', body: valid });
  assert.equal(created.status, 201);
  assert.equal(created.data.ok, true);
  assert.match(created.data.publicId, /^PR-\d{6}-\d{4}$/);

  const token = await login(s.base);
  const state = await call(s.base, '/api/admin/state', { token });
  assert.equal(state.status, 200);
  assert.equal(state.data.applications.length, 1);
  const app = state.data.applications[0];
  assert.equal(app.name, 'Ольга Иванова');
  assert.equal(app.phone, '+7 (912) 555-12-34');
  assert.equal(app.status, 'new');
  assert.equal(app.message, valid.message);
  assert.equal(app.notification.telegram, 'skipped');
  assert.equal(app.notification.error, null);
  assert.deepEqual(app.statusHistory.map((h) => h.status), ['new']);

  const cases = [
    [{ ...valid, consent: false }, 'consent'],
    [{ ...valid, name: 'A' }, 'name'],
    [{ ...valid, phone: '123' }, 'phone'],
    [{ ...valid, email: 'bad-email' }, 'email'],
    [{ ...valid, message: 'ok' }, 'message'],
    [{ ...valid, message: 'x'.repeat(1300) }, 'message']
  ];
  for (const [body, field] of cases) {
    const res = await call(s.base, '/api/applications', { method: 'POST', body });
    assert.equal(res.status, 400, 'ожидалась ошибка 400 для поля ' + field);
    assert.equal(res.data.field, field);
    assert.ok(res.data.error.length > 3);
  }

  // honeypot: ответ успешный, но запись не создаётся
  const bot = await call(s.base, '/api/applications', { method: 'POST', body: { ...valid, name: 'Бот', website: 'http://spam.example' } });
  assert.equal(bot.status, 201);
  const state2 = await call(s.base, '/api/admin/state', { token });
  assert.equal(state2.data.applications.length, 1, 'заявка с заполненным honeypot не сохраняется');
  assert.equal(state2.data.applications[0].name, 'Ольга Иванова');
});

test('Обратная связь: неверный Content-Type и лимит запросов', async (t) => {
  const s = await startApp();
  t.after(() => s.close());

  const wrongType = await fetch(s.base + '/api/applications', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{}' });
  assert.equal(wrongType.status, 415);

  const body = { type: 'feedback', name: 'Тест Тестов', phone: '+79121112233', message: 'Проверка лимита запросов', consent: true };
  // запрос с неверным Content-Type выше тоже учитывается лимитером (1 из 10)
  for (let i = 0; i < 9; i++) {
    const res = await call(s.base, '/api/applications', { method: 'POST', body });
    assert.equal(res.status, 201, `запрос №${i + 2}`);
  }
  const blocked = await call(s.base, '/api/applications', { method: 'POST', body });
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers.get('retry-after')) > 0);
  assert.match(blocked.data.error, /Слишком много/);
});

test('Админ-панель: вход, сессия, выход', async (t) => {
  const s = await startApp();
  t.after(() => s.close());

  const noAuth = await call(s.base, '/api/admin/state');
  assert.equal(noAuth.status, 401);

  const bad = await call(s.base, '/api/admin/login', { method: 'POST', body: { password: 'wrong' } });
  assert.equal(bad.status, 401);
  assert.equal(bad.data.ok, false);

  const ok = await call(s.base, '/api/admin/login', { method: 'POST', body: { password: 'test-secret' } });
  assert.equal(ok.status, 200);
  assert.match(ok.data.token, /^[a-f0-9]{64}$/);
  assert.equal(ok.data.meta.defaultPasswordInUse, false);
  const token = ok.data.token;

  const state = await call(s.base, '/api/admin/state', { token });
  assert.equal(state.status, 200);
  assert.equal(state.data.meta.options.days.length, 7);
  assert.ok(state.data.meta.options.applicationStatuses.some((x) => x.id === 'new'));
  assert.equal(JSON.stringify(state.data).includes('test-secret'), false, 'пароль не попадает в API');
  assert.equal(JSON.stringify(state.data).includes(token), false, 'токен не дублируется в теле ответа');

  await call(s.base, '/api/admin/logout', { method: 'POST', token });
  const afterLogout = await call(s.base, '/api/admin/state', { token });
  assert.equal(afterLogout.status, 401);
});

test('Контент: сохранение, версии, конфликт вкладок и перезапуск', async (t) => {
  const s = await startApp();
  t.after(() => s.close());
  const token = await login(s.base);

  const initial = (await call(s.base, '/api/admin/state', { token })).data;
  const content = JSON.parse(JSON.stringify(initial.content));
  content.settings.name = 'МАУ СКК «Прогресс» (тест)';
  content.settings.vk = 'javascript:alert(1)';
  content.objects[0].image = 'javascript:alert(2)';
  content.news.unshift({ title: 'Новая тестовая новость', date: '2026-12-23', category: 'События', body: 'Текст новости', published: true });
  content.events.push({ title: 'Событие без даты', date: '2026-13-40', published: true });
  content.objects[1].gallery = ['javascript:x', '/uploads/photo.webp'];

  const saved = await call(s.base, '/api/admin/content', { method: 'PUT', token, body: { baseVersion: initial.meta.version, content } });
  assert.equal(saved.status, 200);
  assert.equal(saved.data.version, initial.meta.version + 1);
  assert.equal(saved.data.content.settings.name, 'МАУ СКК «Прогресс» (тест)');
  assert.equal(saved.data.content.settings.vk, '');
  assert.equal(saved.data.content.objects[0].image, '');
  assert.deepEqual(saved.data.content.objects[1].gallery, ['/uploads/photo.webp']);
  assert.equal(saved.data.content.events.length, initial.content.events.length, 'событие с невалидной датой не сохраняется');
  const added = saved.data.content.news[0];
  assert.ok(added.id && added.id.length > 2, 'новости назначен идентификатор');
  assert.equal(added.pinned, false);

  // конфликт версий
  const stale = await call(s.base, '/api/admin/content', { method: 'PUT', token, body: { baseVersion: initial.meta.version, content } });
  assert.equal(stale.status, 409);
  assert.equal(stale.data.ok, false);
  assert.equal(stale.data.content.settings.name, 'МАУ СКК «Прогресс» (тест)', 'при конфликте возвращается актуальный контент');

  // без авторизации
  const unauth = await call(s.base, '/api/admin/content', { method: 'PUT', body: { baseVersion: 2, content } });
  assert.equal(unauth.status, 401);

  // перезапуск приложения с тем же каталогом данных
  await s.close();
  const s2 = await startApp({ dataDir: s.dataDir });
  t.after(() => s2.close());
  const pub = await call(s2.base, '/api/content');
  assert.equal(pub.data.content.settings.name, 'МАУ СКК «Прогресс» (тест)');
  assert.equal(pub.data.content.version, initial.meta.version + 1);
  assert.equal(pub.data.content.news[0].title, 'Новая тестовая новость');
});

test('Обращения: статусы, заметки, удаление и CSV', async (t) => {
  const s = await startApp();
  t.after(() => s.close());
  const token = await login(s.base);

  const mk = async (name, phone, message) => (await call(s.base, '/api/applications', { method: 'POST', body: { type: 'feedback', name, phone, message, consent: true } })).data.publicId;
  const p1 = await mk('Пётр Первый', '+79120000001', '=HYPERLINK("http://evil.example","клик")');
  const p2 = await mk('Анна Вторая', '+79120000002', 'Вопрос про абонемент; и ещё один вопрос');

  const list = (await call(s.base, '/api/admin/state', { token })).data.applications;
  const app1 = list.find((a) => a.publicId === p1);
  assert.ok(app1);

  const patched = await call(s.base, `/api/admin/applications/${app1.id}`, { method: 'PATCH', token, body: { status: 'in_progress', adminNote: 'Перезвонили, уточняем детали' } });
  assert.equal(patched.status, 200);
  assert.equal(patched.data.application.status, 'in_progress');
  assert.equal(patched.data.application.adminNote, 'Перезвонили, уточняем детали');
  assert.deepEqual(patched.data.application.statusHistory.map((h) => h.status), ['new', 'in_progress']);

  const badStatus = await call(s.base, `/api/admin/applications/${app1.id}`, { method: 'PATCH', token, body: { status: 'hacked' } });
  assert.equal(badStatus.status, 400);

  const csvFetch = await fetch(s.base + '/api/admin/applications.csv', { headers: { Authorization: 'Bearer ' + token, Accept: 'text/csv' } });
  assert.equal(csvFetch.status, 200);
  assert.match(csvFetch.headers.get('content-type'), /text\/csv/);
  assert.match(csvFetch.headers.get('content-disposition'), /attachment; filename="applications-\d{4}-\d{2}-\d{2}\.csv"/);
  const csvBuf = Buffer.from(await csvFetch.arrayBuffer());
  assert.deepEqual([...csvBuf.subarray(0, 3)], [0xEF, 0xBB, 0xBF], 'CSV начинается с BOM для Excel');
  const csvText = csvBuf.subarray(3).toString('utf8');
  assert.ok(csvText.includes('Номер;Дата создания;Статус;Имя;Телефон;E-mail;Сообщение;Заметка администратора'));
  assert.ok(csvText.includes(p1));
  assert.ok(csvText.includes("'=HYPERLINK"), 'формулы экранируются от инъекций в CSV');
  assert.ok(csvText.includes('"Вопрос про абонемент; и ещё один вопрос"'), 'точка с запятой в тексте экранируется кавычками');
  assert.ok(csvText.includes('В работе'));

  const csvNoAuth = await call(s.base, '/api/admin/applications.csv');
  assert.equal(csvNoAuth.status, 401);

  const app2 = list.find((a) => a.publicId === p2);
  const del = await call(s.base, `/api/admin/applications/${app2.id}`, { method: 'DELETE', token });
  assert.equal(del.status, 200);
  const delAgain = await call(s.base, `/api/admin/applications/${app2.id}`, { method: 'DELETE', token });
  assert.equal(delAgain.status, 404);
  const after = (await call(s.base, '/api/admin/state', { token })).data.applications;
  assert.equal(after.length, 1);
  assert.equal(after[0].publicId, p1);
});

test('Загрузка изображений: проверка типа, размера и выдача файла', async (t) => {
  const s = await startApp();
  t.after(() => s.close());

  const noAuth = await call(s.base, '/api/admin/upload', { method: 'POST', body: { dataUrl: 'data:image/png;base64,' + PNG_1X1 } });
  assert.equal(noAuth.status, 401);

  const token = await login(s.base);
  const badMime = await call(s.base, '/api/admin/upload', { method: 'POST', token, body: { dataUrl: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' } });
  assert.equal(badMime.status, 400);

  const fakePng = await call(s.base, '/api/admin/upload', { method: 'POST', token, body: { dataUrl: 'data:image/png;base64,' + Buffer.from('this is definitely not a png file').toString('base64') } });
  assert.equal(fakePng.status, 400);
  assert.match(fakePng.data.error, /не похоже на изображение/);

  const ok = await call(s.base, '/api/admin/upload', { method: 'POST', token, body: { dataUrl: 'data:image/png;base64,' + PNG_1X1 } });
  assert.equal(ok.status, 200);
  assert.match(ok.data.url, /^\/uploads\/[a-f0-9]{24}\.png$/);

  const file = await fetch(s.base + ok.data.url);
  assert.equal(file.status, 200);
  assert.equal(file.headers.get('content-type'), 'image/png');
  assert.match(file.headers.get('cache-control'), /immutable/);
  const bytes = Buffer.from(await file.arrayBuffer());
  assert.deepEqual(bytes, Buffer.from(PNG_1X1, 'base64'));

  // повторная загрузка того же файла не создаёт дубликат
  const again = await call(s.base, '/api/admin/upload', { method: 'POST', token, body: { dataUrl: 'data:image/png;base64,' + PNG_1X1 } });
  assert.equal(again.data.url, ok.data.url);

  const traversal = await fetch(s.base + '/uploads/..%2Fcontent.json');
  assert.equal(traversal.status, 404);
  const missing = await fetch(s.base + '/uploads/000000000000000000000000.png');
  assert.equal(missing.status, 404);
});

test('SEO, мета-теги, robots, sitemap и статика', async (t) => {
  const s = await startApp();
  t.after(() => s.close());

  const home = await htmlGet(s.base, '/');
  assert.equal(home.status, 200);
  const homeHtml = await home.text();
  assert.ok(homeHtml.includes('<title>МАУ СКК «Прогресс» — официальный сайт</title>'));
  assert.equal(homeHtml.includes('__PAGE_TITLE__'), false);
  assert.match(home.headers.get('content-security-policy') || '', /default-src 'self'/);
  assert.equal(home.headers.get('x-content-type-options'), 'nosniff');

  const obj = await htmlGet(s.base, '/objects/bassejn');
  assert.equal(obj.status, 200);
  assert.ok((await obj.text()).includes('Плавательный бассейн — МАУ СКК «Прогресс»'));

  const newsItem = await htmlGet(s.base, '/news/grafik-raboty-v-novogodnie-prazdniki');
  assert.equal(newsItem.status, 200);
  assert.ok((await newsItem.text()).includes('График работы комплекса в новогодние праздники — МАУ СКК «Прогресс»'));

  const removedBooking = await htmlGet(s.base, '/booking');
  assert.equal(removedBooking.status, 404, 'страница онлайн-записи удалена');
  assert.ok((await removedBooking.text()).includes('Страница не найдена'));

  const unknownNews = await htmlGet(s.base, '/news/no-such-news');
  assert.equal(unknownNews.status, 404);
  assert.equal(unknownNews.headers.get('x-robots-tag'), 'noindex');

  const admin = await htmlGet(s.base, '/admin');
  assert.equal(admin.status, 200);
  assert.match(admin.headers.get('x-robots-tag') || '', /noindex/);
  assert.ok((await admin.text()).includes('Панель управления'));

  const robots = await (await fetch(s.base + '/robots.txt')).text();
  assert.ok(robots.includes('Disallow: /admin'));
  assert.ok(robots.includes(`Sitemap: ${s.base}/sitemap.xml`));

  const sitemap = await (await fetch(s.base + '/sitemap.xml')).text();
  assert.ok(sitemap.includes(`<loc>${s.base}/objects/bassejn</loc>`));
  assert.ok(sitemap.includes(`<loc>${s.base}/afisha/massovye-kataniya-v-novogodnie-prazdniki</loc>`));
  assert.ok(sitemap.includes(`<loc>${s.base}/contacts</loc>`));
  assert.equal(sitemap.includes('/booking'), false, 'удалённая онлайн-запись отсутствует в sitemap');

  const css = await fetch(s.base + '/assets/css/site.css');
  assert.equal(css.status, 200);
  assert.match(css.headers.get('content-type'), /text\/css/);

  for (const badPath of ['/server.js', '/assets/../server.js', '/assets/%2e%2e/server.js', '/data/content.json', '/package.json']) {
    const res = await fetch(s.base + badPath);
    assert.equal(res.status, 404, 'закрытый путь: ' + badPath);
  }
});

test('Подсказка о демо-пароле показывается только при пароле по умолчанию', async (t) => {
  const prev = process.env.ADMIN_PASSWORD;
  process.env.ADMIN_PASSWORD = '';
  t.after(() => { if (prev === undefined) delete process.env.ADMIN_PASSWORD; else process.env.ADMIN_PASSWORD = prev; });

  const demo = await startApp({ adminPassword: undefined });
  t.after(() => demo.close());
  const demoAdmin = await (await fetch(demo.base + '/admin')).text();
  assert.ok(demoAdmin.includes('progress-demo'), 'подсказка демо-пароля внедрена сервером');
  assert.ok(demoAdmin.includes('ADMIN_PASSWORD'));
  assert.equal(demo.app.config.usingDefaultPassword, true);

  const custom = await startApp({ adminPassword: 'super-secret-pass' });
  t.after(() => custom.close());
  const customAdmin = await (await fetch(custom.base + '/admin')).text();
  assert.equal(customAdmin.includes('progress-demo'), false, 'при своём пароле подсказки нет');
  assert.equal(custom.app.config.usingDefaultPassword, false);
});
