'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../server.js');

async function startApp(overrides = {}) {
  const dataDir = overrides.dataDir || fs.mkdtempSync(path.join(os.tmpdir(), 'skk-test-'));
  const app = createApp(Object.assign({ dataDir, quiet: true, adminPassword: 'test-secret' }, overrides));
  await app.init();
  await new Promise((resolve) => app.server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${app.server.address().port}`;
  return {
    app, base, dataDir,
    close: () => new Promise((resolve) => app.server.close(resolve))
  };
}

async function call(base, pathname, opts = {}) {
  const headers = Object.assign({ Accept: 'application/json' }, opts.headers || {});
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  if (opts.token) headers.Authorization = 'Bearer ' + opts.token;
  const res = await fetch(base + pathname, {
    method: opts.method || 'GET',
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    redirect: 'manual'
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch (err) { /* не JSON */ }
  return { status: res.status, headers: res.headers, text, data };
}

async function login(base, password = 'test-secret') {
  const res = await call(base, '/api/admin/login', { method: 'POST', body: { password } });
  return res.data && res.data.token;
}

module.exports = { startApp, call, login };
