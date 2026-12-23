"""Быстрый визуальный осмотр панели управления: вход, разделы, скриншоты, ошибки консоли."""
import os, sys, json, urllib.request
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000'
EDGE = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots')
os.makedirs(OUT, exist_ok=True)
PASS = os.environ.get('ADMIN_PASSWORD', 'progress-demo')

# создадим пару сообщений через публичный API
def post_message(name, phone, email, message):
    data = json.dumps({'name': name, 'phone': phone, 'email': email, 'message': message, 'consent': True, 'type': 'feedback'}).encode('utf-8')
    req = urllib.request.Request(BASE + '/api/applications', data=data, headers={'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return json.loads(r.read().decode('utf-8'))
    except Exception as e:
        print('post_message failed:', e)
        return None

def main():
    if '--seed' in sys.argv:
        print(post_message('Ольга Иванова', '+7 912 555-12-34', 'olga@example.com', 'Здравствуйте! Подскажите, пожалуйста, работает ли бассейн 3 января и можно ли купить абонемент в подарок?'))
        print(post_message('Сергей Петров', '8 (34141) 3-59-22', '', 'Хотим арендовать зал ФОК для турнира по волейболу 20 января. Какая стоимость и свободное время?'))

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=EDGE, headless=True)
        ctx = browser.new_context(viewport={'width': 1440, 'height': 900}, locale='ru-RU')
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
        page.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' else None)

        page.goto(BASE + '/admin', wait_until='networkidle')
        page.wait_for_timeout(300)
        page.screenshot(path=os.path.join(OUT, 'admin-login.jpg'), type='jpeg', quality=80)
        print('login title:', page.title(), '| hint present:', page.locator('.login__hint').count())

        page.fill('#login-password', 'wrong-pass')
        page.click('#login-submit')
        page.wait_for_timeout(500)
        print('wrong pass error:', page.locator('#login-error').inner_text())

        page.fill('#login-password', PASS)
        page.click('#login-submit')
        page.wait_for_selector('.ashell', timeout=8000)
        page.wait_for_timeout(500)
        page.screenshot(path=os.path.join(OUT, 'admin-dashboard.jpg'), type='jpeg', quality=78)
        print('dashboard title:', page.locator('#admin-title').inner_text(), '| cards:', page.locator('.astat').count())

        sections = ['applications', 'news', 'events', 'objects', 'services', 'schedule', 'school', 'documents', 'pages', 'settings']
        for sec in sections:
            page.goto(BASE + '/admin#/' + sec)
            page.wait_for_timeout(450)
            shot = os.path.join(OUT, f'admin-{sec}.jpg')
            page.screenshot(path=shot, type='jpeg', quality=72, full_page=(sec in ('settings', 'school', 'objects')))
            print(f'{sec:13s} | title={page.locator("#admin-title").inner_text()!r} | errors={len(errors)} | shot={round(os.path.getsize(shot)/1024)}KB')
            if errors:
                for e in errors[-3:]:
                    print('    ', e[:240])
                errors.clear()
        ctx.close()
        browser.close()

if __name__ == '__main__':
    main()
