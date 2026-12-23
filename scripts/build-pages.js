#!/usr/bin/env node
'use strict';

/*
 * Сборка статической демо-версии для GitHub Pages.
 * Результат — каталог dist-pages/ (index.html, 404.html, admin.html, assets/, data/).
 * Запросы к /api/* в демо-версии перехватывает assets/js/static-api.js и хранит данные в localStorage.
 *
 * Запуск:  node scripts/build-pages.js
 * Адрес:   переменная окружения PAGES_URL (по умолчанию https://prismacat-ui.github.io)
 */

const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const defaults = require('../shared/defaults.js');
const M = require('../shared/model.js');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'dist-pages');
const SITE_URL = String(process.env.PAGES_URL || 'https://prismacat-ui.github.io').replace(/\/+$/, '');

const TITLE = 'МАУ СКК «Прогресс» — официальный сайт';
const DESCRIPTION = 'Спортивно-культурный комплекс «Прогресс» в Глазове: ледовая арена, бассейн, стадион, спортивная школа, афиша, расписание и контакты. г. Глазов, ул. Кирова, 38.';

function esc(v) {
  return String(v).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}

async function copyDir(src, dest) {
  await fsp.mkdir(dest, { recursive: true });
  const entries = await fsp.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) await copyDir(from, to);
    else await fsp.copyFile(from, to);
  }
}

function injectScript(html, scriptTag, beforeNeedle) {
  const idx = html.indexOf(beforeNeedle);
  if (idx < 0) throw new Error('Не найден фрагмент для вставки скрипта: ' + beforeNeedle);
  return html.slice(0, idx) + scriptTag + '\n  ' + html.slice(idx);
}

async function main() {
  await fsp.rm(OUT, { recursive: true, force: true });
  await fsp.mkdir(OUT, { recursive: true });

  // 1. Статика
  await copyDir(path.join(ROOT, 'assets'), path.join(OUT, 'assets'));
  await fsp.copyFile(path.join(ROOT, 'static', 'static-api.js'), path.join(OUT, 'assets', 'js', 'static-api.js'));
  await fsp.copyFile(path.join(ROOT, 'favicon.svg'), path.join(OUT, 'favicon.svg'));

  const stamp = Date.now().toString(36);
  const versionAssets = (html) => html
    .replace(/href="\/assets\/fonts\/fonts\.css"/g, `href="/assets/fonts/fonts.css?v=${stamp}"`)
    .replace(/href="\/assets\/css\/site\.css"/g, `href="/assets/css/site.css?v=${stamp}"`)
    .replace(/href="\/assets\/css\/admin\.css"/g, `href="/assets/css/admin.css?v=${stamp}"`)
    .replace(/src="\/assets\/js\/static-api\.js"/g, `src="/assets/js/static-api.js?v=${stamp}"`)
    .replace(/src="\/assets\/js\/app\.js"/g, `src="/assets/js/app.js?v=${stamp}"`)
    .replace(/src="\/assets\/js\/admin\.js"/g, `src="/assets/js/admin.js?v=${stamp}"`);

  // 2. index.html с готовыми мета-тегами
  const appScript = '<script src="/assets/js/app.js" defer></script>';
  let index = await fsp.readFile(path.join(ROOT, 'index.html'), 'utf8');
  index = index
    .replace(/__PAGE_TITLE__/g, () => esc(TITLE))
    .replace(/__PAGE_DESCRIPTION__/g, () => esc(DESCRIPTION))
    .replace(/__OG_TYPE__/g, () => 'website')
    .replace(/__PAGE_URL__/g, () => esc(SITE_URL + '/'))
    .replace(/__OG_IMAGE__/g, () => esc(SITE_URL + '/assets/img/objects/ledovyj-dvorets.webp'));
  index = injectScript(index, '<script src="/assets/js/static-api.js"></script>', appScript);
  if (index.includes('__PAGE_') || index.includes('__OG_')) throw new Error('В index.html остались незаменённые токены');

  // 3. 404.html — тот же SPA для глубоких ссылок (GitHub Pages отдаёт его для любых неизвестных путей)
  const adminRedirect = '<script>if (/^\\/admin\\/?$/.test(location.pathname)) location.replace(\'/admin.html\' + location.hash);</script>';
  const notFound = index.replace('<script src="/assets/js/static-api.js"></script>', adminRedirect + '\n  <script src="/assets/js/static-api.js"></script>');
  await fsp.writeFile(path.join(OUT, 'index.html'), versionAssets(index), 'utf8');
  await fsp.writeFile(path.join(OUT, '404.html'), versionAssets(notFound), 'utf8');

  // 4. admin.html (без пароля; в статической сборке подключаем демо-API)
  let admin = await fsp.readFile(path.join(ROOT, 'admin.html'), 'utf8');
  admin = injectScript(admin, '<script src="/assets/js/static-api.js"></script>', '<script src="/assets/js/admin.js" defer></script>');
  await fsp.writeFile(path.join(OUT, 'admin.html'), versionAssets(admin), 'utf8');

  // 5. Данные
  const content = M.normalizeContent(defaults(), defaults());
  content.version = 1;
  content.updatedAt = new Date().toISOString();
  await fsp.mkdir(path.join(OUT, 'data'), { recursive: true });
  await fsp.writeFile(path.join(OUT, 'data', 'content.json'), JSON.stringify(content, null, 2), 'utf8');
  await fsp.writeFile(path.join(OUT, 'data', 'applications.json'), '[]', 'utf8');

  // 6. Служебные файлы
  await fsp.writeFile(path.join(OUT, '.nojekyll'), '', 'utf8');
  await fsp.writeFile(path.join(OUT, 'robots.txt'), 'User-agent: *\nAllow: /\nDisallow: /admin.html\n', 'utf8');

  let files = 0;
  let bytes = 0;
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(p);
      else { files += 1; bytes += fs.statSync(p).size; }
    }
  })(OUT);
  console.log(`GitHub Pages сборка готова: ${OUT}`);
  console.log(`Файлов: ${files}, объём: ${(bytes / 1024 / 1024).toFixed(2)} МБ, адрес: ${SITE_URL}/`);
  console.log('Проверка локально: node scripts/serve-pages.js  (http://localhost:4180/)');
}

main().catch((err) => { console.error(err); process.exitCode = 1; });
