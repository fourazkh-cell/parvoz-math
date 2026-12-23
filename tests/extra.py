"""Klaviatura, tinch rejim (prefers-reduced-motion) va tezlik sinovi. python tests/extra.py [--url https://...]"""
import pathlib, sys, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = sys.argv[sys.argv.index('--url') + 1] if '--url' in sys.argv else (ROOT / 'index.html').as_uri()
RDY = "window.KM&&document.documentElement.classList.contains('rdy')"; bad = []
def ok(c, m): print(('  ok    ' if c else '  XATO  ') + m); None if c else bad.append(m)
with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome', headless=True)
    # 1. faqat klaviatura: tanishuv -> birinchi dars -> bir nechta savol
    c = b.new_context(viewport={'width': 1366, 'height': 768}); p = c.new_page(); p.set_default_timeout(9000); p.on('pageerror', lambda e: bad.append('pageerror ' + str(e)[:200])); p.goto(URL); p.wait_for_function(RDY); K = p.keyboard
    p.wait_for_selector('form .txt'); K.type('Sinovchi'); K.press('Enter'); p.wait_for_selector('[data-d]'); K.press('Enter') if p.evaluate("document.activeElement.type==='submit'") else None
    def tab_to(sel, n=60):
        for _ in range(n):
            if p.evaluate("(s)=>!!document.activeElement&&document.activeElement.matches(s)", sel): return True
            K.press('Tab')
        return False
    if p.query_selector('[data-d]'): ok(tab_to('form .btn'), 'sur\'at sahifasida tugmaga Tab bilan yetiladi'); K.press('Enter')
    p.wait_for_selector('[data-go=home]'); ok(tab_to('[data-go=home]'), '"Noldan"ga Tab bilan yetiladi'); K.press('Enter'); p.wait_for_selector('.home .go')
    ok(p.evaluate("getComputedStyle(document.activeElement).outlineStyle!==''"), 'fokus bor'); ok(tab_to('.home .go'), '"Davom etish"ga Tab bilan yetiladi'); K.press('Enter'); p.wait_for_selector('.intro'); t0 = time.time(); q = 0; last = None
    while time.time() - t0 < 25 and q < 8:
        p.wait_for_timeout(140); s = p.evaluate("(()=>{const c=window.KM.card;const e=document.querySelector('.qa');if(!c||!e||!e.isConnected||!c.q)return null;return {t:c.q.a.t,sol:KM.solve(c.q),seed:c.q.id+c.q.seed}})()")
        if s and s['seed'] != last and s['t'] == 'order':
            last = s['seed']; q += 1; it = p.evaluate("KM.card.q.a.items.map(x=>{const d=document.createElement('div');d.innerHTML=KM.fmt(x);return d.textContent})")
            for k in s['sol']:
                for _ in range(80):
                    if p.evaluate("(x)=>document.activeElement.matches('.qa .pool button')&&document.activeElement.textContent===x", it[k]): break
                    K.press('Tab')
                K.press(' ')
            p.evaluate("document.activeElement.blur()"); K.press('Enter')
        elif s and s['seed'] != last and s['t'] in ('num', 'expr', 'choice', 'multi'):
            last = s['seed']; q += 1
            if s['t'] == 'choice': K.press(str(s['sol'] + 1))
            else:
                if not tab_to('.qa input', 40): ok(False, 'maydonga yetilmadi'); break
                v = s['sol'] if isinstance(s['sol'], list) else [s['sol']]
                for i, x in enumerate(v):
                    if i: K.press('Tab')
                    K.type(str(x))
            K.press('Enter')
        else: K.press('Enter')
    if '--shot' in sys.argv: p.screenshot(path=sys.argv[sys.argv.index('--shot') + 1]); print(p.evaluate("({t:window.KM.card&&KM.card.q&&KM.card.q.a.t,id:KM.card&&KM.card.q&&KM.card.q.id,act:document.activeElement.outerHTML.slice(0,160)})"))
    ok(q >= 3, f'faqat klaviatura bilan {q} ta savol yechildi'); K.press('Escape'); p.wait_for_timeout(300); ok(p.evaluate("location.hash") in ('#/home', '#/p/1', '#/map', ''), 'Esc darsdan chiqaradi: ' + p.evaluate('location.hash')); ok(p.evaluate("!!KM.S.fuel"), 'yoqilg\'i yig\'ildi'); c.close()
    # 1b. har javob turi faqat klaviatura bilan yechiladi
    c = b.new_context(viewport={'width': 1366, 'height': 768}); p = c.new_page(); p.set_default_timeout(6000); p.goto(URL); p.wait_for_function(RDY); K = p.keyboard
    p.evaluate("KM.S.name='Sinovchi';KM.S.set.sound=false;KM.lessons.forEach(l=>{KM.P.les(l.id).done=1});KM.saveNow()")
    todo = p.evaluate("(()=>{const o={};for(const l of KM.lessons)for(const g of KM.P.gens(l)){const t=KM.make(g,1,1).a.t;if(!o[t])o[t]=[l.id,g]}return o})()")
    for t, (l, g) in todo.items():
        p.evaluate("(h)=>{KM.card=null;location.hash='#/home';location.hash=h}", f'#/prac/{l}/{g}'); p.wait_for_function("(g)=>KM.card&&KM.card.q&&KM.card.q.id===g", arg=g); p.wait_for_timeout(120)
        q = p.evaluate("(()=>{const q=KM.card.q,a=q.a;return {t:a.t,sol:KM.solve(q),step:a.step||1,min:a.min,max:a.max,items:(a.items||[]).map(x=>{const d=document.createElement('div');d.innerHTML=KM.fmt(x);return d.textContent})}})()"); v = q['sol']; r = True
        def arrows(dx, dy):
            for _ in range(abs(int(dx))): K.press('ArrowRight' if dx > 0 else 'ArrowLeft')
            for _ in range(abs(int(dy))): K.press('ArrowUp' if dy > 0 else 'ArrowDown')
        if q['t'] in ('num', 'expr', 'multi'):
            r = tab_to('.qa input')
            for i, x in enumerate(v if isinstance(v, list) else [v]):
                if i: K.press('Tab')
                K.type(str(x))
        elif q['t'] == 'choice': K.press(str(v + 1))
        elif q['t'] == 'ineq': r = tab_to(f'.qa .syms button[aria-label="{v[0]}"]'); K.press(' '); r = r and tab_to('.qa input'); K.type(str(v[1]))
        elif q['t'] == 'order':
            for k in v:
                for _ in range(80):
                    if p.evaluate("(x)=>document.activeElement.matches('.qa .pool button')&&document.activeElement.textContent===x", q['items'][k]): break
                    K.press('Tab')
                K.press(' ')
        elif q['t'] in ('shade', 'bits'):
            n = v if q['t'] == 'shade' else None
            sel = '.qa button'
            tot = p.evaluate("document.querySelectorAll('.qa button').length")
            want = list(range(v)) if q['t'] == 'shade' else [i for i in range(tot) if v >> (tot - 1 - i) & 1]
            for i in want:
                for _ in range(80):
                    if p.evaluate("(i)=>document.activeElement===document.querySelectorAll('.qa button')[i]", i): break
                    K.press('Tab')
                K.press(' ')
        elif q['t'] == 'nl': r = tab_to('.qa svg'); z = max(q['min'], min(0, q['max'])); K.press(' '); arrows(round((v - z) / q['step']), 0)
        elif q['t'] == 'pt': r = tab_to('.qa svg'); K.press(' '); arrows(v[0], v[1])
        elif q['t'] == 'line':
            r = tab_to('.qa svg'); (x0, y0), (x1, y1) = v; K.press(' '); arrows(0, y1); arrows(x1 - 2, 0); K.press(' '); arrows(0, y0); arrows(x0, 0)
        if q['t'] in ('order', 'shade', 'bits'): p.evaluate("document.activeElement.blur()")
        K.press('Enter'); p.wait_for_timeout(250); g_ = p.evaluate("!!document.querySelector('.qn .fb.ok, .q .ok, .fb.good') || /to.g.ri|Zo.r|Aniq|Barakalla|Ajoyib/i.test((document.querySelector('.q')||document.body).innerText)")
        ok(r and g_, f"klaviatura: {q['t']} ({g})")
    c.close()
    # 2. tinch rejim: kosmos qimirlamaydi, CSS animatsiya yo'q
    for rm in ('reduce', 'no-preference'):
        c = b.new_context(viewport={'width': 1100, 'height': 700}, reduced_motion=rm); p = c.new_page(); p.goto(URL); p.wait_for_function(RDY); p.evaluate("KM.S.name='Sinovchi';KM.saveNow();location.hash='#/home'"); p.wait_for_selector('.home .go'); p.wait_for_timeout(900)
        a = p.screenshot(); p.wait_for_timeout(700); same = a == p.screenshot(); ok(same == (rm == 'reduce'), f'{rm}: bosh sahifa ' + ('tinch turibdi' if same else 'harakatda'))
        if rm == 'reduce': n = p.evaluate("document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getTiming().duration>50).length"); ok(n == 0, f'reduce: ishlab turgan animatsiya {n}')
        c.close()
    # 3. tezlik: protsessor 4 barobar sekinlashtirilgan
    c = b.new_context(viewport={'width': 1366, 'height': 768}); p = c.new_page()
    p.add_init_script("(()=>{const o=requestAnimationFrame;window.__f=[];window.requestAnimationFrame=(f)=>o((t)=>{const a=performance.now();f(t);window.__f.push([a,performance.now()-a])})})()")
    t0 = time.time(); p.goto(URL); p.wait_for_function(RDY); print(f'  ochilish {time.time() - t0:.2f}s'); c.new_cdp_session(p).send('Emulation.setCPUThrottlingRate', {'rate': 4})
    p.evaluate("KM.S.name='Sinovchi';KM.saveNow();location.hash='#/home'"); p.wait_for_selector('.home .go'); p.wait_for_timeout(1500); p.evaluate('__f.length=0'); p.wait_for_timeout(3000)
    r = p.evaluate("(()=>{const d=__f.map(x=>x[1]).sort((a,b)=>a-b);return {n:d.length,med:d[d.length>>1]||0,p95:d[Math.floor(d.length*.95)]||0}})()"); print(f"  bosh sahifa, 4x sekin protsessor: 3 soniyada {r['n']} kadr, kadr hisobi o'rtacha {r['med']:.1f} ms, 95% {r['p95']:.1f} ms"); ok(r['med'] < 16, 'kadr 16 ms dan tez hisoblanadi')
    p.evaluate("location.hash='#/l/a1'"); p.wait_for_selector('.intro'); p.wait_for_timeout(600); p.evaluate('__f.length=0'); p.wait_for_timeout(1500); n = p.evaluate('__f.length'); ok(n < 10, f'dars sahifasida fon animatsiyasi yo\'q ({n} kadr)'); c.close(); b.close()
print('HAMMASI TOZA' if not bad else f'{len(bad)} MUAMMO: {bad}'); sys.exit(bool(bad))
