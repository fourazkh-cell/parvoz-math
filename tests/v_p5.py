"""5-sayyora (1-qism) tekshiruvchilari"""
import math, re
from fractions import Fraction as Fr
import sympy as sp
from texeval import *
from v_p2 import symx, X
from v_p1 import m0
V = {}
def v(f): V[f.__name__] = f; return f
def expand(q): return sp.expand(symx(q.m))
for g in 'exp_rules exp_neg_var poly_add poly_mul1 foil sq_binom fac_gcf fac_group fac_tri fac_ac fac_diff'.split(): V[g] = expand
for g in 'exp_neg rad_simp rad_add rad_mul ratexp_eval'.split(): V[g] = m0
def full(name, base):
    """ko'paytuvchilarga ajratish: sympy.factor_list bilan ko'paytuvchilar soni ham solishtiriladi"""
    def f(q):
        e = base(q); c, fs = sp.factor_list(e); want = sum(k for g, k in fs if g.free_symbols)
        s = q.a['src']; got = 0
        for m in re.finditer(r'(\((?:[^()]|\([^()]*\))*x(?:[^()]|\([^()]*\))*\)|x)(?:\^(\d+))?', re.sub(r'\((-?\d+(?:/\d+)?)\)', r'\1', s)): got += int(m.group(2) or 1)
        assert got == want, f'{name}: {s} ko\'paytuvchilar {got} != {want}'
        return e
    return f
for g in 'fac_group fac_tri fac_ac fac_diff'.split(): V[g] = full(g, expand)
@v
def fac_gcf(q):
    e = expand(q); p = sp.Poly(e, X); g = 0
    for c in p.all_coeffs(): g = math.gcd(g, int(c))
    k = min(m[0] for m in p.monoms()); inner = sp.expand(e / (g * X ** k)); out = g * X ** k
    m = re.match(r'(\d+)(?:\*x(?:\^(\d+))?)?\*\((.*)\)$', q.a['src']); assert m and int(m.group(1)) == g and (int(m.group(2) or (1 if '*x' in q.a['src'][:q.a['src'].index('(')] else 0))) == k, (q.a['src'], g, k)
    return e
def expo(m):
    """b^{□} tenglamadan ko'rsatkichni logarifm bilan topish (b yoki x = 2 deb)"""
    (l, _), (r, _) = split_top(m, ['=']); env = {'x': 2.0}; val = float(ev(parse(l.strip()), env)); b = float(ev(parse(r.strip().split('^')[0]), env)); k = math.log(val) / math.log(b)
    fr = Fr(k).limit_denominator(100); assert abs(float(fr) - k) < 1e-9; return fr
for g in 'exp_find ratexp_convert ratexp_rules'.split(): V[g] = lambda q: expo(q.m)
@v
def sci(q):
    x = Fr(q.m.replace('_', '')); n = 0
    while x >= 10: x /= 10; n += 1
    while x < 1: x *= 10; n -= 1
    return x, n
@v
def poly_info(q): p = sp.Poly(symx(q.m), X); return Fr(int(p.degree())) if 'degree' in q.en else Fr(int(p.LC()))
@v
def fac_pair(q):
    p, s = q.n; d = s * s - 4 * p; r = math.isqrt(int(d)); assert r * r == d; return (s + r) / 2, (s - r) / 2
def coefs(m):
    (l, _), (r, _) = split_top(m, ['=']); L, R = parse(l.strip()), parse(r.strip()); f = lambda x: ev(L, {'x': Fr(x)}) - ev(R, {'x': Fr(x)}); c = f(0); a = (f(1) + f(-1)) / 2 - c; b = f(1) - a - c; assert f(5) == 25 * a + 5 * b + c and a != 0; return a, b, c
def roots(m):
    a, b, c = coefs(m); D = b * b - 4 * a * c; assert D >= 0; r = _pow(D, Fr(1, 2)); s = [(-b + r) / (2 * a), (-b - r) / (2 * a)] if isinstance(r, Fr) else [(-float(b) + r) / float(2 * a), (-float(b) - r) / float(2 * a)]; return s
from texeval import _pow
for g in 'quad_fac quad_sqrt quad_form'.split(): V[g] = lambda q: roots(q.m)
@v
def quad_word(q): d, A = q.n[0], q.n[1]; r = math.isqrt(int(d * d + 4 * A)); assert r * r == d * d + 4 * A; return (r - d) / 2
@v
def disc(q): a, b, c = coefs(q.m); D = b * b - 4 * a * c; return 'Two real solutions' if D > 0 else 'One real solution' if D == 0 else 'No real solutions'
@v
def comp_sq(q):
    if q.lv == 1: a, b, c = coefs(q.m.replace('+ \\square', '= 0')); return (b / 2) ** 2
    a, b, c = coefs(q.m + ' = 0'); return b / 2, c - b * b / 4
@v
def vertex(q): a, b, c = coefs(q.m.split('=')[1] + ' = 0'); h = -b / (2 * a); return h, a * h * h + b * h + c
def same_fn(e, o):
    M = parse(o.strip('~').split('=', 1)[1].strip()); return all(close(float(ascii_ev(e, {'x': x}).evalf()), ev(M, {'x': Fr(x)})) for x in (-3, -1, 0, 2, 5))
@v
def par_match(q): return lambda o: same_fn(q.v['fn'][0]['e'], o)
@v
def par_word(q):
    s = q.seg[0].split('=')[1]; M = parse(s.strip()); f = lambda t: ev(M, {'t': Fr(t)}); c = f(0); a = (f(1) + f(-1)) / 2 - c; b = f(1) - a - c; t = -b / (2 * a); return t if 'how many seconds' in q.en else f(t)
