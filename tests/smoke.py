"""Tez tekshiruv: har generatorni brauzerda vaqt bilan ishga tushiradi (osilib qolganini topadi). python tests/smoke.py p3"""
import sys, re, pathlib, time
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent
ids = [g for p in sys.argv[1:] for g in re.findall(r"^\s*G\('([\w]+)'", (HERE.parent / 'js/content' / f'{p}.js').read_text(encoding='utf8'), re.M)]
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True)
    def new():
        pg = b.new_page(); pg.on('pageerror', lambda e: print('PAGEERROR', e)); pg.goto((HERE / 'harness.html').as_uri()); pg.set_default_timeout(4000); return pg
    pg = new(); bad = 0
    for g in ids:
        for lv in (1, 2, 3):
            t = time.time()
            try:
                pg.evaluate('([g,l])=>{window.__d=0;setTimeout(()=>{for(let i=0;i<120;i++)KM.make(g,i*31+7,l);window.__d=1},0)}', [g, lv]); pg.wait_for_function('window.__d===1', timeout=4000)
            except Exception as e: print('OSILDI/XATO', g, lv, str(e)[:120].replace('\n', ' ')); bad += 1; pg = new()
    print(len(ids), 'generator,', bad, 'muammo'); b.close()
