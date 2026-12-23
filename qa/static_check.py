"""Проверка статической демо-сборки (dist-pages) — как на GitHub Pages."""
import os, sys, re, json
from playwright.sync_api import sync_playwright, expect

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4180'
EDGE = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, 'shots')
PROJ = os.path.dirname(HERE)
os.makedirs(SHOTS, exist_ok=True)
UPLOAD_SRC = os.path.join(PROJ, 'assets', 'img', 'objects', 'fok.webp')

failures = []
def check(cond, msg):
    if cond:
        print('  OK  ', msg)
    else:
        print('  FAIL', msg)
        failures.append(msg)

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=EDGE, headless=True)
        ctx = browser.new_context(viewport={'width': 1440, 'height': 900}, locale='ru-RU', accept_downloads=True)
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
        page.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' else None)

        print('== Статическая главная ==')
        resp = page.goto(BASE + '/', wait_until='networkidle')
        check(resp.status == 200, 'главная отдаётся со статусом 200')
        page.wait_for_timeout(500)
        check(page.locator('.obj-card').count() == 9, '9 карточек объектов (контент из data/content.json)')
        check('МАУ СКК «Прогресс» — официальный сайт' in page.title(), 'статический title корректен')
        check(page.locator('.header__cta').get_attribute('href').startswith('tel:'), 'CTA в шапке — телефон')
        check(page.locator('footer a[href="/admin.html"]').count() == 1, 'ссылка на панель ведёт на /admin.html')

        print('== Переходы и глубокая ссылка ==')
        page.locator('.obj-card', has_text='Плавательный бассейн').first.click()
        page.wait_for_timeout(500)
        check(page.url.endswith('/objects/bassejn'), 'SPA-переход в карточку объекта: ' + page.url)
        check('плавательный бассейн' in page.locator('h1').inner_text().lower(), 'заголовок объекта отрисован')
        resp2 = page.reload(wait_until='networkidle')
        page.wait_for_timeout(500)
        check(resp2.status == 404, 'GitHub Pages отдаёт 404.html для глубокой ссылки (ожидаемо)')
        check(page.locator('.detail-hero h1').count() == 1 and 'плавательный бассейн' in page.locator('.detail-hero h1').inner_text().lower(), 'после перезагрузки глубокая ссылка работает через 404.html')
        check(page.locator('.not-found').count() == 0, 'страница 404 не показывается')
        page.goto(BASE + '/no-such-page', wait_until='networkidle')
        page.wait_for_timeout(400)
        check(page.locator('.not-found').count() == 1, 'несуществующий путь показывает страницу «не найдено»')

        print('== Поиск и фильтры ==')
        page.goto(BASE + '/', wait_until='networkidle')
        page.locator('[data-action="open-search"]').first.click()
        page.fill('#search-input', 'бассейн')
        page.wait_for_timeout(250)
        check(page.locator('#search-body .search-result').count() >= 1, 'поиск работает в статической сборке')
        page.keyboard.press('Escape')
        page.goto(BASE + '/afisha', wait_until='networkidle')
        n1 = page.locator('.event-card').count()
        page.locator('[data-action="events-past"]').click()
        page.wait_for_timeout(200)
        check(page.locator('.event-card').count() > n1, 'фильтр афиши работает')

        print('== Форма обратной связи (сохранение в localStorage) ==')
        page.goto(BASE + '/contacts', wait_until='networkidle')
        page.fill('#fb-name', 'Демо Пользователь')
        page.fill('#fb-phone', '9125550102')
        page.fill('#fb-email', 'demo@example.com')
        page.fill('#fb-message', 'Проверка формы обратной связи в статической демо-версии.')
        page.locator('form[data-form="feedback"] input[name="consent"]').check()
        page.locator('form[data-form="feedback"] button[type="submit"]').click()
        page.wait_for_selector('.form-success', timeout=6000)
        code = page.locator('.form-success__code').inner_text()
        m = re.search(r'PR-\d{6}-\d{4}', code)
        check(bool(m), 'сообщение отправлено через демо-API: ' + code)
        demo_id = m.group(0) if m else ''

        print('== Админ-панель: /admin → /admin.html ==')
        page.goto(BASE + '/admin', wait_until='networkidle')
        page.wait_for_timeout(500)
        check(page.url.endswith('/admin.html'), '/admin перенаправляется на /admin.html: ' + page.url)
        check(page.locator('.login__card').count() == 1, 'форма входа показана')
        check('Демо-режим GitHub Pages' in page.locator('.login__card').inner_text(), 'подсказка демо-режима видна')
        page.fill('#login-password', 'любой-пароль')
        page.click('#login-submit')
        page.wait_for_selector('.ashell', timeout=8000)
        page.wait_for_timeout(500)
        check(page.locator('#admin-title').inner_text().upper() == 'ОБЗОР', 'вход выполнен (демо-режим принимает любой пароль)')
        check(page.locator('#demo-badge').is_visible(), 'бейдж демо-режима виден')
        check('1' in page.locator('.astat').first.inner_text(), 'новое обращение видно в показателе «Новые обращения»')

        print('== Обращения в демо-админке ==')
        page.goto(BASE + '/admin.html#/applications', wait_until='networkidle')
        page.wait_for_timeout(500)
        row = page.locator('.approw', has_text='Демо Пользователь').first
        check(row.count() == 1, 'сообщение с публичной формы видно в панели')
        row.click()
        page.wait_for_timeout(400)
        check('статической демо-версии' in page.locator('.adl').inner_text(), 'текст обращения отображается')
        page.locator('[data-action="app-set-status"][data-status="done"]').click()
        page.locator('.atoast', has_text='Статус обращения обновлён').first.wait_for(timeout=5000)
        page.wait_for_timeout(300)
        check(page.locator('.astatus-btn.is-active').inner_text().strip() == 'Завершена', 'статус обращения изменён')
        with page.expect_download() as dl_info:
            page.goto(BASE + '/admin.html#/applications', wait_until='networkidle')
            page.wait_for_timeout(400)
            page.locator('[data-action="export-csv"]').click()
        dl = dl_info.value
        csv_path = os.path.join(SHOTS, 'demo-export.csv')
        dl.save_as(csv_path)
        raw = open(csv_path, 'rb').read()
        check(raw[:3] == b'\xef\xbb\xbf' and 'Демо Пользователь'.encode('utf-8') in raw, 'CSV выгружается в демо-режиме')

        print('== Новости: создание с изображением и отображение на сайте ==')
        page.goto(BASE + '/admin.html#/news', wait_until='networkidle')
        page.wait_for_timeout(500)
        page.locator('button[data-action="quick-new"][data-type="news"]').first.click()
        page.wait_for_timeout(350)
        page.fill('#f-title', 'Статическая демо-новость')
        page.fill('#f-excerpt', 'Проверяем работу админ-панели в статической сборке.')
        page.fill('#f-body', '## Заголовок\n- Пункт\nТекст новости.')
        page.locator('form[data-editor-form] input[data-image-upload]').set_input_files(UPLOAD_SRC)
        expect(page.locator('[data-image-widget][data-name="image"] [data-image-status]')).to_have_text(re.compile('Загружено'), timeout=12000)
        img_url = page.locator('[data-image-widget][data-name="image"] input[type="text"]').input_value()
        check(img_url.startswith('data:image/webp;base64,'), 'изображение в демо-режиме сохраняется как data:-URL')
        page.locator('form[data-editor-form] button[type="submit"]').click()
        page.locator('.atoast', has_text='Запись создана').first.wait_for(timeout=6000)
        page.wait_for_timeout(500)
        check(page.locator('.aitem', has_text='Статическая демо-новость').count() == 1, 'новость появилась в списке')
        page.goto(BASE + '/news', wait_until='networkidle')
        page.wait_for_timeout(400)
        card = page.locator('.news-card', has_text='Статическая демо-новость').first
        check(card.count() == 1, 'новость видна на публичной странице после перезагрузки')
        card.click()
        page.wait_for_timeout(500)
        check(page.locator('.article-media img').count() == 1 and page.locator('.article-media img').get_attribute('src').startswith('data:image/webp'), 'обложка-новость отображается из data:-URL')
        check(page.locator('.prose h3').count() == 1, 'разметка текста новости работает')
        page.reload(wait_until='networkidle')
        page.wait_for_timeout(500)
        check(page.locator('.prose h3').count() == 1, 'глубокая ссылка на новость переживает перезагрузку')

        print('== Настройки и сброс демо-данных ==')
        page.goto(BASE + '/admin.html#/settings', wait_until='networkidle')
        page.wait_for_timeout(500)
        page.locator('form[data-inline="settings-hero"] button[type="submit"]').click()
        page.locator('.atoast', has_text='Главный экран сохранён').first.wait_for(timeout=6000)
        check(True, 'сохранение настроек в демо-режиме работает')
        with page.expect_download() as dl_info2:
            page.locator('[data-action="export-backup"]').click()
        bpath = os.path.join(SHOTS, 'demo-backup.json')
        dl_info2.value.save_as(bpath)
        backup = json.load(open(bpath, encoding='utf-8'))
        check(any(n.get('title') == 'Статическая демо-новость' for n in backup['content']['news']) and len(backup['applications']) == 1, 'резервная копия содержит изменённый контент и обращение')
        page.locator('#demo-reset').click()
        page.wait_for_timeout(1200)
        page.goto(BASE + '/news', wait_until='networkidle')
        page.wait_for_timeout(500)
        check(page.locator('.news-card', has_text='Статическая демо-новость').count() == 0, 'после сброса демо-данных новость исчезла')

        print('== Мобильная статическая версия ==')
        mctx = browser.new_context(viewport={'width': 390, 'height': 844}, locale='ru-RU')
        mp = mctx.new_page()
        m_errors = []
        mp.on('pageerror', lambda e: m_errors.append(str(e)))
        mp.goto(BASE + '/', wait_until='networkidle')
        mp.wait_for_timeout(400)
        check(mp.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 1, 'мобильная главная без горизонтальной прокрутки')
        mp.goto(BASE + '/admin.html', wait_until='networkidle')
        mp.wait_for_timeout(400)
        check('Демо-режим GitHub Pages' in mp.locator('.login__card').inner_text(), 'подсказка демо-режима видна на мобильном')
        check(len(m_errors) == 0, 'нет JS-ошибок на мобильном: ' + '; '.join(m_errors[:2]))
        mctx.close()

        print('== Консоль ==')
        real_errors = [e for e in errors if '404' not in e and 'status of 404' not in e]
        check(len(real_errors) == 0, 'нет ошибок JS в консоли: ' + '; '.join(real_errors[:3]))
        ctx.close()
        browser.close()

    print('\nИтог:', 'ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ' if not failures else f'ОШИБОК: {len(failures)}')
    for f in failures:
        print(' -', f)
    sys.exit(1 if failures else 0)

if __name__ == '__main__':
    main()
