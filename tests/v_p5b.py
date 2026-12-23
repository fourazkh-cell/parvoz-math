"""5-sayyora (2-qism) tekshiruvchilari"""
import math, re, itertools
from fractions import Fraction as Fr
import sympy as sp
from texeval import *
from texeval import _pow
from v_p2 import symx, X
V = {}
def v(f): V[f.__name__] = f; return f
def lr(m):
    (l, _), (r, _) = split_top(m, ['=']); return parse(l.strip()), parse(r.strip())
def F_(m, x):
    L, R = lr(m); return ev(L, {'x': x}), ev(R, {'x': x})
def holds(m, x):
    try: a, b = F_(m, x)
    except TexErr: return False
    return close(a, b, 1e-9)
def scan(m, lo=-60, hi=130):
    """butun (yoki 1/2, 1/3 qadamli) ildizlarni to'g'ridan-to'g'ri o'rniga qo'yib qidirish"""
    return [Fr(x) for x in range(lo, hi) if holds(m, Fr(x))]
def one(m, lo=-60, hi=130):
    s = scan(m, lo, hi); assert len(s) == 1, s; return s[0]
@v
def rat_dom(q):
    d = parse(re.match(r'\\frac\{(.*?)\}\{(.*)\}$', q.m).group(2)); z = [Fr(x) for x in range(-60, 61) if ev(d, {'x': Fr(x)}) == 0]; return z[0] if q.lv == 1 and len(z) == 1 else z
@v
def rat_simp(q):
    e = symx(q.m); c = sp.cancel(e); num, den = sp.fraction(c); a = sp.fraction(sp.together(symx(q.a['tex']))); assert sp.degree(num, X) == sp.degree(a[0], X) and (den.is_number or sp.degree(den, X) == sp.degree(a[1], X)), (q.m, q.a); return e
def red(q):
    e = symx(q.m); num, den = sp.fraction(sp.cancel(sp.together(e))); s = q.a['src']; i = s.rindex(')/(') if ')/(' in s else -1; D = ascii_ev(s[i + 2:]); assert sp.degree(sp.expand(D), X) == sp.degree(den, X), (q.m, s, den); return e
V['rat_mul'] = V['rat_add'] = red
@v
def rat_eq(q):
    if q.lv == 3:
        z = scan(q.m); assert len(z) == 2; return z
    return one(q.m, -60, 200)
@v
def rat_extr(q): return one(q.m)
@v
def work_rate(q): a, b = q.n[0], q.n[1]; return 1 / (1 / a + 1 / b)
@v
def rad_eq(q): return one(q.m)
@v
def rad_none(q):
    def f(o):
        m = o.strip('~'); L, R = lr(m); r = ev(R); return '[3]' not in m and r < 0
    return f
def fdef(m, nm='f'):
    b = re.search(nm + r'\(x\) = (.*?)(?:, \\quad|$)', m).group(1); p = parse(b); return lambda x: ev(p, {'x': x})
@v
def fn_eval(q): nm = q.m[0]; x = Fr(re.search(r'\((-?\d+)\)', q.en).group(1)); return fdef(q.m, nm)(x)
@v
def fn_code(q): ns = {}; exec(q.v['t'], ns); return Fr(ns['f'](int(re.search(r'f\((\d+)\)', q.en).group(1))))
@v
def fn_graph(q):
    e = q.v['fn'][0]['e']; f = lambda x: Fr(str(ascii_ev(e, {'x': x})))
    if 'both' in q.en: y = Fr(re.search(r'= (-?\d+)', q.en).group(1)); z = [Fr(x) for x in range(-7, 8) if f(x) == y]; return z
    return f(int(re.search(r'f\((-?\d+)\)', q.en).group(1)))
@v
def fn_is(q):
    d = {}; ok = True
    for a, b in re.findall(r'\((-?\d+), (-?\d+)\)', q.m): ok = ok and d.setdefault(a, b) == b
    return 'Yes, a function' if ok else 'No, not a function'
def dom_ok(m):
    p = parse(m.split('=', 1)[1].strip())
    def ok(x):
        try: ev(p, {'x': x}); return True
        except (TexErr, ZeroDivisionError): return False
    return ok
G_ = [Fr(i, 4) for i in range(-80, 81)]
@v
def dom_sqrt(q):
    ok = dom_ok(q.m); s = [x for x in G_ if ok(x)]; lo, hi = min(s), max(s); assert (lo == G_[0]) != (hi == G_[-1])
    if hi == G_[-1]: return ('>=', lo) if lo.denominator == 1 else ('>', lo - Fr(1, 4))
    return ('<=', hi) if hi.denominator == 1 else ('<', hi + Fr(1, 4))
def cond(o):
    if o == 'All real numbers': return lambda x: True
    m = re.match(r'~x (\\ne|\\ge|>|<|\\le) (-?\d+)~', o); a = Fr(m.group(2)); return lambda x: {'\\ne': x != a, '\\ge': x >= a, '>': x > a, '<': x < a, '\\le': x <= a}[m.group(1)]
@v
def dom_type(q): ok = dom_ok(q.m); return lambda o: all(ok(x) == cond(o)(x) for x in G_)
@v
def interval(q):
    def inq(x):
        p = split_top(q.m, ['\\le', '\\ge', '<', '>']); vals = [ev(parse(a.strip()), {'x': x}) for a, _ in p]; return all({'\\le': u <= w, '\\ge': u >= w, '<': u < w, '>': u > w}[r] for u, w, (_, r) in zip(vals, vals[1:], p))
    def f(o):
        m = re.match(r'~([\[(])(\S+), (\S+)([\])])~', o); a = -10 ** 9 if 'infty' in m.group(2) else Fr(m.group(2)); b = 10 ** 9 if 'infty' in m.group(3) else Fr(m.group(3))
        return all(inq(x) == ((x > a or (x == a and m.group(1) == '[')) and (x < b or (x == b and m.group(4) == ']'))) for x in G_)
    return f
@v
def range_par(q):
    p = parse(q.m.split('=', 1)[1].strip()); ys = [ev(p, {'x': Fr(x)}) for x in range(-40, 41)]; assert q.a['x'] == 'y'; return ('>=', min(ys)) if ys[0] > ys[40] else ('<=', max(ys))
@v
def comp_num(q): x = Fr(re.search(r'\((-?\d+)\)', q.en).group(1)); return fdef(q.m, 'f')(fdef(q.m, 'g')(x))
@v
def comp_expr(q):
    f = re.search(r'f\(x\) = (.*?), \\quad', q.m).group(1); g = re.search(r'g\(x\) = (.*)$', q.m).group(1); return sp.expand(symx(f).subs(X, symx(g)))
@v
def inv_num(q):
    if not q.m: m = re.search(r'f\((\d+)\) = (\d+)', q.en); assert f'f^{{-1}}({m.group(2)})' in q.en; return Fr(m.group(1))
    y = Fr(re.search(r'\((-?\d+)\)', q.en).group(1)); f = fdef(q.m); return one_f(lambda x: f(x) == y)
def one_f(p, lo=-60, hi=130):
    s = [Fr(x) for x in range(lo, hi) if p(Fr(x))]; assert len(s) == 1; return s[0]
@v
def inv_expr(q):
    """javobni f ichiga qo'yamiz: f(f^-1(x)) = x bo'lishi shart"""
    f = fdef(q.m); g = parse(q.a['tex'])
    for x in (-3, -1, 0, 2, 7): assert close(f(ev(g, {'x': Fr(x)})), Fr(x), 1e-9), (q.m, q.a['tex'])
    return q.a['src']
@v
def exp_eval(q): return fdef(q.m)(Fr(re.search(r'\((-?\d+)\)', q.en).group(1)))
@v
def exp_growth(q):
    if q.lv == 1:
        a, k, d = q.n
        for _ in range(int(d)): a *= k
        return a
    P, p, y = q.n; s = 1 if 'grows' in q.en else -1
    for _ in range(int(y)): P += s * P * p / 100
    return P
@v
def exp_factor(q):
    if 'factor' in q.en: p = q.n[0]; return 1 + (p if 'Growth' in q.en else -p) / 100
    k = Fr(re.search(r'cdot ([\d.]+)\^', q.m).group(1)); return abs(k - 1) * 100
def lg(m, env=None): return ev(parse(m), env or {})
@v
def log_eval(q): return Fr(lg(q.m)).limit_denominator(50) if abs(Fr(lg(q.m)).limit_denominator(50) - Fr(lg(q.m))) < 1e-9 else None
def truth(o):
    try: L, R = lr(o.strip('~')); return close(ev(L), ev(R), 1e-9)
    except (TexErr, OverflowError): return False
@v
def log_conv(q): assert truth(q.m); return truth
@v
def log_cs(q):
    N = int(max(q.n)); k = 0
    while N > 1: assert N % 2 == 0; N //= 2; k += 1
    return Fr(k)
@v
def log_prop(q): x = lg(q.m); assert abs(x - round(x)) < 1e-9; return Fr(round(x))
@v
def log_known(q):
    p, r = [Fr(x) for x in re.findall(r'= (\d+)~', q.en)]; b = 1.37; x = ev(parse(q.m), {'b': b, 'x': b ** float(p), 'y': b ** float(r)}); f = Fr(x).limit_denominator(4); assert abs(f - Fr(x)) < 1e-7; return f
@v
def log_comb(q):
    L = parse(q.m.split('=')[0].strip()); vs = sorted(names(L)); a, b = vs; e = ascii_ev(q.a['src'])
    for x, y in ((1.3, 2.1), (0.4, 3.3), (5.5, 0.7)): assert close(10 ** ev(L, {a: x, b: y}), float(e.subs({sp.Symbol(a): x, sp.Symbol(b): y})), 1e-7), (q.m, q.a['src'])
    return e
@v
def exp_eq(q):
    L, R = lr(q.m); c = [Fr(n, d) for d in (1, 2, 3) for n in range(-40, 41) if math.gcd(n, d) == 1]; s = []
    for x in c:
        if close(ev(L, {'x': x}), ev(R, {'x': x}), 1e-12): s.append(x)
    assert len(s) == 1, s; return s[0]
@v
def exp_ln(q):
    L, R = lr(q.m); lo, hi = 0.0, 40.0; f = lambda x: math.log(ev(L, {'x': x})) - math.log(float(ev(R)))
    for _ in range(200):
        mid = (lo + hi) / 2
        if f(mid) < 0: lo = mid
        else: hi = mid
    return lo
@v
def log_eq(q):
    if q.lv == 3: return one(q.m, -30, 110)
    L, R = lr(q.m); k = float(ev(R)); lo, hi = -100.0, 2000.0
    for _ in range(80):
        mid = (lo + hi) / 2
        try: up = ev(L, {'x': mid}) > k
        except TexErr: up = False
        if up: hi = mid
        else: lo = mid
    x = Fr(round(hi)); assert holds(q.m, x), (q.m, x); return x
