"""PARVOZ: haqiqiy Chrome'da sinov (file:// yoki veb-manzil).
  python tests/e2e.py start lesson boss ...   [--url https://...] [--shots papka]
Har bir ssenariy alohida toza brauzer xotirasida ishlaydi."""
import json, pathlib, random, sys, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
args = sys.argv[1:]; URL = (ROOT / 'index.html').as_uri(); SHOTS = None
if '--url' in args: i = args.index('--url'); URL = args[i + 1]; del args[i:i + 2]
if '--shots' in args: i = args.index('--shots'); SHOTS = pathlib.Path(args[i + 1]); del args[i:i + 2]
errs = []
SEED = '''(n)=>{const S=KM.S;S.name='Sinovchi';S.start=Date.now()-20*864e5;S.back.at=Date.now();S.set.sound=false;KM.lessons.slice(0,n).forEach((l,i)=>{const x=KM.P.les(l.id);x.done=Date.now()-864e5;x.best=9;KM.P.enroll(l,0)});KM.planets.forEach(p=>{if(p.lessons.every(l=>KM.P.has(l.id))&&KM.P.count()>p.lessons.length)S.boss[p.n]={at:1,sh:2}});KM.saveNow()}'''

class T:
    def __init__(s, b, name, phone=False, w=1366, h=768):
        s.n = name; s.c = b.new_context(viewport={'width': 390 if phone else w, 'height': 844 if phone else h}, has_touch=phone, is_mobile=phone, accept_downloads=True); s.p = s.c.new_page(); s.p.set_default_timeout(7000)
        s.p.on('console', lambda m: errs.append(f'{name} console: {m.text[:300]}') if m.type == 'error' else None); s.p.on('pageerror', lambda e: errs.append(f'{name} pageerror: {str(e)[:400]}')); s.open()
    def open(s): s.p.goto(URL); s.ready()
    def ready(s): s.p.wait_for_function("window.KM&&document.documentElement.classList.contains('rdy')")
    def js(s, x, a=None): return s.p.evaluate(x, a)
    def go(s, h): s.js("(h)=>{location.hash='#/'+h}", h); s.p.wait_for_timeout(120)
    def ok(s, c, msg):
        if not c: errs.append(f'{s.n}: {msg}'); print('  XATO', s.n, msg)
    def shot(s, n):
        if SHOTS: s.p.wait_for_timeout(350); s.p.screenshot(path=str(SHOTS / f'{s.n}_{n}.png'))
    def fits(s, where):
        o = s.js("document.documentElement.scrollWidth-innerWidth"); s.ok(o <= 0, f'{where}: gorizontal chiqib ketgan {o}px')
        w = s.js("""(()=>{const sc=(e)=>{for(;e&&e.id!=='app';e=e.parentElement){const o=getComputedStyle(e).overflowX;if(o!=='visible')return true}return false};return [...document.querySelectorAll('#app *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+2||r.left<-2)&&!e.closest('svg')&&getComputedStyle(e).position!=='absolute'&&!sc(e.parentElement)}).slice(0,3).map(e=>e.tagName+'.'+String(e.className).slice(0,40))})()"""); s.ok(not w, f'{where}: ekrandan chiqqan element {w}')
    def q(s): return s.js("(()=>{const q=KM.card.q;return {id:q.id,seed:q.seed,lv:q.lv,t:q.a.t,sol:KM.solve(q),n:q.a.opts?q.a.opts.length:0,bn:q.a.n||0,d:q.a.d||0}})()")
    def wrongv(s):  # shu savolga aniq noto'g'ri, lekin tushunarli javob
        return s.js('''()=>{const q=KM.card.q;if(!['num','expr','multi','choice','ineq'].includes(q.a.t))return null;const c=q.a.t==='choice'?q.a.opts.map((_,i)=>i):q.a.t==='multi'?null:['977','-353','1234','x+977','977x^3'];if(!c)return q.a.parts.map(()=> '977');for(const v of c){const r=KM.check(q,q.a.t==='ineq'?['<',v]:v);if(!r.ok&&!r.soft)return v}return null}''')
    def put(s, v, t=None):
        p = s.p; t = t or s.js('KM.card.q.a.t'); A = '.qa '
        if t in ('num', 'expr'): p.fill(A + 'input >> nth=0', str(v))
        elif t == 'multi':
            for k, x in enumerate(v): p.fill(A + f'.flds input >> nth={k}', str(x))
        elif t == 'choice': p.click(A + f'.opts button >> nth={v}')
        elif t == 'ineq': p.click(A + f'.syms button[aria-label="{v[0]}"]'); p.fill(A + '.fld input >> nth=0', str(v[1]))
        elif t == 'order':
            it = s.js('KM.card.q.a.items.map((x)=>KM.fmt(x))')
            for k in v:
                j = s.js('(h)=>[...document.querySelectorAll(".qa .pool button")].findIndex(b=>{const d=document.createElement("b");d.innerHTML=h;return b.innerHTML===d.innerHTML})', it[k]); p.click(A + f'.pool button >> nth={j}')
        elif t == 'bits':
            n = s.js('KM.card.q.a.n')
            for i in range(n):
                on = p.get_attribute(A + f'.bits button >> nth={n-1-i}', 'aria-pressed') == 'true'
                if on != bool((v >> i) & 1): p.click(A + f'.bits button >> nth={n-1-i}')
        elif t == 'shade':
            for i in range(v): p.click(A + f'.cells button >> nth={i}')
        elif t in ('pt', 'line', 'nl'):
            f = lambda x, y: s.js('''([x,y])=>{const a=KM.card.q.a,e=document.querySelector('.qa svg');e.scrollIntoView({block:'center'});const b=e.getBoundingClientRect();let X,Y,W;if(a.t==='nl'){W=580;X=28+((x-a.min)/(a.max-a.min))*(W-56);Y=62}else{const P=KM.plane([-8,8,-8,8],{w:460,sq:1});W=P.W;X=P.X(x);Y=P.Y(y)}const k=b.width/W;return [b.left+X*k,b.top+Y*k]}''', [x, y])
            if t == 'pt': p.mouse.click(*f(*v))
            elif t == 'nl': p.mouse.click(*f(v, 0))
            else:  # chiziqning ikki nuqtasini surish
                m, b = s.js('[KM.card.q.a.m,KM.card.q.a.b]'); pts = [(x, m * x + b) for x in range(-8, 9) if abs(m * x + b) <= 8 and float(m * x + b).is_integer()]; far = max(((a, c) for a in pts for c in pts if a[0] < c[0]), key=lambda z: z[1][0] - z[0][0])
                for i, tgt in enumerate(far):
                    cur = s.js('KM.card.inp.get()')[i]
                    if tuple(cur) == tuple(tgt): continue
                    p.mouse.move(*f(*cur)); p.mouse.down(); p.mouse.move(*f(*tgt), steps=4); p.mouse.up()
        else: raise Exception('tur ' + t)
    def state(s): return s.js("(()=>{const e=document.querySelector('.qf');return e?e.className:''})()")
    def answer(s, right=True, cont=True):
        q = s.q(); v = q['sol'] if right else s.wrongv()
        if not right and v is None: v = None
        if not right and q['t'] not in ('num', 'expr', 'multi', 'choice', 'ineq'):  # chizma turlari: bilib noto'g'ri qiymat
            if q['t'] == 'order': v = q['sol'][::-1]
            elif q['t'] == 'bits': v = q['sol'] ^ 1
            elif q['t'] == 'shade': v = q['sol'] - 1 if q['sol'] > 1 else q['sol'] + 1
            elif q['t'] == 'pt': v = [q['sol'][1], q['sol'][0] - 1 if q['sol'][0] > -7 else 3]
            elif q['t'] == 'nl': v = s.js('(v)=>{const a=KM.card.q.a;return Math.abs(v-a.min)<1e-9?a.max:a.min}', q['sol'])
            elif q['t'] == 'line': v = None
        if v is not None: s.put(v, q['t'])
        rush = s.js("!!document.querySelector('.q-rush')")
        if not (rush and q['t'] == 'choice'): s.p.click('.qn .btn.pri')
        if cont and not rush:
            for _ in range(3):
                if s.js("!!document.querySelector('.qn .go')"): break
                if right: break
                nv = s.wrongv() if q['t'] == 'choice' else v
                if q['t'] == 'choice': nv = s.js("()=>{const b=[...document.querySelectorAll('.qa .opts button')];return b.findIndex((x,i)=>!x.disabled&&i!==KM.card.q.a.i)}")
                if nv is not None and nv != -1 and q['t'] in ('num', 'expr', 'multi', 'choice', 'ineq'): s.put(nv, q['t'])
                s.p.click('.qn .btn.pri')
            st = s.state(); s.ok(('ok' in st.split()) == right, f"{q['id']}/{q['seed']}/{q['lv']} kutilgan {right}, holat '{st}'"); s.p.click('.qn .go')
        return q

def start(b):
    t = T(b, 'start'); p = t.p; p.wait_for_selector('form .txt'); t.shot('1'); p.fill('.txt', 'Ali <b>'); p.click('.lang'); p.wait_for_timeout(100); t.ok(p.input_value('.txt') == 'Ali <b>', 'til almashganda ism yo\'qoldi'); t.ok('Welcome' in p.inner_text('h2'), 'inglizcha emas'); p.click('.lang'); p.keyboard.press('Tab'); p.click('form .btn'); p.wait_for_selector('[data-d]'); p.click('[data-d="4"]'); p.click('[data-m="10"]'); p.click('form .btn'); p.click('[data-go=place]'); p.wait_for_selector('.les .go'); t.ok(t.js("KM.S.name") == 'Ali <b>', 'ism'); t.shot('2'); p.click('.go')
    p.wait_for_selector('.q'); q = t.q(); p.reload(); t.ready(); p.wait_for_selector('.q'); q2 = t.q(); t.ok(q['seed'] == q2['seed'], 'yangilaganda savol almashdi'); p.click('.lang'); t.ok(t.q()['seed'] == q['seed'], 'til almashganda savol almashdi'); p.click('.lang'); t.shot('3')
    for _ in range(5): t.answer(True)
    t.answer(False); t.answer(False)  # ikki marta xato: bitta mavzu yopildi
    t.ok(t.js('KM.S.run.place.fail') == 1, 'fail soni')
    for _ in range(2): p.click('.qn .btn:not(.pri)'); p.wait_for_timeout(60)
    p.wait_for_selector('.bigno'); t.ok(p.inner_text('.bigno').strip() == '5', 'natija 5 emas'); t.shot('4'); p.click('.go'); p.wait_for_selector('.home h1'); t.ok('Ali <b>' in p.inner_text('h1'), 'ism xavfsiz chiqmadi'); t.ok(t.js('KM.P.count()') == 5 and t.js("KM.P.next().id") == 'a6', 'keyingi bekat a6 emas'); t.shot('5')

def lesson(b, phone=False, lid=None):
    t = T(b, 'phone' if phone else 'lesson', phone); p = t.p; n = 7 if phone else 0; t.js(SEED, n); lid = lid or t.js('KM.P.next().id'); t.go('home'); p.wait_for_selector('.home .go'); p.click('.home .go'); p.wait_for_selector('.les', timeout=9000)
    if phone and t.js("location.hash").startswith('#/rev'):
        while t.js("!!document.querySelector('.q')"): t.answer(True); p.wait_for_timeout(60)
        p.click('.go')
    p.wait_for_selector('.intro'); t.fits('kirish'); t.shot('intro'); p.click('.go'); k = 0
    while t.js(f"KM.S.run['{lid}']&&document.querySelector('.idea-t')!==null"):
        t.fits('goya'); t.shot(f'idea{k}')
        if k == 0:
            q = t.q(); v = t.wrongv()
            if v is not None:
                t.put(v, q['t']); p.click('.qn .btn.pri'); t.ok('hint' in t.state(), 'birinchi xatoda maslahat chiqmadi'); t.shot('wrong1'); t.ok(t.js('KM.S.fuel') == 0 or phone, 'xatoda ball o\'zgardi'); p.click('.lang'); p.wait_for_timeout(80); t.ok(t.q()['seed'] == q['seed'] and 'hint' in t.state(), 'til almashganda holat yo\'qoldi'); t.shot('en'); p.click('.lang'); p.reload(); t.ready(); p.wait_for_selector('.q'); t.ok(t.q()['seed'] == q['seed'] and 'hint' in t.state(), 'yangilaganda holat yo\'qoldi')
                if q['n'] > 2: v = t.js("()=>[...document.querySelectorAll('.qa .opts button')].findIndex((x,i)=>!x.disabled&&i!==KM.card.q.a.i)")
                if t.state() and not t.js("!!document.querySelector('.qn .go')"): t.put(v, q['t']); p.click('.qn .btn.pri')
                t.ok('sol' in t.state().split(), 'ikkinchi xatoda yechim chiqmadi'); t.shot('wrong2'); p.click('.qn .go')
            else: t.answer(True)
        else: t.answer(True)
        k += 1; p.wait_for_timeout(50)
    k = 0
    while t.js("!!document.querySelector('.exs')"):
        for _ in range(12):
            if t.js("!!document.querySelector('.exs .q')"): break
            if t.js(f"!document.querySelector('.exs')"): break
            p.click('.exs .go'); p.wait_for_timeout(40)
            if t.js("!!document.querySelector('.solA')") and not t.js("!!document.querySelector('.exs .q')"): t.shot(f'ex{k}')
        if t.js("!!document.querySelector('.exs .q')"): t.shot(f'ex{k}q'); t.answer(True)
        k += 1; p.wait_for_timeout(50)
        if k > 6: t.ok(False, 'namunadan chiqmadi'); break
    def prac():
        i = 0
        while t.js("!!document.querySelector('.q')") and i < 25: t.answer(i != 1); i += 1; p.wait_for_timeout(40)
    t.shot('prac'); prac(); p.wait_for_selector('.mid'); t.shot('pracdone'); p.click('.go')
    p.wait_for_timeout(80)
    if t.js(f"!!document.querySelector('.sk')"):
        t.shot('rush0'); p.click('.go'); p.wait_for_selector('.q-rush')
        for i in range(4): t.answer(i != 2, cont=False); p.wait_for_timeout(2300 if i == 2 else 600)
        t.ok(t.js(f"KM.S.run['{lid}'].s.sc") == 3, 'tezkor raund hisobi'); t.shot('rush'); t.js(f"KM.S.run['{lid}'].s.on=Date.now()+300"); p.wait_for_selector('.bigno'); t.ok(p.inner_text('.bigno').strip() == '3', 'raund natijasi'); p.click('.go')
    p.wait_for_selector('.mid'); p.click('.go'); qs = t.js(f"KM.S.run['{lid}'].s.qs"); t.ok(len(set(t.js("(q)=>q.map(x=>KM.qkey(KM.make(...x)))", qs))) == 10, 'sinovda takror savol'); t.shot('check')
    for i in range(3): t.answer(False); p.wait_for_timeout(40)
    p.wait_for_selector('.nt2, .mid'); t.ok(not t.js(f"!!(KM.S.les['{lid}']||{{}}).done"), 'uch xato bilan o\'tib ketdi'); t.shot('almost'); p.click('.go'); prac(); p.wait_for_selector('.mid'); p.click('.go'); p.wait_for_selector('.chk10')
    qs2 = t.js(f"KM.S.run['{lid}'].s.qs"); t.ok(bool(qs2) and not set(t.js("(q)=>q.map(x=>KM.qkey(KM.make(...x)))", qs)) & set(t.js("(q)=>q.map(x=>KM.qkey(KM.make(...x)))", qs2)), 'ikkinchi sinovda eski savol bor')
    for i in range(10): t.answer(i not in (3, 6)); p.wait_for_timeout(40)
    p.wait_for_selector('.rwd'); t.fits('yakun'); t.shot('fin'); t.ok(t.js(f"KM.S.les['{lid}'].best") == 8 and t.js(f"KM.P.next().id") != lid, 'keyingi bekat ochilmadi'); p.reload(); t.ready(); t.ok(t.js(f"KM.S.les['{lid}'].best") == 8, 'yangilagach natija yo\'q')
    t.ok(t.js("KM.S.mis.length") > 0, 'xatolar daftari bo\'sh'); t.go('mis'); t.shot('mis'); t.fits('mis')
    if t.js("!!document.querySelector('.rowl a.btn')"): p.click('.rowl a.btn'); p.wait_for_selector('.q'); t.answer(True); p.wait_for_timeout(50); t.answer(True); p.wait_for_selector('.mid .go'); p.click('.go'); t.ok(t.js("KM.S.mis.filter(m=>m.f===2).length") >= 1, 'xato tuzatilmadi')

def phone(b): lesson(b, True)

def boss(b):
    t = T(b, 'boss'); p = t.p; t.js(SEED, 17); t.js("KM.S.boss={};KM.saveNow()"); t.go('home'); p.wait_for_selector('.home'); t.ok(t.js("KM.P.next().t") == 'boss', 'boss navbati emas'); t.ok(not t.js("KM.P.planetOpen(2)"), '2-sayyora bosssiz ochiq'); t.go('boss/1'); p.wait_for_selector('.arena'); t.shot('0'); p.click('.go')
    for i in range(3): t.answer(False); p.wait_for_timeout(60)
    p.wait_for_selector('.rowl'); t.shot('lost'); t.ok(t.js("KM.S.fuel") >= 0, 'fuel'); p.click('button.go'); i = 0
    while t.js("!!document.querySelector('.q')") and i < 14: t.answer(True, cont=False); t.shot(f'hit{i}') if i in (0, 2) else None; p.wait_for_timeout(420); p.click('.qn .go'); i += 1; p.wait_for_timeout(60)
    t.ok(i == 8, f'boss {i} savolda yengildi (3 tadan keyin x2: 8 kutilgan)'); p.wait_for_selector('.rwd'); p.wait_for_timeout(300); t.shot('won'); t.fits('boss'); p.reload(); t.ready(); t.ok(t.js("!!KM.S.boss[1]&&KM.P.planetOpen(2)&&KM.P.next().id==='b1'"), '2-sayyora ochilmadi'); t.ok('k16' in t.js("KM.P.cards()"), 'oltin karta yo\'q')

def backup(b):
    t = T(b, 'backup'); p = t.p; t.js(SEED, 12); t.js("KM.S.fuel=777;KM.saveNow()"); t.go('set'); t.shot('1')
    with p.expect_download() as d: p.click('.dl')
    f = pathlib.Path(d.value.path()); txt = f.read_text(encoding='utf8'); before = t.js("JSON.stringify(KM.S.les)"); t.ok(d.value.suggested_filename.endswith('.json'), 'fayl nomi ' + d.value.suggested_filename); json.loads(txt)
    p.click('.rs'); p.wait_for_selector('.modal'); t.shot('2'); p.click('.modal .acts .btn:not(.pri)'); p.wait_for_selector('form .txt'); t.ok(t.js("KM.P.count()") == 0, 'o\'chmadi'); p.fill('.txt', 'B'); p.click('form .btn'); p.click('form .btn'); p.click('[data-go=home]'); p.wait_for_selector('.sign'); t.go('set')
    p.set_input_files('input[type=file]', files=[{'name': 'x.json', 'mimeType': 'application/json', 'buffer': b'{"a":1}'}]); p.wait_for_selector('.modal'); t.ok('mos kelmadi' in p.inner_text('.modal h2'), 'buzuq fayl qabul qilindi'); p.click('.modal .btn'); p.set_input_files('input[type=file]', files=[{'name': 'z.json', 'mimeType': 'application/json', 'buffer': txt.encode()}]); p.wait_for_selector('.modal .pri'); t.shot('3'); p.click('.modal .pri'); p.wait_for_timeout(200); t.ok(t.js("KM.S.name") == 'Sinovchi' and t.js("KM.S.fuel") == 777 and t.js("JSON.stringify(KM.S.les)") == before, 'tiklash mos emas'); p.reload(); t.ready(); t.ok(t.js("KM.P.count()") == 12, 'tiklangandan keyin yangilash')
    # eski versiyadagi (maydonlari kam) saqlov ham ochilsin; buzuq saqlov esa kunlik nusxadan tiklansin
    t.js("()=>{KM.canSave=KM.canSave;const o=JSON.parse(localStorage.getItem('parvoz.save'));const k={v:o.v,name:o.name,les:o.les,start:o.start};window.__k=JSON.stringify(k)}"); k = t.js('window.__k'); c2 = b.new_context(); q = c2.new_page(); q.on('pageerror', lambda e: errs.append('backup eski: ' + str(e)[:200])); q.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('parvoz.save'," + json.dumps(k) + ")}"); q.goto(URL); q.wait_for_function("window.KM&&document.documentElement.classList.contains('rdy')"); t.ok(q.evaluate("KM.P.count()") == 12 and q.evaluate("KM.S.set.mins") == 25, 'eski saqlov ochilmadi')
    c3 = b.new_context(); q = c3.new_page(); q.add_init_script("localStorage.setItem('parvoz.save','{buzuq');localStorage.setItem('parvoz.save.bak'," + json.dumps(k) + ")"); q.goto(URL); q.wait_for_function("window.KM&&document.documentElement.classList.contains('rdy')"); t.ok(q.evaluate("KM.P.count()") == 12, 'zaxiradan tiklanmadi')

def exam(b):
    t = T(b, 'exam'); p = t.p; t.js(SEED, 40); t.go('exam'); t.shot('0'); p.click('[data-n="12"]'); p.wait_for_selector('.exq'); t.shot('1'); good = 0; plan = [True] * 7 + [False] * 3 + [None] * 2
    for i, r in enumerate(plan):
        q = t.q()
        if r is None: p.click('.qn .btn.pri') if i < 11 else None
        else:
            v = q['sol'] if r else t.wrongv()
            if v is None and not r: r = None
            if v is not None: t.put(v, q['t'])
            good += 1 if r else 0; p.click('.qn .btn.pri')
        p.wait_for_timeout(60)
        if i == 4: p.reload(); t.ready(); p.wait_for_selector('.exq'); t.ok(t.js("KM.S.run.exam.a.filter(x=>x!=null).length") == 5, 'imtihon javoblari yo\'qoldi')
    p.click('.fn') if not t.js("!!document.querySelector('.modal')") else None; p.wait_for_selector('.modal'); p.click('.modal .pri'); p.wait_for_selector('.phead h1'); p.wait_for_timeout(150); t.ok(p.inner_text('.phead h1').strip() == f'{round(good/12*100)}%', f"natija {p.inner_text('.phead h1')} kutilgan {good}/12"); t.shot('2'); p.click('details summary'); t.fits('natija')
    t.go('exam'); p.click('[data-n="30"]'); p.wait_for_selector('.exq'); t.js("KM.S.run.exam.end=Date.now()+200"); p.wait_for_function("location.hash.startsWith('#/exam/res')"); t.ok(t.js("KM.S.exam.length") == 2, 'vaqt tugaganda yakunlanmadi')

def tools(b):
    t = T(b, 'tools'); p = t.p; t.js(SEED, 30); t.js("Object.values(KM.S.srs).forEach(s=>{s.d=0})"); t.go('home'); t.ok(t.js("!!document.querySelector('.due')"), 'takrorlash eslatmasi yo\'q'); t.go('rev'); t.shot('rev'); p.click('.mid .btn'); p.wait_for_selector('.q'); n = t.js('KM.S.run.rev.g.length')
    for i in range(n): t.answer(i != 1); p.wait_for_timeout(50)
    p.wait_for_selector('.bigno'); t.ok(p.inner_text('.bigno').startswith(str(n - 1)), 'takrorlash hisobi'); p.click('.go')
    t.go('words'); p.click('.st'); p.wait_for_selector('.fcard'); t.shot('word1'); p.click('.fcard'); p.wait_for_timeout(500); t.shot('word2'); p.keyboard.press('2'); p.wait_for_timeout(80); p.keyboard.press('1'); p.wait_for_timeout(100); p.keyboard.press('1'); p.wait_for_timeout(80)
    for _ in range(40):
        if t.js("!!document.querySelector('.bigno')"): break
        p.keyboard.press('2'); p.wait_for_timeout(30)
    t.ok(t.js("!!document.querySelector('.bigno')"), 'kartochkalar tugamadi'); t.js("delete KM.S.run.words")
    t.go('form'); p.wait_for_function("document.querySelectorAll('.formg .fx').length===KM.formulas.length"); t.ok(t.js("[...document.querySelectorAll('.formg > div')].every(d=>{const a=d.getBoundingClientRect(),f=d.querySelector('.fx').getBoundingClientRect(),h=d.querySelector('h3').getBoundingClientRect(),x=d.querySelector('p').getBoundingClientRect();return f.height>20&&f.top>=h.bottom-1&&f.bottom<=x.top+1&&f.left>=a.left&&f.right<=a.right+1&&d.querySelector('.fx').scrollWidth<=d.querySelector('.fx').clientWidth+1})"), "formula o'z kartasidan chiqib ketgan")
    t.go('graph'); p.wait_for_selector('.grc canvas'); p.fill('.fi input >> nth=0', 'a*sin(x)+b'); p.wait_for_timeout(120); t.ok(t.js("document.querySelectorAll('.sl0 input').length") == 2, 'a va b surgichlari chiqmadi'); p.mouse.move(800, 300); p.mouse.wheel(0, -300); p.wait_for_timeout(120); t.shot('graph'); p.fill('.fi input >> nth=0', 'x +* 2'); t.ok(t.js("!!document.querySelector('.fi.bad')"), 'xato ifoda belgilanmadi')
    t.go('game'); p.wait_for_selector('.gov .btn'); p.click('.gov .btn'); p.wait_for_timeout(1500); t.shot('game')
    t.js("document.querySelector('.gin input').value='999999'"); p.keyboard.press('Enter'); t.ok(t.js("document.querySelector('.gov').hidden"), 'o\'yin boshlanmadi'); t.go('form'); p.fill('input[type=search]', "pifagor"); t.ok(t.js("[...document.querySelectorAll('[data-q]')].filter(d=>!d.hidden).length") >= 1, 'qidiruv'); t.go('cards'); p.click('button.mc'); p.wait_for_selector('.modal'); t.shot('card'); p.keyboard.press('Escape'); p.wait_for_timeout(100); t.ok(not t.js("!!document.querySelector('.modal')"), 'Esc oynani yopmadi')
    t.go('p/1'); p.click('[data-l=a1]'); p.wait_for_selector('.modal'); p.click('.modal .pri'); p.wait_for_selector('.q'); p.click('.rbtn'); p.wait_for_selector('.rep'); r = p.input_value('.rep'); t.ok('UZ:' in r and 'site answer' in r, 'xato hisoboti'); t.shot('report')

def ui(b, part, parts, phone=False):
    """Hamma generator: savol ekranda haqiqiy bosish/yozish bilan yechiladi"""
    t = T(b, f'ui{part}' + ('p' if phone else ''), phone, 1200, 900); p = t.p; t.js(SEED, 99); t.js("KM.S.set.calm=true;KM.saveNow()"); L = t.js("KM.lessons.filter(l=>!l.mix).flatMap(l=>l.g.map(g=>[l.id,g]))")[part::parts]; n = 0
    for lid, g in L:
        for lv in ((1, 3) if not phone else (2,)):
            t.js("([l,g,lv])=>{KM.S.run['prac:'+l]={lv,stk:0,ok:0,n:0,seen:[],q:[g,Math.floor(Math.random()*1e9),lv],st:{}};location.hash='#/x';}", [lid, g, lv]); t.js("([l,g])=>{location.hash='#/prac/'+l+'/'+g}", [lid, g]); p.wait_for_function("(g)=>window.KM.card&&KM.card.q.id===g&&KM.card.root.isConnected&&KM.card.q.lv===%d" % lv, arg=g)
            q = t.q(); 
            try: t.put(q['sol'], q['t']); p.click('.qn .btn.pri'); ok = 'ok' in t.state().split(); t.ok(ok, f"{g}/{q['seed']}/{lv} ({q['t']}) ekranda qabul qilinmadi: {t.state()} {p.inner_text('.qf')[:120]}")
            except Exception as e: t.ok(False, f"{g}/{q['seed']}/{lv} ({q['t']}): {str(e)[:160]}")
            o = t.js("document.documentElement.scrollWidth-innerWidth"); t.ok(o <= 0, f"{g}/{q['seed']}/{lv}: chiqib ketgan {o}px"); t.ok(not t.js("!!document.querySelector('.texerr,.katex-error')"), f'{g}: TeX xato'); n += 1
    print(f'  ui{part}: {n} savol')

with sync_playwright() as pw:
    b = pw.chromium.launch(channel='chrome', headless=True, args=['--disable-gpu'])
    for a in args:
        t0 = time.time()
        try:
            if a.startswith('ui'): x = a.split(':'); ui(b, int(x[1]), int(x[2]), len(x) > 3)
            elif a.startswith('lesson:'): lesson(b, False, a[7:])
            else: globals()[a](b)
        except Exception as e: errs.append(f'{a}: {type(e).__name__} {str(e)[:500]}')
        print(a, f'{time.time()-t0:.0f}s')
    b.close()
print('XATOLAR' if errs else 'HAMMASI TOZA', len(errs)); [print(' -', e) for e in errs[:40]]; sys.exit(1 if errs else 0)
