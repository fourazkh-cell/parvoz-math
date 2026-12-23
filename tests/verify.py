"""PARVOZ generatorlarining mustaqil tekshiruvi.
   python tests/verify.py [p1 p2 ...] [--n 350] [--jobs 4]
Har generatordan 3 daraja x n ta (jami >= 1000) misol olinadi; javob savol MATNIDAN Python/sympy bilan qayta hisoblanadi."""
import sys, re, json, math, random, time, importlib, pathlib, collections
from concurrent.futures import ProcessPoolExecutor
from fractions import Fraction as Fr
import sympy as sp
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from texeval import *

RELS = ['\\Leftrightarrow', '\\Rightarrow', '\\approx', '\\neq', '\\ne', '\\leq', '\\geq', '\\le', '\\ge', '=', '<', '>']
NUM = re.compile(r'-?\d{1,3}(?:_\d{3})+(?!\d)(?:\.\d+)?|-?\d+(?:\.\d+)?')

def segs(t): return t.split('~')[1::2]
def nums(t):
    o = []
    for s in segs(t):
        s = s.replace('\\$', '').replace('\\%', '')
        for m in re.finditer(r'(?<![\w}])-?\d{1,3}(?:_\d{3})+(?!\d)(?:\.\d+)?|(?<![\w})])-\d+(?:\.\d+)?|\d+(?:\.\d+)?', s): o.append(Fr(m.group(0).replace('_', '')))
    return o

class Q:
    def __init__(s, d):
        s.d = d; s.en = d['q']['en']; s.uz = d['q']['uz']; s.m = d['m']; s.v = d['v']; s.a = d['a']; s.lv = d['lv']; s.env = d['env']
        s.n = nums(s.en); s.seg = segs(s.en)
    def M(s, **env): return ev(parse(s.m), env)
    def sym(s, tex=None, **kw):
        e = {'__sym': 1}; a = parse(tex if tex is not None else s.m)
        for v in names(a): e[v] = sp.Symbol(v)
        r = ev(a, e, kw.get('funcs')); return sp.sympify(_s(r))
    def rel(s, tex=None):
        p = split_top(tex if tex is not None else s.m, RELS); return [x[0].strip() for x in p], [x[1] for x in p[:-1]]

def eq_num(x, y): return close(x, y, 1e-9)

def rnd_env(vs, rng, pos=False, hi=2.6): return {v: (rng.uniform(0.35, hi) if pos or rng.random() < .6 else -rng.uniform(0.35, hi)) for v in vs}

def same(p, q, vs, tries=40, need=5):
    """ikki sympy/TeX ifoda tasodifiy nuqtalarda teng"""
    rng = random.Random(5); good = 0
    for i in range(tries):
        e = rnd_env(vs, rng, pos=i % 2 == 0, hi=(2.6, 2.6, 2.6, 14, 14)[i % 5])
        try: a = p(e)
        except (TexErr, ZeroDivisionError, OverflowError, ValueError): a = None
        try: b = q(e)
        except (TexErr, ZeroDivisionError, OverflowError, ValueError): b = None
        if a is None and b is None: continue
        if a is None or b is None: continue
        if not close(a, b, 1e-7): return False
        good += 1
        if good >= need: return True
    return good >= 2

_lam = {}
def lam(expr):
    k = sp.srepr(expr) if not isinstance(expr, str) else expr
    if k in _lam: return _lam[k]
    if isinstance(expr, str) and 'cbrt' in expr:
        c = compile(expr.replace('^', '**'), 's', 'eval'); g3 = lambda env: float(eval(c, {'cbrt': lambda t: math.copysign(abs(t) ** (1 / 3), t)}, env)); _lam[k] = g3; return g3
    e = ascii_ev(expr) if isinstance(expr, str) else sp.sympify(expr)
    vs = sorted(e.free_symbols, key=str); f = sp.lambdify(vs, e, 'math') if vs else None; c = None if vs else complex(e.evalf()).real
    def g(env):
        if f is None: return c
        try: r = f(*[float(env[str(v)]) for v in vs])
        except KeyError: raise TexErr('var')
        if isinstance(r, complex): raise TexErr('cx')
        return r
    if len(_lam) > 5000: _lam.clear()
    _lam[k] = g; return g

def fnum(x): return x if isinstance(x, (Fr, int, float)) else complex(sp.sympify(x).evalf()).real
_sv = {}
def srcval(s):
    if s in _sv: return _sv[s]
    m = re.fullmatch(r'\(?(-?\d+(?:\.\d+)?)(?:/(\d+))?\)?', s)
    r = Fr(m.group(1)) / Fr(m.group(2) or 1) if m else complex(ascii_ev(s).evalf()).real
    if len(_sv) > 50000: _sv.clear()
    _sv[s] = r; return r

def chk_answer(q, exp):
    """None = to'g'ri, aks holda xato matni"""
    a = q.a; t = a['t']
    if t == 'num':
        v = srcval(a['src'])
        if not close(v, a['v'], 1e-9): return f"src {a['src']} != v {a['v']}"
        if not close(v, fnum(exp)): return f"javob {a['src']} , kutilgan {exp}"
        try:
            tv = ev(parse(a['tex']))
            if not close(tv, v, 1e-9 if 'dp' not in a else 1e-1): return f"tex {a['tex']} != {a['src']}"
        except TexErr as e: return f"tex o'qilmadi {a['tex']}: {e}"
        return None
    if t == 'nl': return None if close(srcval(a['src']), fnum(exp)) and close(a['v'], fnum(exp)) else f"nl {a['src']} kutilgan {exp}"
    if t == 'multi':
        vals = [srcval(p['src']) for p in a['parts']]; exp = [fnum(e) for e in exp]
        for p, v in zip(a['parts'], vals):
            try:
                if not close(ev(parse(p['tex'])), v): return f"multi tex {p}"
            except TexErr as e: return f"multi tex {p} {e}"
        if len(vals) != len(exp): return f'multi soni {vals} {exp}'
        if a.get('any'): vals, exp = sorted(vals, key=float), sorted(exp, key=float)
        return None if all(close(x, y) for x, y in zip(vals, exp)) else f'multi {[str(v) for v in vals]} kutilgan {[str(e) for e in exp]}'
    if t == 'choice':
        ops = [o if isinstance(o, str) else o['en'] for o in a['opts']]
        if callable(exp): ok = [bool(exp(o)) for o in ops]
        elif isinstance(exp, str): ok = [o == exp for o in ops]
        else:
            ok = []
            for o in ops:
                try: ok.append(close(ev(parse(segs(o)[0] if '~' in o else o)), fnum(exp)))
                except TexErr: return f'variant o\'qilmadi {o}'
        if sum(ok) != 1: return f"to'g'ri variantlar soni {sum(ok)}: {ops} kutilgan {exp if not callable(exp) else 'pred'}"
        return None if ok[a['i']] else f"tanlov {ops[a['i']]} kutilgan boshqa: {ops[ok.index(True)]}"
    if t == 'ineq':
        s, v = exp; return None if a['sym'] == s and close(srcval(a['src']), fnum(v)) else f"ineq {a['sym']} {a['src']} kutilgan {exp}"
    if t == 'pt': return None if (a['x'], a['y']) == tuple(int(x) for x in exp) else f"pt {a} kutilgan {exp}"
    if t == 'bits': return None if a['v'] == int(exp) else f"bits {a['v']} kutilgan {exp}"
    if t == 'shade': return None if Fr(a['n'], a['d']) == Fr(exp) else f"shade {a} kutilgan {exp}"
    if t == 'line': return None if close(a['m'], fnum(exp[0])) and close(a['b'], fnum(exp[1])) else f"line {a} kutilgan {exp}"
    if t == 'order':
        for it, v in zip(a['items'], a['vals']):
            it = it if isinstance(it, str) else it['en']
            x = exp(it) if callable(exp) else ev(parse(segs(it)[0]))
            if not close(x, v, 1e-9): return f'order {it} != {v}'
        vs = sorted(a['vals']); return None if all(y - x > 1e-9 for x, y in zip(vs, vs[1:])) else 'order teng qiymatlar'
    if t == 'expr':
        vs = sorted(set(a['vars']) | {str(s) for s in (exp.free_symbols if isinstance(exp, sp.Basic) else [])})
        f = lam(a['src'])
        if not same(f, lam(exp), vs): return f"expr {a['src']} kutilgan {exp}"
        tx = parse(a['tex'])
        if not same(f, lambda e: ev(tx, e), vs): return f"expr tex {a['tex']} != {a['src']}"
        return None
    return 'noma\'lum tur ' + t

SKIPT = re.compile(r'\\ldots|\\text|\\begin|\\infty|\\cup|\\cap|\\in\b|\\pm|\\wedge|\\vee|\\neg|\\to|\\mathtt|\\overline|\\operatorname|\\triangle|\\angle|\\sim|\\cong|\\perp|\\parallel|\\mathbb|\\emptyset|\\varnothing|\\subset|\\{|\\bmod|\\equiv|\\overset|\\underset|\\cancel|\\quad')
def dec_of(s):
    m = re.search(r'\.(\d+)', s); return len(m.group(1)) if m else 0
def chk_step(seg, env, stat, noeq=False):
    """tenglik zanjiri to'g'rimi? True/False/None(tekshirib bo'lmadi)"""
    if SKIPT.search(seg): stat['skip'] += 1; return None
    res = None
    for part, _ in split_top(seg, [',\\;', ', ', ';']):
        ps = split_top(part, RELS)
        if len(ps) < 2: continue
        asts = []
        for x, _ in ps:
            try: asts.append(parse(x.strip()))
            except (TexErr, IndexError): asts.append(None)
        for (i, (x, r)) in enumerate(ps[:-1]):
            A, B = asts[i], asts[i + 1]
            if r in ('\\Rightarrow', '\\Leftrightarrow'): continue
            if A is None or B is None: stat['skip'] += 1; stat['ex'][seg] += 1; continue
            vs = names(A) | names(B); envs = env if isinstance(env, list) else [env or {}]
            def test(e):
                try: u, v = ev(A, e), ev(B, e)
                except (TexErr, ZeroDivisionError): return None
                if isinstance(u, Deg) != isinstance(v, Deg) and r == '=' and close(float(u), float(v), 1e-7): return True
                if isinstance(u, Deg) != isinstance(v, Deg) and r == '\\approx': return abs(math.degrees(float(u)) - math.degrees(float(v))) <= 0.5 * 10 ** -dec_of(ps[i + 1][0]) + 1e-9
                if isinstance(u, Deg) != isinstance(v, Deg): u = u.d if isinstance(u, Deg) else u; v = v.d if isinstance(v, Deg) else v
                if r == '=': return close(u, v, 1e-7)
                if r == '\\approx': return abs(float(u) - float(v)) <= 0.5 * 10 ** -dec_of(ps[i + 1][0]) + 1e-9
                u, v = float(u), float(v)
                return {'<': u < v, '>': u > v, '\\le': u <= v + 1e-9, '\\ge': u >= v - 1e-9, '\\leq': u <= v + 1e-9, '\\geq': u >= v - 1e-9, '\\ne': u != v, '\\neq': u != v}[r]
            got = [test(e) for e in envs if vs <= set(e)]
            if got:
                if any(g is True for g in got): res = True; stat['ok'] += 1; continue
                if all(g is None for g in got): stat['skip'] += 1; stat['ex'][seg] += 1; continue
                # javob qiymatida bajarilmadi: balki ayniyatdir
            if r != '=':
                if got: return False
                stat['skip'] += 1; continue
            rng = random.Random(3); goods = []
            for k in range(24):
                e = rnd_env(vs, rng, pos=k % 2 == 0, hi=14 if k % 3 == 2 else 2.6)
                g = test(e)
                if g is not None: goods.append(g)
                if len(goods) >= 6: break
            if goods and all(goods): res = True; stat['ok'] += 1
            elif got: return False
            elif not goods: stat['skip'] += 1; stat['ex'][seg] += 1
            else:
                if vs and not envs[0]:
                    if not noeq: stat['noenv'] += 1; stat['ne'][seg] += 1
                else: return False
    return res

BADTXT = re.compile(r'undefined|NaN|\[object|null|Infinity|\$\{')
BADTEX = re.compile(r'[+\-]\s*-|\+\s*\+|(?<![\d.}])1[a-z](?![a-z])|(?<![\d.])0[a-z]|\\cdot\s*-|\\times\s*-|\\div\s*-|\d\.\d{7,}|\^\{1\}|(?<!\d)-0(?![.\d])')

def lint(t, istex, gid=''):
    if BADTXT.search(t): return 'matn: ' + t
    for s in ([t] if istex else segs(t)):
        m = BADTEX.search(re.sub(r'\\left|\\right', '', s))
        if m and not (gid == 'sci' and '000' in m.group(0)): return f'tex «{m.group(0)}»: {s}'
    return None

def alph(t): return re.sub(r'~[^~]*~', '', t)

def run_gen(args):
    gid, mod, n = args; V = importlib.import_module(mod).V
    from playwright.sync_api import sync_playwright
    global _pg
    try: _pg
    except NameError:
        _p = sync_playwright().start(); _b = _p.chromium.launch(channel='chrome', headless=True); _pg = _b.new_page(); _pg.goto((HERE / 'harness.html').as_uri())
    t0 = time.time(); probs = []; cnt = 0; dist = []; stat = {'ok': 0, 'skip': 0, 'noenv': 0, 'ex': collections.Counter(), 'ne': collections.Counter()}
    for lv in (1, 2, 3):
        r = json.loads(_pg.evaluate('([i,l,n])=>dump(i,l,n)', [gid, lv, n])); dist.append(r['distinct'])
        for b in r['bad']: probs.append((gid, b[2], b[0], b[1], str(b[3])[:300]))
        for d in r['out']:
            cnt += 1; q = Q(d)
            def P_(k, t): probs.append((gid, k, lv, d['seed'], str(t)[:400]))
            fn = V.get(gid)
            if fn is None and d['a']['t'] != 'order': P_('tekshiruvchi yoq', ''); break
            try:
                exp = fn(q) if fn else None; e = chk_answer(q, exp)
                if e: P_('javob', f'{e} || {q.en} || {q.m}')
            except Exception as ex: P_('verifier', f'{type(ex).__name__} {ex} || {q.en} || {q.m}')
            for t, k in [(d['q'], 'savol'), (d['h'], 'maslahat')] + [(s, 'qadam') for s in d['s']] + [(x[1], 'xato izohi') for x in d['e'] if x]:
                if not t or not t.get('uz') or not t.get('en'): P_('til', k); continue
                su, se = sorted(segs(t['uz'])), sorted(segs(t['en']))
                if sorted(nums(t['uz'])) != sorted(nums(t['en'])): P_('uz/en farqi', f"{t['uz']} || {t['en']}")
                if t['uz'] == t['en'] and len(re.findall(r'[A-Za-z]{4,}', alph(t['en']))) > 0: P_('tarjima yoq', t['en'])
                for x in (t['uz'], t['en']):
                    l = lint(x, False, gid)
                    if l: P_('lint', l)
            if d['m']:
                l = lint(d['m'], True, gid)
                if l: P_('lint', l)
            env = d['env']; env = env if isinstance(env, list) else [env or {}]
            env = [{k: Fr(str(v)) if isinstance(v, (int, float)) and abs(Fr(str(v)) - Fr(v)) < 1e-12 else (srcval(v) if isinstance(v, str) else v) for k, v in e.items()} for e in env]
            for s in d['s']:
                for sg in segs(s['en']) + ([x for x in segs(s['uz']) if x not in segs(s['en'])]):
                    if chk_step(sg, env, stat, d['noeq']) is False: P_('qadam', f'{sg} || {q.en} || {q.m} || env={d["env"]}')
    if min(dist) < 8: probs.append((gid, 'kam variant', 0, 0, str(dist)))
    return gid, cnt, dist, probs, (stat['ok'], stat['skip'], stat['noenv'], stat['ex'].most_common(2), stat['ne'].most_common(3), time.time() - t0)

def main():
    av = sys.argv[1:]; n = 350; jobs = 4; only = None
    if '--n' in av: i = av.index('--n'); n = int(av[i + 1]); del av[i:i + 2]
    if '--jobs' in av: i = av.index('--jobs'); jobs = int(av[i + 1]); del av[i:i + 2]
    if '--only' in av: i = av.index('--only'); only = av[i + 1].split(','); del av[i:i + 2]
    mods = [f'v_{p}' for p in (av or ['p1', 'p2', 'p3', 'p4', 'p5', 'p5b', 'p6', 'p7'])]
    t0 = time.time(); tasks = []; allg = 0
    for m in mods:
        src = (HERE.parent / 'js' / 'content' / f'{m[2:]}.js').read_text(encoding='utf8')
        ids = re.findall(r"^\s*G\('([\w]+)'", src, re.M); allg += len(ids)
        tasks += [(g, m, n) for g in ids if not only or g in only]
    tot = 0; allp = []; ok = skip = ne = 0; ex = []; nex = []
    with ProcessPoolExecutor(jobs) as pool:
        for gid, c, dist, probs, st in pool.map(run_gen, tasks):
            tot += c; allp += probs; ok += st[0]; skip += st[1]; ne += st[2]
            if st[5] > 9: print(f'  sekin: {gid} {st[5]:.0f}s')
            if st[1]: ex.append((gid, st[1], st[3]))
            if st[2]: nex.append((gid, st[2], st[4]))
    seen = collections.Counter()
    for p in allp:
        k = (p[0], p[1]); seen[k] += 1
        if seen[k] <= 2: print('XATO', p)
    for k, c in seen.items(): print('  ', k, c)
    if '--v' in sys.argv or len(tasks) < 60:
        for g, c, e in ex: print('  tekshirilmagan qadam', g, c, [x[0] for x in e][:1])
        for g, c, e in nex: print('  env kerak', g, c, [x[0] for x in e][:2])
    print(f'{len(tasks)} generator, {tot} misol, {len(allp)} muammo; qadamlardagi tengliklar: {ok} togri, {skip} ozi-tekshirilmaydigan, {ne} env-siz; {time.time() - t0:.0f}s')
    sys.exit(1 if allp or ne else 0)
if __name__ == '__main__': main()
