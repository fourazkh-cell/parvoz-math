"""7-sayyora tekshiruvchilari"""
import math, re, itertools, io, contextlib, datetime
from fractions import Fraction as Fr
from texeval import *
V = {}
def v(f): V[f.__name__] = f; return f
def st(t): return frozenset() if 'varnothing' in t else frozenset(int(x) for x in re.findall(r'-?\d+', t))
def defs(m): return {k: st(b) for k, b in re.findall(r'([ABC]) = \\\{(.*?)\\\}', m)}
@v
def set_ops(q):
    d = defs(q.m); e = q.m.split('[4pt]')[1].split('=')[0]; e = e.replace('\\cup', '|').replace('\\cap', '&').replace('\\setminus', '-'); r = eval(e, dict(d)); return lambda o: st(o) == r
@v
def set_in(q):
    A = defs(q.m)['A']; e = q.m.split('[4pt]')[1]
    if 'subseteq' in e: r = st(e.split('\\subseteq')[0]) <= A
    else: x = int(re.search(r'-?\d+', e).group(0)); r = (x in A) if '\\in ' in e else x not in A
    return str(r)
@v
def set_sub(q): A = sorted(defs(q.m)['A']); return Fr(sum(1 for k in range(len(A) + 1) for _ in itertools.combinations(A, k)))
@v
def venn_n(q):
    n = [int(x) for x in q.n]
    if 'at least one?' in q.en: A = set(range(n[0])); B = set(range(n[0] - n[2], n[0] - n[2] + n[1])); assert len(A & B) == n[2] and all(x in ('?', y) for x, y in zip(q.v['n'], [len(A - B), len(A & B), len(B - A)])); return Fr(len(A | B))
    if 'neither' in q.en: N, a, b, i = n; A = set(range(a)); B = set(range(a - i, a - i + b)); return Fr(len(set(range(N)) - A - B))
    a, b, u = n; r = [i for i in range(min(a, b) + 1) if len(set(range(a)) | set(range(a - i, a - i + b))) == u]; assert len(r) == 1; return Fr(r[0])
@v
def count_mul(q):
    n = [int(x) for x in q.n]
    if 'outfits' in q.en: return Fr(math.prod(n))
    if 'password' in q.en: return Fr(len(range(n[1])) ** n[0])
    if 'books' in q.en: return Fr(sum(1 for _ in itertools.permutations(range(n[0]))))
    return Fr(sum(1 for _ in itertools.permutations(range(n[0]), 3)))
def lg(t):
    """mantiqiy TeX -> python (-> eng past ustuvorlik)"""
    t = t.strip('~ ').replace('\\wedge', ' and ').replace('\\vee', ' or ').replace('\\neg', ' not ')
    def imp(s):
        d = 0
        for i in range(len(s)):
            if s[i] == '(': d += 1
            elif s[i] == ')': d -= 1
            elif d == 0 and s.startswith('\\to', i): return f'((not ({imp(s[:i])})) or ({imp(s[i + 3:])}))'
        out = ''; i = 0
        while i < len(s):
            if s[i] == '(':
                d = 1; j = i + 1
                while d: d += (s[j] == '(') - (s[j] == ')'); j += 1
                out += '(' + imp(s[i + 1:j - 1]) + ')'; i = j
            else: out += s[i]; i += 1
        return out
    return compile(imp(t).strip(), 'l', 'eval')
@v
def logic_eval(q): a, b = q.m.split('\\\\[4pt]'); env = {k: x == 'T' for k, x in re.findall(r'([PQR]) = \\text\{([TF])\}', a)}; return str(bool(eval(lg(b), env)))
def runpy(t):
    f = io.StringIO()
    with contextlib.redirect_stdout(f): exec(t, {})
    return f.getvalue().strip()
@v
def logic_code(q): return runpy(q.v['t'])
def ineq_fn(t):
    parts = re.split(r' (and|or) ', t); fs = []
    for p in parts[::2]:
        m = re.search(r'x (\\ge|\\le|\\ne|>|<|=) (-?\d+)', p); fs.append((m.group(1), int(m.group(2))))
    op = {'\\ge': lambda x, a: x >= a, '\\le': lambda x, a: x <= a, '\\ne': lambda x, a: x != a, '>': lambda x, a: x > a, '<': lambda x, a: x < a, '=': lambda x, a: x == a}
    return lambda x: (all if len(parts) == 1 or parts[1] == 'and' else any)(op[s](x, a) for s, a in fs)
@v
def logic_neg(q):
    f = ineq_fn(q.m or q.en.split(':', 1)[1]); xs = [i / 2 for i in range(-60, 80)]; return lambda o: all(ineq_fn(o)(x) != f(x) for x in xs)
def table(t, vs): c = lg(t); return [bool(eval(c, dict(zip(vs, p)))) for p in itertools.product([True, False], repeat=len(vs))]
@v
def tt_count(q): return Fr(sum(table(q.m, 'PQ')))
@v
def demorgan(q): vs = [p for p in ('PQ', 'AB', 'RS', 'XY') if p[0] in re.sub(r'\\\w+', '', q.m)][0]; t = table(q.m, vs); return lambda o: table(o, vs) == t
def bv(m): return int(re.search(r'mathtt\{([01]+)\}', m).group(1), 2)
@v
def bin_dec(q): return Fr(bv(q.m))
@v
def bin_place(q): k = int(q.n[0]); return Fr(2 ** k) if 'bits' in q.en else Fr(int('1' + '0' * (k - 1), 2))
@v
def dec_bin(q): assert int(q.n[0]) < 2 ** q.a['n']; return Fr(q.n[0])
@v
def bin_add(q): a, b = [int(x, 2) for x in re.findall(r'mathtt\{([01]+)\}', q.m)]; assert a + b < 2 ** q.a['n']; return Fr(a + b)
def hv(m): return int(re.search(r'mathtt\{([0-9A-F]+)\}', m).group(1), 16)
@v
def hex_dec(q): return Fr(hv(q.m))
@v
def dec_hex(q): return lambda o: hv(o) == int(q.m)
@v
def hex_bin(q): assert hv(q.m) < 2 ** q.a['n']; return Fr(hv(q.m))
@v
def mod_basic(q): return Fr(int(runpy(q.v['t']))) if q.v else (lambda a, m: Fr(a - m * (a // m)))(*[int(x) for x in re.findall(r'\d+', q.m)])
@v
def mod_clock(q):
    if 'clock' in q.en: h, _, d = [int(x) for x in q.n]; return Fr((datetime.datetime(2025, 1, 1, h) + datetime.timedelta(hours=d)).hour)
    s = re.search(r'Today is (\w+)', q.en).group(1); d0 = next(datetime.date(2025, 1, i) for i in range(1, 8) if datetime.date(2025, 1, i).strftime('%A') == s); return (d0 + datetime.timedelta(days=int(q.n[0]))).strftime('%A')
@v
def div_mod(q): k = 60 if 'minutes' in q.en else 7 if 'days' in q.en else 12; a = int(q.n[0]); return [Fr(a // k), Fr(a % k)]
