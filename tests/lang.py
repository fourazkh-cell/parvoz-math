"""Ikki til to'liqligi. Hamma L('uz','en') va T('uz','en') juftliklarini koddan ajratib tekshiradi.
python tests/lang.py [--dump fayl.js]"""
import re, sys, glob, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = sorted(glob.glob(ROOT + '/js/**/*.js', recursive=True))

def skip_str(s, i):
    """satr/shablon oxiridan keyingi indeks (shablon ichidagi ${...} ham hisobga olinadi)"""
    q = s[i]; i += 1
    while s[i] != q:
        if s[i] == '\\': i += 2; continue
        if q == '`' and s.startswith('${', i): i = skip_expr(s, i + 2, '}') + 1; continue
        i += 1
    return i + 1
def skip_expr(s, i, end):
    d = 0
    while True:
        c = s[i]
        if c in '\'"`': i = skip_str(s, i); continue
        if s.startswith('//', i): i = s.index('\n', i); continue
        if s.startswith('/*', i): i = s.index('*/', i) + 2; continue
        if c == '/' and re.search(r'[(,=:!&|?{};\[]\s*$', s[max(0, i - 20):i]):   # regex literal
            i += 1; cls = False
            while cls or s[i] != '/':
                if s[i] == '\\': i += 1
                elif s[i] == '[': cls = True
                elif s[i] == ']': cls = False
                i += 1
            i += 1; continue
        if d == 0 and c in end: return i
        if c in '([{': d += 1
        if c in ')]}': d -= 1
        i += 1
def pairs(s):
    for m in re.finditer(r'(?<![\w$.])(?:U\.|KM\.|K\.)?(L|T|both2)\(', s):
        i = m.end(); a = []
        try:
            while True:
                j = skip_expr(s, i, ',)'); a.append(s[i:j].strip()); i = j + 1
                if s[j] == ')': break
        except (IndexError, ValueError): a.append('!!')
        yield s.count('\n', 0, m.start()) + 1, m.group(1), a
def lits(e):  # ifodadagi ko'rinadigan matn
    return e
def shape(e):
    """son, formula va o'zgaruvchilar to'plami ikkala tilda bir xil bo'lsin"""
    f = sorted(re.findall(r'~([^~]*)~', e)); return f
UZ = re.compile(r"(?<![\w'])(va|yoki|uchun|emas|bilan|qancha|necha|nechta|top|toping|teng|son|sonni|javob|qo'sh|ayir|ko'paytir|bo'l|kerak|bo'ladi|yangi|qaysi)(?![\w'])", re.I)
EN = re.compile(r"(?<![\w'])(the|and|of|times|is|are|you|your|with|what|how|many|find|write|this|that|to|for)(?![\w'])", re.I)
bad = 0; n = 0; dump = []
for f in FILES:
    s = open(f, encoding='utf8').read(); rel = os.path.relpath(f, ROOT).replace('\\', '/')
    for ln, k, a in pairs(s):
        if '/content/' in rel and k == 'T': continue        # T = String.raw
        if len(a) < 2: 
            if a and re.search(r'[A-Za-z]{3}', re.sub(r'\$\{.*\}|\\\\\w+', '', a[0])) and a[0][0] in '"\'`': bad += 1; print('BITTA TIL', rel, ln, a[0][:100])
            continue
        if a[0][:1] not in '"\'`' and a[1][:1] not in '"\'`': continue   # o'zgaruvchilar
        n += 1; u, e = a[0], a[1]; dump.append((rel, ln, u, e))
        cu, ce = [re.sub(r'\$\{.*?\}|~[^~]*~|\\text\{.*?\}', ' ', x) for x in (u, e)]
        p = []
        for x, nm in ((u, 'uz'), (e, 'en')):
            if len(x.strip('\'"`').strip()) == 0: p.append(nm + " bo'sh")
        wu, we = re.sub(r'\([^)]*\)|"[^"]*"|«[^»]*»|\*\*', ' ', cu[1:-1]), re.sub(r'\*\*', '', ce[1:-1])
        if len(EN.findall(wu)) >= 2 and len(UZ.findall(wu)) == 0: p.append('uz matn inglizcha?')
        if UZ.search(re.sub(r'\btop\b', '', we)) and not EN.search(we): p.append("en matn o'zbekcha?")
        if re.search(r"\w*[og]'\w", ce[1:-1].replace("so'm", '')): p.append("en ichida o' g'")
        if p: bad += 1; print('; '.join(p), '|', rel, ln, u[:90], '||', e[:90])
        a1, b1 = re.findall(r'~([^~]*)~', u), re.findall(r'~([^~]*)~', e)
        if sorted(a1) != sorted(b1) and '--math' in sys.argv: print('FORMULA FARQI', rel, ln, [x for x in a1 if x not in b1][:4], [x for x in b1 if x not in a1][:4])
if '--dump' in sys.argv:
    with open(sys.argv[sys.argv.index('--dump') + 1], 'w', encoding='utf8') as o:
        for rel, ln, u, e in dump: o.write(f'{rel}:{ln}\t{u}\t{e}\n')
print(f'{n} juftlik, {bad} muammo'); sys.exit(bad > 0)
