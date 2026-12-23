'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { startApp, call, login } = require('./helpers.js');

function startMockTelegram(mode) {
  const requests = [];
  const server = http.createServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      let body = null;
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (err) { /* ignore */ }
      requests.push({ url: req.url, method: req.method, body });
      if (mode === 'fail') {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, description: 'Bad Request: chat not found' }));
      } else {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, result: { message_id: 1 } }));
      }
    });
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve({ server, requests, base: `http://127.0.0.1:${server.address().port}` }));
  });
}

const MESSAGE = { type: 'feedback', name: 'Иван <b>Тест</b>', phone: '+7 912 000-00-01', email: 'ivan@example.com', message: 'Первый вопрос <script>alert(1)</script>\nВторая строка', consent: true };

test('Telegram: уведомление о сообщении отправляется и фиксируется', async (t) => {
  const mock = await startMockTelegram('ok');
  t.after(() => new Promise((resolve) => mock.server.close(resolve)));
  const s = await startApp({ telegramBotToken: 'TEST-TOKEN-123', telegramChatId: '-100777', telegramApiBase: mock.base });
  t.after(() => s.close());

  const res = await call(s.base, '/api/applications', { method: 'POST', body: MESSAGE });
  assert.equal(res.status, 201);

  assert.equal(mock.requests.length, 1);
  const req = mock.requests[0];
  assert.equal(req.url, '/botTEST-TOKEN-123/sendMessage');
  assert.equal(req.body.chat_id, '-100777');
  assert.equal(req.body.parse_mode, 'HTML');
  assert.ok(req.body.text.includes('Новое сообщение с сайта'));
  assert.ok(req.body.text.includes('+7 (912) 000-00-01'));
  assert.ok(req.body.text.includes('ivan@example.com'));
  assert.ok(req.body.text.includes('&lt;b&gt;Тест&lt;/b&gt;'), 'HTML в имени экранируется');
  assert.ok(req.body.text.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), 'HTML в сообщении экранируется');
  assert.equal(req.body.text.includes('<script>'), false);

  const token = await login(s.base);
  const state = await call(s.base, '/api/admin/state', { token });
  const app = state.data.applications.find((a) => a.publicId === res.data.publicId);
  assert.equal(app.notification.telegram, 'sent');
  assert.equal(app.notification.error, null);
  assert.equal(state.text.includes('TEST-TOKEN-123'), false, 'токен бота не попадает в API');
  assert.equal(state.data.meta.telegramConfigured, true);
});

test('Telegram: ошибка отправки не мешает принять сообщение', async (t) => {
  const mock = await startMockTelegram('fail');
  t.after(() => new Promise((resolve) => mock.server.close(resolve)));
  const s = await startApp({ telegramBotToken: 'TEST-TOKEN-123', telegramChatId: '-100777', telegramApiBase: mock.base });
  t.after(() => s.close());

  const res = await call(s.base, '/api/applications', { method: 'POST', body: MESSAGE });
  assert.equal(res.status, 201);

  const token = await login(s.base);
  const state = await call(s.base, '/api/admin/state', { token });
  const app = state.data.applications.find((a) => a.publicId === res.data.publicId);
  assert.ok(app, 'сообщение сохранено несмотря на ошибку Telegram');
  assert.equal(app.notification.telegram, 'failed');
  assert.match(app.notification.error, /500/);
  assert.match(app.notification.error, /chat not found/);
});

test('Telegram: без настроек уведомления пропускаются', async (t) => {
  const s = await startApp();
  t.after(() => s.close());
  const res = await call(s.base, '/api/applications', { method: 'POST', body: MESSAGE });
  assert.equal(res.status, 201);
  const token = await login(s.base);
  const state = await call(s.base, '/api/admin/state', { token });
  const app = state.data.applications[0];
  assert.equal(app.notification.telegram, 'skipped');
  assert.equal(state.data.meta.telegramConfigured, false);
});
