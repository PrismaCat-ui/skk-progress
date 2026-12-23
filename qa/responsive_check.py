from playwright.sync_api import sync_playwright
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EDGE, headless=True)
    for w in [1920, 1600, 1500, 1440, 1400, 1399, 1366, 1280, 1121, 1024, 768, 390]:
        pg = b.new_page(viewport={"width": w, "height": 800})
        pg.goto("http://localhost:3000/", wait_until="networkidle")
        pg.wait_for_timeout(200)
        sw = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        hdr = pg.evaluate("(() => { const el = document.querySelector('.header__inner'); return el.scrollWidth - el.clientWidth; })()")
        cta = pg.locator(".header__cta").is_visible()
        print(f"w={w:4d} overflow={sw} headerOverflow={hdr} cta={cta}")
        pg.close()
    b.close()
