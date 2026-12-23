"""Быстрый визуальный осмотр страниц site: скриншоты + ошибки консоли.
Запуск: python qa/shot.py [base_url] [имена...]
"""
import os, sys, json
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:3000'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shots')
os.makedirs(OUT, exist_ok=True)
EDGE = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'

ROUTES = {
    'home': '/',
    'objects': '/objects',
    'object': '/objects/ledovyj-dvorets',
    'services': '/services',
    'afisha': '/afisha',
    'event': '/afisha/massovye-kataniya-v-novogodnie-prazdniki',
    'news': '/news',
    'newsitem': '/news/grafik-raboty-v-novogodnie-prazdniki',
    'schedule': '/schedule',
    'school': '/school',
    'about': '/about',
    'documents': '/documents',
    'contacts': '/contacts',
    'privacy': '/privacy',
    'terrorism': '/terrorism',
    'notfound': '/no-such-page',
}

def main():
    names = sys.argv[2:] or list(ROUTES.keys())
    report = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=EDGE, headless=True)
        for vp_name, vp in [('d', {'width': 1440, 'height': 900}), ('m', {'width': 390, 'height': 844})]:
            ctx = browser.new_context(viewport=vp, device_scale_factor=1, locale='ru-RU')
            page = ctx.new_page()
            errors = []
            page.on('console', lambda msg: errors.append(f'console.{msg.type}: {msg.text}') if msg.type in ('error', 'warning') else None)
            page.on('pageerror', lambda err: errors.append(f'pageerror: {err}'))
            for name in names:
                if vp_name == 'm' and name not in ('home', 'object', 'afisha', 'contacts', 'schedule', 'school', 'contacts', 'event', 'news', 'services'):
                    continue
                url = BASE + ROUTES[name]
                errors.clear()
                page.goto(url, wait_until='networkidle')
                page.wait_for_timeout(500)
                title = page.title()
                path = os.path.join(OUT, f'{name}-{vp_name}.jpg')
                page.screenshot(path=path, full_page=(vp_name == 'd' and name in ('home', 'object', 'contacts', 'school', 'about', 'schedule', 'services', 'afisha', 'news', 'event', 'newsitem', 'documents', 'objects')), type='jpeg', quality=68)
                size = os.path.getsize(path) if os.path.exists(path) else 0
                report.append({'name': name, 'vp': vp_name, 'title': title, 'errors': list(errors), 'shot_kb': round(size / 1024)})
                print(f"{vp_name} {name:10s} | {title[:60]:60s} | errors={len(errors)} | {round(size/1024)}KB")
                for e in errors[:4]:
                    print('    ', e[:300])
            ctx.close()
        browser.close()
    with open(os.path.join(OUT, '_report.json'), 'w', encoding='utf-8') as f:
        json.dump(report, f, ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
