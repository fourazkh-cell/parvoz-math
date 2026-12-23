"""6-sayyora tekshiruvchilari"""
import math, re
from fractions import Fraction as Fr
from texeval import *
V = {}
def v(f): V[f.__name__] = f; return f
D = math.degrees; R = math.radians
def val(t, env=None): return ev(parse(t), env or {})
def m0(q): return val(q.m)
def isdeg(t): return 'circ' in t
def snap(x, dens=(1, 2, 3, 4, 5, 6, 8, 9, 10, 12)):
    for d in dens:
        if abs(x * d - round(x * d)) < 1e-9: return Fr(round(x * d), d)
    raise AssertionError(f'snap {x}')
@v
def rad_conv(q):
    x = val(q.m); return float(x) if isdeg(q.m) else snap(D(float(x)))
@v
def arc(q):
    r = q.n[0]; t = val(q.seg[1]); return r * t if q.lv < 3 else float(r) ** 2 * float(t) / 2
@v
def coterm(q):
    x = float(val(q.m)); t = x % (2 * math.pi); return snap(D(t)) if isdeg(q.m) else t
def F6(f, t): return {'sin': math.sin, 'cos': math.cos, 'tan': math.tan, 'sec': lambda z: 1 / math.cos(z), 'csc': lambda z: 1 / math.sin(z), 'cot': lambda z: 1 / math.tan(z)}[f](t)
@v
def sct_ratio(q):
    lab = q.v['lab']; a, b, c = [None if x == '?' else float(x) for x in lab]
    if a is None: a = math.sqrt(c * c - b * b)
    if b is None: b = math.sqrt(c * c - a * a)
    if c is None: c = math.hypot(a, b)
    assert abs(math.hypot(a, b) - c) < 1e-9 and abs(q.v['a'] / q.v['b'] - a / b) < 1e-9
    f = re.search(r'\\(sin|cos|tan)', q.en).group(1); return {'sin': b / c, 'cos': a / c, 'tan': b / a}[f]
SD = {'opposite side': 'o', 'adjacent side': 'a', 'hypotenuse': 'h'}
RT = {'sin': ('o', 'h'), 'cos': ('a', 'h'), 'tan': ('o', 'a')}
def sides(t): return [SD[m] for m in re.findall(r'opposite side|adjacent side|hypotenuse', t)]
@v
def sct_pick(q): s = set(sides(q.en)); return next(f'~\\{f}~' for f, p in RT.items() if set(p) == s)
def acute(f, x): return {'sin': math.asin, 'cos': math.acos, 'tan': math.atan}[f](x)
def from_quad(q, quad):
    fs = re.findall(r'\\(sin|cos|tan|sec|csc|cot) \\theta', q.en); x = float(val(re.search(r'\\theta = (.*?)~', q.en).group(1))); f, g = fs[0], fs[1]
    lo = [0, 90, 180, 270][quad]; a, b = R(lo) + 1e-12, R(lo + 90) - 1e-12; h = lambda t: F6(f, t) - x; s = h(a + 1e-9) < 0
    a, b = a + 1e-9, b - 1e-9
    for _ in range(200):
        m = (a + b) / 2
        if (h(m) < 0) == s: a = m
        else: b = m
    assert abs(h(a)) < 1e-6 * (1 + abs(x)), (q.en, h(a)); return g, a
def fr_(x):
    f = Fr(x).limit_denominator(1000); assert abs(float(f) - x) < 1e-7, x; return f
@v
def sct_from(q): g, t = from_quad(q, 0); return fr_(F6(g, t))
V['id_find'] = sct_from
@v
def trig_quad(q): g, t = from_quad(q, ['I', 'II', 'III', 'IV'].index(re.search(r'quadrant (\w+)\.', q.en).group(1))); return fr_(F6(g, t))
@v
def spec_side(q):
    S = {'short leg': math.sin(R(30)), 'long leg': math.sin(R(60)), 'hypotenuse': 1.0} if '30^' in q.en else {'leg': math.sin(R(45)), 'hypotenuse': 1.0}
    k = [m for m in re.findall(r'short leg|long leg|hypotenuse|leg', q.en)]; g = float(val(re.search(r'is ~([^~]*)~\. Find', q.en).group(1))); return g * S[k[1]] / S[k[0]]
V['spec_val'] = V['uc_val'] = V['sum_back'] = V['sum_val'] = V['id_num'] = lambda q: ev(parse(q.m), {'x': 0.7, 'θ': 1.1})
@v
def trig_side(q):
    d, k = float(q.n[0]), float(q.n[1]); s = sides(q.en); f = next(f for f, p in RT.items() if set(p) == set(s)); assert f'\\{f} ' in q.en; r = F6(f, R(d)); x = k * r if RT[f][0] == s[1] else k / r
    ap = float(q.n[-1]); assert abs(ap - r) < 6e-5; return Fr(str(round(x, 1)))
@v
def trig_ang(q):
    if q.m: f = re.match(r'\\(sin|cos|tan)', q.m).group(1); return snap(D(acute(f, float(val(q.m.split('=')[1].strip())))))
    s = sides(q.en); f = next(f for f, p in RT.items() if set(p) == set(s)); a, b = q.n[0], q.n[1]
    if s[0] != RT[f][0]: a, b = b, a
    x = D(acute(f, float(a / b))); return Fr(round(x)) if q.lv > 1 else snap(x)
@v
def trig_word(q):
    k, d = float(q.n[0]), R(float(q.n[1]))
    if 'building' in q.en: x = k * math.tan(d)
    elif 'ladder' in q.en: x = k * math.sin(d)
    else: x = k * math.cos(d)
    return Fr(str(round(x, 1)))
@v
def uc_pt(q): t = float(val(q.m.split('=')[1].strip())); return math.cos(t), math.sin(t)
@v
def uc_inv(q):
    x, y = [float(val(p)) for p in re.match(r'\\left\((.*), (.*)\\right\)', q.m).groups()]; assert abs(x * x + y * y - 1) < 1e-9; t = math.atan2(y, x) % (2 * math.pi); return t if 'radians' in q.en else snap(round(D(t), 7) % 360)
def quadr(t): return ['I', 'II', 'III', 'IV'][int((t % (2 * math.pi)) // (math.pi / 2))]
@v
def quad_id(q): return quadr(float(val(q.m)))
@v
def ref_ang(q):
    t = float(val(q.m)); a = abs(math.asin(math.sin(t))); return snap(round(D(a), 7)) if isdeg(q.m) else a
@v
def sign_quad(q):
    c = re.findall(r'\\(sin|cos|tan) \\theta ([<>]) 0', q.en); g = [d for d in (45, 135, 225, 315) if all((F6(f, R(d)) > 0) == (s == '>') for f, s in c)]; assert len(g) == 1; return quadr(R(g[0]))
f0 = lambda t: float(t) ** 3 / 7 + 2 * float(t) ** 2 - 0.3 * float(t) + 1.7
def move(o):
    """inglizcha tavsif -> yangi funksiya"""
    h = k = 0; a = 1; fx = 1
    for n, w in re.findall(r'~(\d+)~ (right|left|up|down)', o):
        n = int(n); h += n if w == 'right' else -n if w == 'left' else 0; k += n if w == 'up' else -n if w == 'down' else 0
    if 'over the ~x~' in o: a = -1
    if 'over the ~y~' in o: fx = -1
    m = re.search(r'(stretch|stretched|shrink) vertically by ~(\d+)~', o)
    if m: a = int(m.group(2)) if m.group(1).startswith('stretch') else 1 / int(m.group(2))
    return lambda f: (lambda x: a * f(fx * (x - h)) + k)
@v
def tr_desc(q):
    P = parse(q.m.split('=', 1)[1].strip()); g = lambda x: float(ev(P, {'x': x}, {'f': f0})); return lambda o: all(abs(move(o)(f0)(x) - g(x)) < 1e-9 for x in (-2.5, 0.0, 1.0, 4.0))
@v
def tr_point(q):
    a, b = [int(x) for x in re.search(r'\((-?\d+), (-?\d+)\)', q.en).groups()]; P = parse(q.m.split('=', 1)[1].strip()); f = lambda t: b if abs(float(t) - a) < 1e-9 else 1e6
    s = [(x, ev(P, {'x': Fr(x)}, {'f': f})) for x in range(-20, 21)]; s = [p for p in s if abs(p[1]) < 1e5]; assert len(s) == 1; return Fr(s[0][0]), Fr(s[0][1])
@v
def tr_eq(q):
    b = parse(re.search(r'~y = (.*?)~', q.en).group(1)); f = lambda t: float(ev(b, {'x': t})); g = move(q.en)(f); e = q.a['src']; n = 0
    for x in (-9.5, -3.25, 0.5, 2.0, 9.0, 12.5):
        try: y = g(x)
        except TexErr: continue
        n += 1; assert abs(float(ascii_ev(e, {'x': x}).evalf()) - y) < 1e-9, (q.en, e)
    assert n >= 2; return e
def same_graph(q):
    e = q.v['fn'][0]['e']; xs = (-6.3, -2.2, -0.4, 0.3, 1.1, 2.6, 5.7)
    def y1(x):
        z = complex(ascii_ev(e, {'x': x}).evalf()); return z.real if abs(z.imag) < 1e-9 else None
    Y = [y1(x) for x in xs]
    def ok(o):
        P = parse(o.strip('~').split('=', 1)[1].strip())
        for x, y in zip(xs, Y):
            try: z = float(ev(P, {'x': x}))
            except TexErr: z = None
            if (y is None) != (z is None) or (y is not None and abs(y - z) > 1e-7): return False
        return True
    return ok
V['tr_match'] = V['sin_match'] = same_graph
def wavef(q):
    if q.v: e = q.v['fn'][0]['e']; c = compile(e, 'e', 'eval'); return lambda x: eval(c, {'sin': math.sin, 'cos': math.cos, 'x': x})
    P = parse(q.m.split('=', 1)[1].strip()); return lambda x: float(ev(P, {'x': x}))
def wav(q):
    f = wavef(q); ys = [f(math.pi * j / 24) for j in range(97)]; hi, lo = max(ys), min(ys); t = q.en
    if 'amplitude' in t: return snap((hi - lo) / 2)
    if 'maximum' in t: return snap(hi)
    if 'minimum' in t: return snap(lo)
    if 'midline' in t: return snap((hi + lo) / 2)
    xs = [0.13, 0.9, 2.2, 3.7]
    for p in (Fr(1, 4), Fr(1, 3), Fr(1, 2), Fr(2, 3), Fr(1), Fr(4, 3), Fr(2), Fr(3), Fr(4)):
        if all(abs(f(x + float(p) * math.pi) - f(x)) < 1e-9 for x in xs): return float(p) * math.pi
    raise AssertionError('davr')
V['sin_par'] = V['sin_read'] = wav
@v
def id_simp(q):
    P = parse(q.m); return lambda o: all(close(ev(P, {'x': z, 'θ': z, 't': z}), ev(parse(o.strip('~')), {'x': z, 'θ': z, 't': z}), 1e-9) for z in (0.4, 1.1, 2.3, 4.0))
@v
def dbl(q):
    qd = re.search(r'quadrant (\w+)', q.en).group(1); f = re.search(r'\\(sin|cos) \\theta = (.*?)~', q.en); t = acute(f.group(1), float(val(f.group(2))))
    if qd == 'II' and f.group(1) == 'sin': t = math.pi - t
    assert quadr(t) == qd; g = re.search(r'\\(sin|cos) 2\\theta', q.en).group(1); return fr_(F6(g, 2 * t))
@v
def cos_law(q): a, b, g = [float(x) for x in q.n[:3]]; return math.hypot(b - a * math.cos(R(g)), a * math.sin(R(g)))
@v
def sin_law(q): A, B, a = [float(x) for x in q.n[:3]]; assert A + B < 180; h = a / math.sin(R(A)); return h * math.sin(R(B))
def trig_eq(q):
    l, r = q.m.split('='); lx, rx = parse(l.strip()), parse(r.strip()); s = []
    for d in range(0, 360, 1):
        try:
            if close(ev(lx, {'x': R(d)}), ev(rx, {'x': R(d)}), 1e-9): s.append(d)
        except TexErr: pass
    f = lambda x: float(ev(lx, {'x': x})) - float(ev(rx, {'x': x})); ch = 0; p = None  # ishora almashishlari: hisobdan qolgan ildiz yo'qligi
    for j in range(360):
        x = R(j + 0.37)
        try: y = f(x)
        except TexErr: p = None; continue
        if p is not None and p * y < 0 and abs(p - y) < 2: ch += 1
        p = y
    assert ch <= len(s), (q.m, s, ch)
    return [R(d) for d in s] if 'radians' in q.en else [Fr(d) for d in s]
V['te_basic'] = V['te_lin'] = V['te_quad'] = trig_eq
