/* 1-sayyora: Merkuriy — Arithmetic */
(function () {
  'use strict';
  const { L, R, G, A, F, n, usd, fr, ft, mx, fsrc, fadd, fsub, fmul, fdiv, fval, gcd, lcm, rd, primes, factorize, divisors, lesson, planet } = window.KM;
  const S = (...a) => a.map((x) => (Array.isArray(x) ? L(x[0], x[1]) : x));

  planet(1, { t: L('Merkuriy', 'Mercury'), sub: L('Arifmetika', 'Arithmetic'), color: '#A9BBC8',
    fact: L("Merkuriy Quyosh atrofini atigi 88 kunda aylanib chiqadi: Quyosh tizimidagi eng tez sayyora.", 'Mercury circles the Sun in just 88 days: the fastest planet in the solar system.'),
    boss: L('Qoldiq', 'The Remainder') });

  /* ---- a1: sonlar va xona qiymati ---- */
  const PV = [L('birlik', 'ones'), L("o'nlik", 'tens'), L('yuzlik', 'hundreds'), L('minglik', 'thousands'), L("o'n minglik", 'ten thousands')];
  G('pv_digit', (r, lv) => {
    const k = [3, 4, 5][lv - 1]; const ds = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, k);
    const N = +ds.join(''); const p = r.int(1, k - 1); const d = ds[k - 1 - p]; const v = d * 10 ** p;
    return { q: L(`~${n(N)}~ sonida ~${d}~ raqamining qiymati nechaga teng?`, `In the number ~${n(N)}~, what is the value of the digit ~${d}~?`),
      v: { k: 'pv', n: N }, a: A.num(v),
      h: L("Raqam o'ngdan nechanchi o'rinda turibdi? Birlik, o'nlik, yuzlik deb sana.", 'Which place is the digit in, counting from the right? Ones, tens, hundreds…'),
      s: S([`~${d}~ raqami **${PV[p].uz}** xonasida turibdi.`, `The digit ~${d}~ is in the **${PV[p].en}** place.`], [`Demak, qiymati: ~${d} \\times ${n(10 ** p)} = ${n(v)}~`, `So its value is ~${d} \\times ${n(10 ** p)} = ${n(v)}~`]),
      e: [[d, L("Bu raqamning o'zi. Savol uning **qiymatini** so'rayapti: o'rniga qarab u o'nlik, yuzlik bo'lishi mumkin.", 'That is the digit itself. The question asks for its **value**, which depends on its place.')]] };
  });
  G('pv_build', (r, lv) => {
    const k = [3, 4, 5][lv - 1]; const ds = Array.from({ length: k }, (_, i) => (i === 0 ? r.int(1, 9) : r.int(0, 9))); if (lv > 1) ds[r.int(1, k - 1)] = 0;
    const N = +ds.join(''); const parts = ds.map((d, i) => [d, k - 1 - i]).filter((x) => x[0]);
    if (parts.length < 2) { ds[k - 1] = 4; parts.push([4, 0]); } const M = +ds.join('');
    return { q: L(`Bu qaysi son: ${parts.map(([d, p]) => `~${d}~ ta ${PV[p].uz}`).join(', ')}?`, `Which number is this: ${parts.map(([d, p]) => `~${d}~ ${d === 1 ? PV[p].en.replace(/s$/, '') : PV[p].en}`).join(', ')}?`),
      a: A.num(M), h: L("Tilga olinmagan xonaga ~0~ qo'yishni unutma.", 'Put a ~0~ in any place that is not mentioned.'),
      s: S([`Qo'shamiz: ~${parts.map(([d, p]) => n(d * 10 ** p)).join(' + ')} = ${n(M)}~`, `Add them up: ~${parts.map(([d, p]) => n(d * 10 ** p)).join(' + ')} = ${n(M)}~`]),
      e: [[+parts.map((x) => x[0]).join(''), L("Bo'sh xonaga ~0~ qo'yish esdan chiqdi.", 'You left out the ~0~ for an empty place.')]] };
  });
  G('pv_order', (r, lv) => {
    const k = [2, 3, 4][lv - 1]; const base = r.int(10 ** (k - 1), 10 ** k - 1); const set = new Set([base]);
    while (set.size < 4) { const x = lv === 1 ? r.int(10, 99) : r.pick([base + r.int(-90, 90), +String(base).split('').reverse().join(''), r.int(10 ** (k - 1), 10 ** k - 1)]); if (x >= 10 ** (k - 1) && x < 10 ** k) set.add(x); }
    return { q: L('Kichigidan kattasiga qarab tartibla.', 'Put these in order, smallest to largest.'), a: A.order(r, [...set].map((x) => [`~${n(x)}~`, x])),
      h: L("Eng chapdagi raqamdan boshla. Teng bo'lsa, keyingisiga o't.", 'Start with the leftmost digit. If those tie, move to the next one.'),
      s: S([`To'g'ri tartib: ~${[...set].sort((a, b) => a - b).map(n).join(' < ')}~`, `Correct order: ~${[...set].sort((a, b) => a - b).map(n).join(' < ')}~`]) };
  });
  lesson('a1', { t: L('Sonlar va xona qiymati', 'Numbers and place value'), why: L("Pul, ko'rishlar soni, kompyuter xotirasi: hammasi raqamning turgan o'rniga bog'liq.", 'Money, view counts, computer memory: it all depends on where a digit stands.'),
    terms: [['digit', 'raqam', "~0~ dan ~9~ gacha belgilar", 'one of the symbols ~0~ to ~9~'], ['place value', 'xona qiymati', "raqamning o'rniga qarab qiymati", 'what a digit is worth in its position'], ['greater than', 'katta', '~5 > 3~', '~5 > 3~'], ['less than', 'kichik', '~3 < 5~', '~3 < 5~']],
    idea: [
      { x: L("Sonda har raqamning **o'rni** muhim. ~352~ bu ~3~ ta yuzlik, ~5~ ta o'nlik va ~2~ ta birlik. Tugmalarni bosib ko'r.", 'In a number, a digit\'s **place** matters. ~352~ means ~3~ hundreds, ~5~ tens and ~2~ ones. Try the buttons.'), v: { k: 'pv', n: 352, drag: 1 }, q: ['pv_digit', 1] },
      { x: L("Biror xona bo'sh bo'lsa, o'rnini ~0~ egallaydi: ~407~ da o'nlik yo'q.", 'If a place is empty, ~0~ holds the spot: ~407~ has no tens.'), v: { k: 'pv', n: 407, drag: 1 }, q: ['pv_build', 2] },
      { x: L("Son o'qida (number line) o'ngdagi son doim **katta**. Kemani surib ko'r.", 'On a number line, the number further right is always **greater**. Drag the ship.'), v: { k: 'nl', min: 0, max: 20, step: 1, drag: 7 }, q: ['pv_order', 1] }],
    ex: [['pv_digit', 2]], g: ['pv_digit', 'pv_build', 'pv_order'], key: 1 });

  /* ---- a2: qo'shish va ayirish ---- */
  const noCarry = (a, b) => { let o = '', x = String(a), y = String(b); const m = Math.max(x.length, y.length); x = x.padStart(m, '0'); y = y.padStart(m, '0'); for (let i = 0; i < m; i++) o += (+x[i] + +y[i]) % 10; return +o; };
  const smallFromBig = (a, b) => { let o = '', x = String(a), y = String(b).padStart(x.length, '0'); for (let i = 0; i < x.length; i++) o += Math.abs(+x[i] - +y[i]); return +o; };
  const split = (b) => { const s = String(b); return s.split('').map((d, i) => +d * 10 ** (s.length - 1 - i)).filter((x) => x); };
  G('add', (r, lv) => {
    let a, b; if (lv === 1) { a = r.int(11, 60); b = r.int(3, 39); } else if (lv === 2) { a = r.int(25, 89); b = r.int(16, 89); } else { a = r.int(145, 899); b = r.int(56, 899); }
    const ps = split(b); let cur = a; const st = ps.map((p) => { const t = `~${n(cur)} + ${n(p)} = ${n(cur + p)}~`; cur += p; return L(t); });
    return { q: L('Hisobla.', 'Calculate.'), m: `${a} + ${b}`, v: { k: 'col', a, b, op: '+' }, a: A.num(a + b),
      h: b < 10 ? ((a % 10) + b > 10 ? L(`Avval ~${10 - (a % 10)}~ qo'shib ~${a + 10 - (a % 10)}~ ga yet, keyin yana ~${b - 10 + (a % 10)}~ qo'sh.`, `First add ~${10 - (a % 10)}~ to reach ~${a + 10 - (a % 10)}~, then add ~${b - 10 + (a % 10)}~ more.`) : L(`Birliklarni qo'sh: ~${a % 10} + ${b}~.`, `Add the ones: ~${a % 10} + ${b}~.`)) : L(`~${b}~ ni bo'laklab qo'sh: avval ~${ps[0]}~, keyin qolganini.`, `Add ~${b}~ in pieces: first ~${ps[0]}~, then the rest.`), s: st,
      e: [[noCarry(a, b), L("Dilda qolgan ~1~ ni qo'shish esdan chiqqanga o'xshaydi.", 'It looks like you forgot to carry the ~1~.')]] };
  });
  G('sub', (r, lv) => {
    let a, b; if (lv === 1) { a = r.int(20, 60); b = r.int(3, 15); } else if (lv === 2) { a = r.int(41, 98); b = r.int(12, a - 8); } else { a = r.int(302, 995); b = r.int(58, a - 40); }
    const ps = split(b); let cur = a; const st = ps.map((p) => { const t = `~${n(cur)} - ${n(p)} = ${n(cur - p)}~`; cur -= p; return L(t); });
    return { q: L('Hisobla.', 'Calculate.'), m: `${a} - ${b}`, v: { k: 'col', a, b, op: '-' }, a: A.num(a - b),
      h: b < 10 ? (a % 10 < b ? L(`Avval ~${a % 10}~ ni ayirib ~${a - (a % 10)}~ ga tush, keyin yana ~${b - (a % 10)}~ ni ayir.`, `First take away ~${a % 10}~ to reach ~${a - (a % 10)}~, then take away ~${b - (a % 10)}~ more.`) : L(`Faqat birliklar o'zgaradi: ~${a % 10} - ${b}~.`, `Only the ones change: ~${a % 10} - ${b}~.`)) : L(`Bo'laklab ayir: avval ~${ps[0]}~, keyin qolganini.`, `Subtract in pieces: first ~${ps[0]}~, then the rest.`), s: st.concat(S([`Tekshiramiz: ~${a - b} + ${b} = ${a}~`, `Check: ~${a - b} + ${b} = ${a}~`])),
      e: [[smallFromBig(a, b), L("Har xonada kattasidan kichigini ayirib yubording. Yetmasa, qo'shni xonadan ~10~ qarz olinadi.", 'You subtracted the smaller digit from the bigger in each column. When there is not enough, borrow ~10~ from the next place.')], [a + b, L("Bu yerda qo'shish emas, ayirish kerak.", 'This one is subtraction, not addition.')]] };
  });
  G('addsub_word', (r, lv) => {
    const a = r.int(12, 60) * [1, 5, 25][lv - 1], b = r.int(5, 40) * [1, 5, 25][lv - 1]; const t = r.int(0, 2);
    if (t === 0) return { q: L(`YouTube videong dushanba kuni ~${n(a)}~ marta, seshanba kuni ~${n(b)}~ marta ko'rildi. Jami necha marta?`, `Your YouTube video got ~${n(a)}~ views on Monday and ~${n(b)}~ views on Tuesday. How many views in total?`), a: A.num(a + b), h: L("\"Jami\" degani qo'shish kerak degani.", '"In total" means you add.'), s: S([`~${n(a)} + ${n(b)} = ${n(a + b)}~`, `~${n(a)} + ${n(b)} = ${n(a + b)}~`]), e: [[Math.abs(a - b), L("\"Jami\" so'zi qo'shishni bildiradi.", 'The words "in total" mean addition.')]] };
    const T = a + b;
    if (t === 1) return { q: L(`Hamyoningda ~\\$${n(T)}~ bor edi. Kitoblarga ~\\$${n(b)}~ sarflading. Necha dollar qoldi?`, `You had ~\\$${n(T)}~ and spent ~\\$${n(b)}~ on books. How many dollars are left?`), a: A.num(T - b), h: L('Sarflangan pul ayiriladi.', 'Money spent is subtracted.'), s: S([`~${n(T)} - ${n(b)} = ${n(T - b)}~`, `~${n(T)} - ${n(b)} = ${n(T - b)}~`]), e: [[T + b, L("Pul sarflanganda kamayadi, ko'paymaydi.", 'Spending makes money go down, not up.')]] };
    return { q: L(`Kanalingda ~${n(b)}~ ta obunachi bor. Maqsad: ~${n(T)}~ ta. Yana nechta obunachi kerak?`, `Your channel has ~${n(b)}~ subscribers. The goal is ~${n(T)}~. How many more do you need?`), a: A.num(T - b), h: L('"Yana nechta kerak" degani ikki son orasidagi farq.', '"How many more" is the difference between the two numbers.'), s: S([`~${n(T)} - ${n(b)} = ${n(T - b)}~`, `~${n(T)} - ${n(b)} = ${n(T - b)}~`]), e: [[T + b, L("Farqni topish uchun qo'shish emas, ayirish kerak.", 'To find a difference, subtract instead of adding.')]] };
  });
  lesson('a2', { t: L("Qo'shish va ayirish", 'Addition and subtraction'), why: L("Hamyondagi pulni ham, o'yindagi ballni ham shu ikki amal boshqaradi.", 'These two operations run your wallet and every game score.'),
    terms: [['sum', "yig'indi", "qo'shish natijasi", 'the result of adding'], ['difference', 'ayirma', 'ayirish natijasi', 'the result of subtracting'], ['add', "qo'shish", '~2 + 3~', '~2 + 3~'], ['subtract', 'ayirish', '~5 - 3~', '~5 - 3~']],
    idea: [
      { x: L("Qo'shish: son o'qida **o'ngga** sakrash. ~8 + 5~: avval ~10~ ga yet, keyin yana ~3~.", 'Adding is a jump to the **right**. For ~8 + 5~, first reach ~10~, then ~3~ more.'), v: { k: 'nl', min: 0, max: 20, step: 1, jump: [[8, 10, '+2'], [10, 13, '+3']] }, q: ['add', 1] },
      { x: L("Ustun qilib qo'shganda birliklar ~10~ dan oshsa, bitta o'nlik chapga o'tadi. Tugma bilan qadamma-qadam ko'r.", 'In column addition, when the ones pass ~10~, one ten moves left. Step through it.'), v: { k: 'col', a: 47, b: 38, op: '+', play: 1 }, q: ['add', 2] },
      { x: L("Ayirishda birlik yetmasa, qo'shni o'nlikdan ~10~ **qarz olinadi** (borrow).", 'In subtraction, if there are not enough ones, you **borrow** ~10~ from the tens.'), v: { k: 'col', a: 52, b: 27, op: '-', play: 1 }, q: ['sub', 2] }],
    ex: [['add', 3], ['sub', 3]], g: ['add', 'sub', 'addsub_word'], key: 1 });

  /* ---- a3: ko'paytirish ---- */
  G('mul_tab', (r, lv) => {
    const a = lv === 1 ? r.int(2, 5) : r.int(3, 9), b = lv === 1 ? r.int(2, 9) : r.int(4, 12), c = a * b;
    if (lv === 3) return { q: L("Tushib qolgan sonni top.", 'Find the missing number.'), m: `${a} \\times \\square = ${c}`, a: A.num(b), h: L(`~${a}~ ni nechaga ko'paytirsa, ~${c}~ chiqadi?`, `What times ~${a}~ gives ~${c}~?`), s: S([`~${a} \\times ${b} = ${c}~, demak javob ~${b}~.`, `~${a} \\times ${b} = ${c}~, so the answer is ~${b}~.`]), e: [[c - a, L("Bu yerda ayirish emas, ko'paytirish: nechta ~" + a + "~ kerakligini top.", 'This is multiplication, not subtraction: count how many ~' + a + '~s you need.')]] };
    return { q: L('Hisobla.', 'Calculate.'), m: `${a} \\times ${b}`, v: { k: 'arr', ask: 1, r: a, c: b }, a: A.num(c), h: L(`~${a}~ qator, har birida ~${b}~ tadan. Jami nechta?`, `~${a}~ rows with ~${b}~ in each. How many in all?`),
      s: S([`${b > 2 ? `~${a} \\times ${b - 1} = ${a * (b - 1)}~, yana bitta ~${a}~ qo'shamiz: ` : ''}~${a} \\times ${b} = ${c}~`, `${b > 2 ? `~${a} \\times ${b - 1} = ${a * (b - 1)}~, add one more ~${a}~: ` : ''}~${a} \\times ${b} = ${c}~`]),
      e: [[a + b, L("Bu yig'indi. ~\\times~ belgisi ko'paytirishni bildiradi.", 'That is the sum. The sign ~\\times~ means multiply.')], [c - a, L("Bitta ~" + a + "~ kam sanalgan.", 'You counted one ~' + a + '~ too few.')], [c + a, L("Bitta ~" + a + "~ ortiq sanalgan.", 'You counted one ~' + a + '~ too many.')]] };
  });
  G('mul_big', (r, lv) => {
    const a = lv === 1 ? r.int(12, 49) : lv === 2 ? r.int(23, 99) : r.int(21, 89), b = lv === 1 ? r.int(2, 5) : lv === 2 ? r.int(4, 9) : r.int(12, 48);
    const [p, q] = lv < 3 ? [Math.floor(a / 10) * 10, a % 10] : [Math.floor(b / 10) * 10, b % 10];
    if (q === 0) return KM_again(r, lv, 'mul_big');
    const s = lv < 3 ? S([`~${a}~ ni bo'laklaymiz: ~${a} = ${p} + ${q}~`, `Split ~${a}~: ~${a} = ${p} + ${q}~`], [`~${p} \\times ${b} = ${p * b}~ va ~${q} \\times ${b} = ${q * b}~`, `~${p} \\times ${b} = ${p * b}~ and ~${q} \\times ${b} = ${q * b}~`], [`~${p * b} + ${q * b} = ${a * b}~`, `~${p * b} + ${q * b} = ${a * b}~`])
      : S([`~${b}~ ni bo'laklaymiz: ~${b} = ${p} + ${q}~`, `Split ~${b}~: ~${b} = ${p} + ${q}~`], [`~${a} \\times ${p} = ${a * p}~ va ~${a} \\times ${q} = ${a * q}~`, `~${a} \\times ${p} = ${a * p}~ and ~${a} \\times ${q} = ${a * q}~`], [`~${a * p} + ${a * q} = ${a * b}~`, `~${a * p} + ${a * q} = ${a * b}~`]);
    return { q: L('Hisobla.', 'Calculate.'), m: `${a} \\times ${b}`, a: A.num(a * b), h: L("Bir sonni o'nlik va birlikka ajrat, har birini ko'paytir, keyin qo'sh.", 'Split one number into tens and ones, multiply each part, then add.'), s,
      e: [[lv < 3 ? p / 10 * b + q * b : a * (p / 10) + a * q, L("O'nliklarni birlikdek ko'paytirding: ~" + p + "~ ni ~" + p / 10 + "~ deb olding.", 'You treated the tens as ones: you used ~' + p / 10 + '~ instead of ~' + p + '~.')], [p * (lv < 3 ? b : a), L("Birliklar ko'paytmasini qo'shish esdan chiqdi.", 'You forgot to add the ones part.')]] };
  });
  const KM_again = (r, lv, id) => window.KM.gens[id].fn(r, lv);
  G('mul_word', (r, lv) => {
    const t = r.int(0, 2), a = r.int(3, [6, 9, 14][lv - 1]), b = r.int(3, 9) * [1, 5, 10][lv - 1], c = a * b;
    const Q = [L(`Nyu-York metrosida bitta yo'l ~\\$${a}~ deb olaylik. ~${b}~ marta yurish necha dollar?`, `Say one New York subway ride costs ~\\$${a}~. How many dollars do ~${b}~ rides cost?`),
      L(`Har kuni ~${b}~ ta inglizcha so'z yodlaysan. ~${a}~ kunda nechta bo'ladi?`, `You learn ~${b}~ English words every day. How many is that in ~${a}~ days?`),
      L(`Bir qutida ~${b}~ ta qalam bor. ~${a}~ ta qutida nechta qalam bor?`, `One box holds ~${b}~ pencils. How many pencils are in ~${a}~ boxes?`)][t];
    return { q: Q, a: A.num(c), h: L("Bir xil guruhlar takrorlansa, ko'paytiramiz.", 'When equal groups repeat, we multiply.'), s: S([`~${a} \\times ${b} = ${n(c)}~`, `~${a} \\times ${b} = ${n(c)}~`]), e: [[a + b, L("Bir xil guruhlar takrorlanyapti, shuning uchun qo'shish emas, ko'paytirish kerak.", 'Equal groups are repeating, so multiply instead of adding.')]] };
  });
  lesson('a3', { t: L("Ko'paytirish", 'Multiplication'), why: L("Ko'paytirish: bir xil sonni qayta-qayta qo'shishning tez yo'li. Dasturdagi sikllar ham shunday ishlaydi.", 'Multiplication is a fast way to add the same number again and again, just like a loop in code.'),
    terms: [['multiply', "ko'paytirish", '~3 \\times 4~', '~3 \\times 4~'], ['product', "ko'paytma", "ko'paytirish natijasi", 'the result of multiplying'], ['factor', "ko'paytuvchi", "ko'paytirilayotgan son", 'a number being multiplied']],
    idea: [
      { x: L("~3 \\times 4~ bu ~3~ qator, har qatorda ~4~ tadan. Burchakni surib, qatorlarni o'zgartir.", '~3 \\times 4~ is ~3~ rows of ~4~. Drag the corner to change the rows.'), v: { k: 'arr', r: 3, c: 4, drag: 1 }, q: ['mul_tab', 1] },
      { x: L("O'rnini almashtirsa ham natija o'zgarmaydi: ~3 \\times 7 = 7 \\times 3~. Shuning uchun jadvalning yarmini yodlash yetadi.", 'Swapping the numbers changes nothing: ~3 \\times 7 = 7 \\times 3~. So you only need to learn half of the table.'), v: { k: 'arr', r: 3, c: 7, drag: 1 }, q: ['mul_tab', 2] },
      { x: L("Katta sonni bo'laklab ko'paytir: ~23 \\times 4~ bu ~20 \\times 4~ va ~3 \\times 4~ yig'indisi.", 'Break a big number into parts: ~23 \\times 4~ is ~20 \\times 4~ plus ~3 \\times 4~.'), v: { k: 'am', w: [20, 3], h: [4] }, q: ['mul_big', 1] }],
    ex: [['mul_big', 2], ['mul_big', 3]], g: ['mul_tab', 'mul_big', 'mul_word'], key: 1 });

  /* ---- a4: bo'lish ---- */
  G('div', (r, lv) => {
    const b = lv === 1 ? r.int(2, 5) : r.int(3, 9), q = lv === 1 ? r.int(2, 9) : lv === 2 ? r.int(6, 12) : r.int(13, 89), a = b * q;
    const s = lv < 3 ? S([`~${b} \\times ${q} = ${a}~, demak ~${a} \\div ${b} = ${q}~`, `~${b} \\times ${q} = ${a}~, so ~${a} \\div ${b} = ${q}~`]) : (() => {
      const t = Math.floor(q / 10) * 10, o = q - t; const z = S([`~${b} \\times ${t} = ${b * t}~, qoldi: ~${a} - ${b * t} = ${a - b * t}~`, `~${b} \\times ${t} = ${b * t}~, left over: ~${a} - ${b * t} = ${a - b * t}~`]);
      if (o) z.push(L(`~${a - b * t} \\div ${b} = ${o}~`)); z.push(L(`~${a} \\div ${b} = ${t}${o ? ` + ${o}` : ''} = ${q}~`)); return z; })();
    return { q: L('Hisobla.', 'Calculate.'), m: `${a} \\div ${b}`, a: A.num(q), h: L(`Teskarisini o'yla: ~${b}~ ni nechaga ko'paytirsa, ~${a}~ chiqadi?`, `Think backwards: ~${b}~ times what makes ~${a}~?`), s, e: [[a - b, L("~\\div~ bo'lish belgisi, ayirish emas.", '~\\div~ means divide, not subtract.')]] };
  });
  G('div_rem', (r, lv) => {
    const b = r.int(3, [5, 9, 12][lv - 1]), q = r.int(2, [6, 11, 25][lv - 1]), m = r.int(1, b - 1), a = b * q + m;
    return { q: L(`~${a}~ ni ~${b}~ ga bo'l. Bo'linma va qoldiqni yoz.`, `Divide ~${a}~ by ~${b}~. Give the quotient and the remainder.`), a: A.multi([['q', q, { nm: L("bo'linma", 'quotient') }], ['r', m, { nm: L('qoldiq', 'remainder') }]]),
      h: L(`~${b}~ ga karrali, lekin ~${a}~ dan oshmaydigan eng katta sonni top.`, `Find the biggest multiple of ~${b}~ that does not go past ~${a}~.`),
      s: S([`~${b} \\times ${q} = ${b * q}~, keyingisi ~${b * (q + 1)}~ esa katta.`, `~${b} \\times ${q} = ${b * q}~, and the next one, ~${b * (q + 1)}~, is too big.`], [`Qoldiq: ~${a} - ${b * q} = ${m}~`, `Remainder: ~${a} - ${b * q} = ${m}~`], [`~${a} = ${b} \\times ${q} + ${m}~`, `~${a} = ${b} \\times ${q} + ${m}~`]),
      e: [[`${q - 1};${m + b}`, L("Qoldiq bo'luvchidan kichik bo'lishi kerak. Yana bir marta sig'adi.", 'The remainder must be smaller than the divisor. It fits one more time.')], [`${m};${q}`, L("Bo'linma va qoldiq o'rni almashib qoldi.", 'The quotient and the remainder are swapped.')]] };
  });
  G('div_word', (r, lv) => {
    const b = r.int(3, [5, 8, 12][lv - 1]), q = r.int(4, [9, 15, 30][lv - 1]), t = r.int(0, 2);
    if (t === 2) { const m = r.int(1, b - 1), a = b * q + m; return { q: L(`~${a}~ talaba sayohatga chiqadi. Bitta mashinaga ~${b}~ kishi sig'adi. Hamma ketishi uchun nechta mashina kerak?`, `~${a}~ students go on a trip. One car fits ~${b}~ people. How many cars are needed so that everyone can go?`), a: A.num(q + 1), h: L("Qoldiq qolsa, o'shalarga ham mashina kerak.", 'If some students are left over, they need a car too.'), s: S([`~${a} = ${b} \\times ${q} + ${m}~`, `~${a} = ${b} \\times ${q} + ${m}~`], [`~${q}~ ta mashina to'ladi, ~${m}~ kishi qoladi. Ular uchun yana bitta: ~${q} + 1 = ${q + 1}~`, `~${q}~ cars are full and ~${m}~ people remain. They need one more: ~${q} + 1 = ${q + 1}~`]), e: [[q, L("Qolgan talabalar joyida qolib ketdi. Ularga ham mashina kerak.", 'Some students got left behind. They need a car as well.')]] }; }
    const a = b * q;
    return { q: t ? L(`~${b}~ do'st ~\\$${a}~ lik pitsa hisobini teng bo'lishdi. Har biri necha dollar to'laydi?`, `~${b}~ friends split a ~\\$${a}~ pizza bill equally. How many dollars does each pay?`) : L(`~${a}~ betlik kitobni ~${b}~ kunda teng bo'lib o'qiysan. Kuniga necha bet?`, `You read a book of ~${a}~ pages in ~${b}~ days, the same amount each day. How many pages a day?`), a: A.num(q), h: L("Teng bo'lish: bo'lish amali.", 'Sharing equally means dividing.'), s: S([`~${a} \\div ${b} = ${q}~`, `~${a} \\div ${b} = ${q}~`]), e: [[a * b, L("Ulush butundan katta bo'lolmaydi. Bu yerda bo'lish kerak.", 'A share cannot be bigger than the whole. Divide here.')]] };
  });
  lesson('a4', { t: L("Bo'lish va qoldiq", 'Division and remainders'), why: L("Hisobni do'stlar bilan bo'lishdan tortib, dasturdagi ~\\%~ amaligacha: hammasi bo'lish.", 'From splitting a bill to the ~\\%~ operator in code, it is all division.'),
    terms: [['divide', "bo'lish", '~12 \\div 3~', '~12 \\div 3~'], ['quotient', "bo'linma", "bo'lish natijasi", 'the result of dividing'], ['remainder', 'qoldiq', "teng bo'linmay qolgan qism", 'what is left over'], ['divisor', "bo'luvchi", "bo'layotgan son", 'the number you divide by']],
    idea: [
      { x: L("~12 \\div 3~ savoli: ~12~ ni ~3~ ta teng qatorga tersak, har birida nechta bo'ladi?", '~12 \\div 3~ asks: if ~12~ things go into ~3~ equal rows, how many are in each?'), v: { k: 'arr', r: 3, c: 4 }, q: ['div', 1] },
      { x: L("Bo'lish ko'paytirishning teskarisi. ~56 \\div 7~ ni bilmasang, \"~7~ karra necha ~56~ bo'ladi?\" deb so'ra.", 'Division undoes multiplication. Stuck on ~56 \\div 7~? Ask "~7~ times what is ~56~?"'), v: { k: 'arr', r: 7, c: 8 }, q: ['div', 2] },
      { x: L("Ba'zan teng bo'linmaydi. ~17~ ni ~5~ tadan sakrasak, ~15~ ga yetamiz va ~2~ qoladi. Bu **qoldiq** (remainder).", 'Sometimes it does not divide evenly. Jumping by ~5~ toward ~17~, we reach ~15~ and ~2~ is left: the **remainder**.'), v: { k: 'nl', min: 0, max: 20, step: 1, jump: [[0, 5, '5'], [5, 10, '5'], [10, 15, '5'], [15, 17, '2']] }, q: ['div_rem', 1] }],
    ex: [['div', 3], ['div_rem', 2]], g: ['div', 'div_rem', 'div_word'], key: 1 });

  /* ---- a5: amallar tartibi ---- */
  G('order_ops', (r, lv) => {
    const a = r.int(2, 12), b = r.int(2, 9), c = r.int(2, 9), d = r.int(2, 6); let m, v, s, e = [], h = L("Tartib: qavs, keyin ~\\times~ va ~\\div~, oxirida ~+~ va ~-~.", 'Order: brackets, then ~\\times~ and ~\\div~, and last ~+~ and ~-~.');
    const t = r.int(0, 2);
    if (lv === 1) {
      if (t === 0) { m = `${a} + ${b} \\times ${c}`; v = a + b * c; s = [`~${b} \\times ${c} = ${b * c}~`, `~${a} + ${b * c} = ${v}~`]; e = [[(a + b) * c, 0]]; }
      else if (t === 1) { const x = b * c + a; m = `${x} - ${b} \\times ${c}`; v = a; s = [`~${b} \\times ${c} = ${b * c}~`, `~${x} - ${b * c} = ${v}~`]; e = [[(x - b) * c, 0]]; }
      else { m = `(${a} + ${b}) \\times ${c}`; v = (a + b) * c; s = [`~${a} + ${b} = ${a + b}~`, `~${a + b} \\times ${c} = ${v}~`]; e = [[a + b * c, 1]]; }
    } else if (lv === 2) {
      if (t === 0) { const x = b * c; m = `${a} + ${x} \\div ${b} - ${1}`; v = a + c - 1; s = [`~${x} \\div ${b} = ${c}~`, `~${a} + ${c} - 1 = ${v}~`]; }
      else if (t === 1) { const x = a + b; m = `${c} \\times (${x} - ${b}) + ${d}`; v = c * a + d; s = [`~${x} - ${b} = ${a}~`, `~${c} \\times ${a} = ${c * a}~`, `~${c * a} + ${d} = ${v}~`]; e = [[c * x - b + d, 1]]; }
      else { const x = d * b; m = `${x} \\div ${d} \\times ${c}`; v = b * c; s = [`~${x} \\div ${d} = ${b}~`, `~${b} \\times ${c} = ${v}~`]; if (x % (d * c) === 0) e = [[x / (d * c), 2]]; h = L("~\\times~ va ~\\div~ teng kuchli: chapdan o'ngga qarab bajar.", '~\\times~ and ~\\div~ are equal in rank: work from left to right.'); }
    } else {
      if (t === 0) { const x = (b + d) * c; m = `${a} + ${x} \\div (${b} + ${d}) \\times 2`; v = a + c * 2; s = [`~${b} + ${d} = ${b + d}~`, `~${x} \\div ${b + d} = ${c}~`, `~${c} \\times 2 = ${2 * c}~`, `~${a} + ${2 * c} = ${v}~`]; }
      else if (t === 1) { const x = a + b * c + 5; m = `${x} - (${a} + ${b} \\times ${c})`; v = 5; const k = r.int(2, 9); m = `${x + k} - (${a} + ${b} \\times ${c})`; v = 5 + k; s = [`~${b} \\times ${c} = ${b * c}~`, `~${a} + ${b * c} = ${a + b * c}~`, `~${x + k} - ${a + b * c} = ${v}~`]; e = [[x + k - a + b * c, 1]]; }
      else { const i = r.int(2, 5), o = i + d; m = `${b} \\times [${c} + (${o} - ${i}) \\times 2]`; v = b * (c + d * 2); s = [`~${o} - ${i} = ${d}~`, `~${d} \\times 2 = ${2 * d}~`, `~${c} + ${2 * d} = ${c + 2 * d}~`, `~${b} \\times ${c + 2 * d} = ${v}~`]; e = [[b * (c + d) * 2, 0]]; }
    }
    const EM = [L("Chapdan o'ngga ketaverding. Ko'paytirish qo'shish va ayirishdan **oldin** bajariladi.", 'You went straight from left to right. Multiplication comes **before** adding and subtracting.'), L('Avval qavs ichini hisobla.', 'Work out the brackets first.'), L("~\\div~ va ~\\times~ yonma-yon tursa, chapdan o'ngga qarab bajar.", 'When ~\\div~ and ~\\times~ sit side by side, go from left to right.')];
    return { q: L('Hisobla.', 'Calculate.'), m, a: A.num(v), h, s: s.map((x) => L(x)), e: e.map(([x, k]) => [x, EM[k]]) };
  });
  G('order_first', (r, lv) => {
    const a = r.int(2, 20), b = r.int(2, 9), c = r.int(2, 9), d = r.int(2, 9); const T = r.int(0, 2);
    const mul = L("Ko'paytirish (~\\times~)", 'Multiplication (~\\times~)'), add = L("Qo'shish (~+~)", 'Addition (~+~)'), sub = L('Ayirish (~-~)', 'Subtraction (~-~)'), div = L("Bo'lish (~\\div~)", 'Division (~\\div~)');
    let m, ok, why;
    if (T === 0) { m = `${a} + ${b} \\times ${c} - ${1 + (d % 3)}`; ok = mul; why = L("Qavs yo'q, shuning uchun ko'paytirish birinchi.", 'There are no brackets, so multiplication goes first.'); }
    else if (T === 1) { m = `${b} \\times (${a} + ${c}) - ${d}`; ok = add; why = L("Qavs ichidagi amal birinchi: bu yerda qo'shish.", 'The operation inside the brackets goes first: here it is addition.'); }
    else { m = `${a + 10} - ${b * c} \\div ${b} + ${d}`; ok = div; why = L("Bo'lish qo'shish va ayirishdan oldin bajariladi.", 'Division comes before addition and subtraction.'); }
    return { q: L('Qaysi amal **birinchi** bajariladi?', 'Which operation do you do **first**?'), m, a: A.choice(r, ok, [mul, add, sub, div].filter((x) => m.includes(x === mul ? '\\times' : x === add ? '+' : x === sub ? '-' : '\\div'))), h: L("Avval qavs, keyin ~\\times~ va ~\\div~.", 'Brackets first, then ~\\times~ and ~\\div~.'), s: [why] };
  });
  lesson('a5', { t: L('Amallar tartibi', 'Order of operations'), why: L("Kompyuter ham ~2 + 3 \\times 4~ ni aynan shu qoida bilan hisoblaydi. Tartib buzilsa, dastur xato javob beradi.", 'A computer works out ~2 + 3 \\times 4~ with exactly this rule. Break the order and the program is wrong.'),
    terms: [['order of operations', 'amallar tartibi', 'avval qavs, keyin ~\\times \\div~, keyin ~+ -~', 'brackets, then ~\\times \\div~, then ~+ -~'], ['brackets / parentheses', 'qavslar', '~( \\; )~', '~( \\; )~']],
    idea: [
      { x: L("Ko'paytirish va bo'lish doim qo'shish va ayirishdan **oldin**: ~2 + 3 \\times 4 = 2 + 12 = 14~.", 'Multiplying and dividing always come **before** adding and subtracting: ~2 + 3 \\times 4 = 2 + 12 = 14~.'), v: { k: 'steps', m: ['2 + \\boxed{3 \\times 4}', '2 + 12', '14'] }, q: ['order_first', 1] },
      { x: L("Qavs (parentheses) hammadan kuchli: ichidagisi birinchi bajariladi. ~(2 + 3) \\times 4 = 20~.", 'Brackets beat everything: do what is inside first. ~(2 + 3) \\times 4 = 20~.'), v: { k: 'steps', m: ['\\boxed{(2 + 3)} \\times 4', '5 \\times 4', '20'] }, q: ['order_ops', 1] },
      { x: L("Teng kuchli amallar (~\\times~ bilan ~\\div~ yoki ~+~ bilan ~-~) **chapdan o'ngga** bajariladi.", 'Operations of equal rank (~\\times~ with ~\\div~, or ~+~ with ~-~) go **left to right**.'), v: { k: 'steps', m: ['\\boxed{24 \\div 4} \\times 3', '6 \\times 3', '18'] }, q: ['order_ops', 2] }],
    ex: [['order_ops', 3]], g: ['order_ops', 'order_first'], key: 1 });

  /* ---- a6: bo'luvchi, karrali, tub ---- */
  G('gcf', (r, lv) => {
    const g = r.int(2, [5, 8, 12][lv - 1]); let x, y; do { x = r.int(1, [4, 6, 8][lv - 1]); y = r.int(2, [5, 7, 9][lv - 1]); } while (x === y || gcd(x, y) !== 1);
    const a = g * x, b = g * y, da = divisors(a), db = divisors(b), com = da.filter((d) => db.includes(d));
    return { q: L(`~${a}~ va ~${b}~ ning eng katta umumiy bo'luvchisini (GCF) top.`, `Find the greatest common factor (GCF) of ~${a}~ and ~${b}~.`), a: A.num(g), h: L("Ikkala sonni ham qoldiqsiz bo'ladigan eng katta sonni qidir.", 'Look for the biggest number that divides both with no remainder.'),
      s: S([`~${a}~ ning bo'luvchilari: ~${da.join(', ')}~`, `Factors of ~${a}~: ~${da.join(', ')}~`], [`~${b}~ ning bo'luvchilari: ~${db.join(', ')}~`, `Factors of ~${b}~: ~${db.join(', ')}~`], [`Umumiylari: ~${com.join(', ')}~. Eng kattasi: ~${g}~`, `Common ones: ~${com.join(', ')}~. The greatest is ~${g}~`]),
      e: [[lcm(a, b), L("Bu eng kichik umumiy **karrali** (LCM). Savol esa eng katta **bo'luvchi** haqida.", 'That is the least common **multiple** (LCM). The question asks for the greatest common **factor**.')]].concat(com.filter((c) => c !== g).map((c) => [c, L("Bu umumiy bo'luvchi, lekin eng kattasi emas.", 'That is a common factor, but not the greatest one.')])) };
  });
  G('lcm', (r, lv) => {
    let a, b; do { a = r.int(2, [6, 9, 15][lv - 1]); b = r.int(3, [8, 12, 20][lv - 1]); } while (a === b || lcm(a, b) > [40, 72, 120][lv - 1] || (lv > 1 && gcd(a, b) === 1));
    const m = lcm(a, b), big = Math.max(a, b), sm = Math.min(a, b); const mult = []; for (let i = 1; big * i <= m; i++) mult.push(big * i);
    return { q: L(`~${a}~ va ~${b}~ ning eng kichik umumiy karralisini (LCM) top.`, `Find the least common multiple (LCM) of ~${a}~ and ~${b}~.`), a: A.num(m), h: L(`~${big}~ ning karralilarini sana va ~${sm}~ ga bo'linadigan birinchisini top.`, `List the multiples of ~${big}~ and stop at the first one divisible by ~${sm}~.`),
      s: S([`~${big}~ ning karralilari: ~${mult.join(', ')}, \\ldots~`, `Multiples of ~${big}~: ~${mult.join(', ')}, \\ldots~`], [`Bulardan ~${sm}~ ga birinchi bo'linadigani: ~${m}~, chunki ~${m} \\div ${sm} = ${m / sm}~`, `The first one divisible by ~${sm}~ is ~${m}~, because ~${m} \\div ${sm} = ${m / sm}~`]),
      e: [[a * b, L("Bu umumiy karrali, lekin eng kichigi emas.", 'That is a common multiple, but not the least one.')], [gcd(a, b), L("Bu umumiy bo'luvchi (GCF). Karrali son esa ikkala sondan kichik bo'lmaydi.", 'That is the common factor (GCF). A multiple is never smaller than the numbers.')]] };
  });
  G('prime_pick', (r, lv) => {
    const top = [20, 50, 97][lv - 1]; const ps = primes.filter((p) => p <= top && p > [1, 10, 40][lv - 1]); const p = r.pick(ps); const tricky = [9, 15, 21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93].filter((x) => x <= Math.max(top, 27));
    const w = r.shuffle(tricky).slice(0, 2).concat([2 * r.int(2, Math.floor(top / 2))]);
    return { q: L("Qaysi biri **tub son** (prime)?", 'Which one is a **prime** number?'), a: A.choice(r, `~${p}~`, w.map((x) => `~${x}~`)), h: L("Tub son faqat ~1~ ga va o'ziga bo'linadi. Har birini ~2, 3, 5, 7~ ga bo'lib ko'r.", 'A prime divides only by ~1~ and itself. Try dividing each by ~2, 3, 5, 7~.'),
      s: S([`~${p}~ faqat ~1~ ga va ~${p}~ ga bo'linadi, shuning uchun u tub.`, `~${p}~ divides only by ~1~ and ~${p}~, so it is prime.`]).concat(w.map((x) => { const f = factorize(x)[0]; return L(`~${x} = ${f} \\times ${x / f}~, tub emas.`, `~${x} = ${f} \\times ${x / f}~, not prime.`); })) };
  });
  lesson('a6', { t: L("Bo'luvchi, karrali va tub sonlar", 'Factors, multiples and primes'), why: L("Internetdagi parollar va to'lovlar katta tub sonlar bilan himoyalanadi. Kasrlar uchun ham bu dars kerak bo'ladi.", 'Passwords and payments online are protected by large primes. You will also need this for fractions.'),
    terms: [['factor / divisor', "bo'luvchi", "sonni qoldiqsiz bo'ladigan son", 'a number that divides with no remainder'], ['multiple', 'karrali', "~3~ ning karralilari: ~3, 6, 9, \\ldots~", 'multiples of ~3~: ~3, 6, 9, \\ldots~'], ['prime number', 'tub son', "faqat ~1~ ga va o'ziga bo'linadi", 'divides only by ~1~ and itself'], ['GCF', "eng katta umumiy bo'luvchi", 'greatest common factor', 'greatest common factor'], ['LCM', 'eng kichik umumiy karrali', 'least common multiple', 'least common multiple']],
    idea: [
      { x: L("~12~ ni ~1, 2, 3, 4, 6, 12~ ga qoldiqsiz bo'lish mumkin: bular uning **bo'luvchilari** (factors). To'rtburchakni o'zgartirib, ~12~ ta katakni yig'.", '~12~ divides evenly by ~1, 2, 3, 4, 6, 12~: these are its **factors**. Change the rectangle until it has ~12~ squares.'), v: { k: 'arr', r: 3, c: 4, drag: 1, goal: 12 }, q: ['gcf', 1] },
      { x: L("Faqat ikkita bo'luvchisi (~1~ va o'zi) bor son **tub** (prime). ~2~ yagona juft tub son. ~1~ esa tub emas.", 'A number with exactly two factors (~1~ and itself) is **prime**. ~2~ is the only even prime. ~1~ is not prime.'), v: { k: 'sieve' }, q: ['prime_pick', 1] },
      { x: L("**Karralilar** (multiples): sakrab sanash. ~4~ lik va ~6~ lik sakrashlar birinchi marta ~12~ da uchrashadi: bu LCM.", '**Multiples** are skip-counting. Jumps of ~4~ and jumps of ~6~ first meet at ~12~: that is the LCM.'), v: { k: 'nl', min: 0, max: 24, step: 1, jump: [[0, 4, '4'], [4, 8, '4'], [8, 12, '4']], jump2: [[0, 6, '6'], [6, 12, '6']] }, q: ['lcm', 1] }],
    ex: [['gcf', 2], ['lcm', 2]], g: ['gcf', 'lcm', 'prime_pick'], key: 1 });

  /* ---- a7: kasr nima ---- */
  G('fr_shade', (r, lv) => {
    const d = r.int(3, [6, 10, 12][lv - 1]), k = r.int(1, d - 1);
    if (lv === 3) { const g = r.pick([2, 3]); const dd = r.int(2, 5), kk = r.int(1, dd - 1); return { q: L(`Chiziqda ~${dd * g}~ ta bo'lak bor. ~\\frac{${kk}}{${dd}}~ qismini bo'ya.`, `The bar has ~${dd * g}~ pieces. Shade ~\\frac{${kk}}{${dd}}~ of it.`), a: A.shade(kk * g, dd * g), h: L(`~${dd * g}~ ta bo'lakni ~${dd}~ ta teng guruhga ajrat.`, `Split the ~${dd * g}~ pieces into ~${dd}~ equal groups.`), s: S([`~\\frac{${kk}}{${dd}} = \\frac{${kk * g}}{${dd * g}}~`, `~\\frac{${kk}}{${dd}} = \\frac{${kk * g}}{${dd * g}}~`], [`~${kk * g}~ ta bo'lakni bo'yaymiz.`, `Shade ~${kk * g}~ pieces.`]) }; }
    return { q: L(`~${fr(k, d)}~ qismini bo'ya.`, `Shade ~${fr(k, d)}~ of the bar.`), a: A.shade(k, d), h: L(`Pastdagi son: jami ~${d}~ ta teng bo'lak. Tepadagi son: ulardan nechtasi olinadi.`, `The bottom number: ~${d}~ equal pieces in all. The top number: how many you take.`), s: S([`~${d}~ ta bo'lakdan ~${k}~ tasini bo'yaymiz.`, `Shade ~${k}~ of the ~${d}~ pieces.`]) };
  });
  G('fr_read', (r, lv) => {
    const d = r.int(3, [6, 9, 12][lv - 1]), k = r.int(1, d - 1); const w = [fr(d - k, d), fr(k, d - k || 1), fr(d, k)].filter((x) => x !== fr(k, d));
    const val = k / d; const W = [[d - k, d], [k, d - k], [d, k], [k + 1, d + 1], [k, d + 1]].filter(([a, b]) => b && a / b !== val).map(([a, b]) => `~${fr(a, b)}~`);
    void w;
    return { q: L("Doiraning qancha qismi bo'yalgan?", 'What fraction of the circle is shaded?'), v: { k: 'pie', n: k, d }, a: A.choice(r, `~${fr(k, d)}~`, W), h: L("Pastga jami bo'laklar soni, tepaga bo'yalganlari yoziladi.", 'The total number of pieces goes on the bottom, the shaded ones on top.'), s: S([`Jami ~${d}~ ta teng bo'lak, ~${k}~ tasi bo'yalgan: ~${fr(k, d)}~`, `~${d}~ equal pieces, ~${k}~ shaded: ~${fr(k, d)}~`]),
      e: [[`~${fr(d - k, d)}~`, L("Bu bo'yal**ma**gan qismi.", 'That is the part that is **not** shaded.')], [`~${fr(k, d - k)}~`, L("Pastga bo'yalmaganlar emas, **jami** bo'laklar yoziladi.", 'The bottom is the **total** number of pieces, not the unshaded ones.')], [`~${fr(d, k)}~`, L("Kasr teskari yozilgan: jami bo'laklar pastda turadi.", 'The fraction is upside down: the total goes on the bottom.')]] };
  });
  G('fr_equiv', (r, lv) => {
    let a, b; do { b = r.int(2, [5, 8, 12][lv - 1]); a = r.int(1, b - 1); } while (gcd(a, b) !== 1); const k = r.int(2, [4, 6, 9][lv - 1]); const top = r.bool();
    return { q: L('Kasrlar teng. Tushib qolgan sonni top.', 'The fractions are equal. Find the missing number.'), m: top ? `\\frac{${a}}{${b}} = \\frac{\\square}{${b * k}}` : `\\frac{${a}}{${b}} = \\frac{${a * k}}{\\square}`, a: A.num(top ? a * k : b * k),
      h: L(top ? `~${b}~ nechaga ko'paytirilsa, ~${b * k}~ bo'ladi? Tepani ham shunga ko'paytir.` : `~${a}~ nechaga ko'paytirilsa, ~${a * k}~ bo'ladi? Pastni ham shunga ko'paytir.`, top ? `What do you multiply ~${b}~ by to get ~${b * k}~? Do the same to the top.` : `What do you multiply ~${a}~ by to get ~${a * k}~? Do the same to the bottom.`),
      s: S([`Tepa va past ~${k}~ ga ko'paytiriladi: ~\\frac{${a} \\cdot ${k}}{${b} \\cdot ${k}} = \\frac{${a * k}}{${b * k}}~`, `Multiply top and bottom by ~${k}~: ~\\frac{${a} \\cdot ${k}}{${b} \\cdot ${k}} = \\frac{${a * k}}{${b * k}}~`]),
      e: [[top ? a + b * k - b : b + a * k - a, L("Qo'shib emas, **ko'paytirib** topiladi: tepa va past bir xil songa ko'paytiriladi.", 'Do not add: top and bottom are **multiplied** by the same number.')]] };
  });
  G('fr_simplify', (r, lv) => {
    let a, b; do { b = r.int(2, [6, 9, 13][lv - 1]); a = r.int(1, b - 1); } while (gcd(a, b) !== 1); const k = r.pick([[2, 3, 5, 10], [3, 4, 6, 8], [6, 7, 9, 12]][lv - 1]);
    return { q: L("Kasrni oxirigacha qisqartir (simplify).", 'Simplify the fraction fully.'), m: `\\frac{${a * k}}{${b * k}}`, a: A.num(F(a, b), { simp: true }), h: L("Tepa va pastni bir xil songa bo'l. Umumiy bo'luvchini qidir.", 'Divide top and bottom by the same number. Look for a common factor.'),
      s: S([`Ikkalasining eng katta umumiy bo'luvchisi (GCF): ~${k}~`, `Their greatest common factor (GCF) is ~${k}~`], [`~\\frac{${a * k} \\div ${k}}{${b * k} \\div ${k}} = \\frac{${a}}{${b}}~`, `~\\frac{${a * k} \\div ${k}}{${b * k} \\div ${k}} = \\frac{${a}}{${b}}~`]) };
  });
  G('fr_order', (r, lv) => {
    const set = []; const t = r.int(0, 1);
    if (lv === 1) { if (t) { const d = r.int(6, 12); const ns = r.shuffle(Array.from({ length: d - 1 }, (_, i) => i + 1)).slice(0, 3); ns.forEach((k) => set.push([k, d])); } else r.shuffle([2, 3, 4, 5, 6, 8, 10]).slice(0, 3).forEach((d) => set.push([1, d])); }
    else { const all = []; for (let d = 2; d <= (lv === 2 ? 6 : 10); d++) for (let k = 1; k < d; k++) if (gcd(k, d) === 1) all.push([k, d]); while (set.length < 3) { const c = r.pick(all); if (set.every((x) => Math.abs(x[0] / x[1] - c[0] / c[1]) > 0.04)) set.push(c); } }
    const D = set.reduce((m, x) => lcm(m, x[1]), 1); const so = set.slice().sort((x, y) => x[0] / x[1] - y[0] / y[1]);
    return { q: L('Kasrlarni kichigidan kattasiga tartibla.', 'Order the fractions, smallest to largest.'), a: A.order(r, set.map(([a, b]) => [`~${fr(a, b)}~`, a / b])), h: L("Umumiy maxrajga keltirsang, faqat tepadagi sonlarni solishtirasan.", 'Rewrite them with one common denominator, then compare only the tops.'),
      s: S([`Umumiy maxraj ~${D}~: ~${so.map(([a, b]) => `${fr(a, b)} = ${fr(a * D / b, D)}`).join(',\\; ')}~`, `Common denominator ~${D}~: ~${so.map(([a, b]) => `${fr(a, b)} = ${fr(a * D / b, D)}`).join(',\\; ')}~`], [`~${so.map(([a, b]) => fr(a, b)).join(' < ')}~`, `~${so.map(([a, b]) => fr(a, b)).join(' < ')}~`]) };
  });
  lesson('a7', { t: L('Kasr nima', 'What is a fraction'), why: L("Yarim soat, chorak dollar, batareyaning uchdan biri: kasr hamma joyda.", 'Half an hour, a quarter dollar, a third of the battery: fractions are everywhere.'),
    terms: [['fraction', 'kasr', "butunning teng bo'laklari", 'equal parts of a whole'], ['numerator', 'surat', 'kasrning tepasi', 'the top of a fraction'], ['denominator', 'maxraj', 'kasrning pasti', 'the bottom of a fraction'], ['simplify', 'qisqartirish', "tepa va pastni bir xil songa bo'lish", 'divide top and bottom by the same number'], ['equivalent', 'teng qiymatli', '~\\frac12 = \\frac24~', '~\\frac12 = \\frac24~']],
    idea: [
      { x: L("Kasr (fraction): butunni **teng** bo'laklarga bo'lib, bir nechtasini olish. Surat (tepa) nechta olganingni, maxraj (past) jami nechta bo'lak borligini aytadi. Bo'laklarni bosib ko'r.", 'A fraction splits a whole into **equal** pieces and takes some. The numerator (top) counts what you take, the denominator (bottom) counts all the pieces. Tap the pieces.'), v: { k: 'fb', n: 3, d: 8, drag: 1 }, q: ['fr_shade', 1] },
      { x: L("Maxraj katta bo'lsa, bo'laklar **maydaroq**. Shuning uchun ~\\frac18~ dan ~\\frac13~ katta.", 'A bigger denominator means **smaller** pieces. That is why ~\\frac13~ is bigger than ~\\frac18~.'), v: { k: 'fbs', r: [[1, 3], [1, 8]], drag: 1 }, q: ['fr_order', 1] },
      { x: L("Tepa va pastni bir xil songa ko'paytirsang yoki bo'lsang, kasr qiymati o'zgarmaydi: ~\\frac12 = \\frac24 = \\frac48~.", 'Multiply or divide top and bottom by the same number and the value stays: ~\\frac12 = \\frac24 = \\frac48~.'), v: { k: 'fbs', r: [[1, 2], [2, 4], [4, 8]] }, q: ['fr_simplify', 1] }],
    ex: [['fr_simplify', 2], ['fr_order', 2]], g: ['fr_shade', 'fr_read', 'fr_equiv', 'fr_simplify', 'fr_order'], key: 1 });

  /* ---- a8: kasrlarni qo'shish ---- */
  const badAdd = L("Tepani tepaga, pastni pastga qo'shib bo'lmaydi. Avval maxrajlar bir xil bo'lsin, keyin faqat tepa qo'shiladi.", 'You cannot add tops and bottoms separately. Match the denominators first, then add only the tops.');
  G('fr_add_same', (r, lv) => {
    const d = r.int(5, [9, 12, 20][lv - 1]); const minus = r.bool(); let a = r.int(1, d - 2), b = r.int(1, d - 1 - a); if (minus) { a = a + b; } const v = minus ? F(a - b, d) : F(a + b, d), top = minus ? a - b : a + b; const o = minus ? '-' : '+';
    return { q: L("Hisobla. Javobni qisqartir.", 'Calculate. Simplify your answer.'), m: `${fr(a, d)} ${o} ${fr(b, d)}`, v: { k: 'fbs', r: [[a, d], [b, d]] }, a: A.num(v, { simp: true }), h: L("Maxraj bir xil: faqat tepadagi sonlar bilan ishla.", 'The denominators match: work only with the tops.'),
      s: S([`~${fr(a, d)} ${o} ${fr(b, d)} = \\frac{${a} ${o} ${b}}{${d}} = ${fr(top, d)}~`, `~${fr(a, d)} ${o} ${fr(b, d)} = \\frac{${a} ${o} ${b}}{${d}} = ${fr(top, d)}~`]).concat(v.d !== d ? S([`Qisqartiramiz: ~${fr(top, d)} = ${ft(v)}~`, `Simplify: ~${fr(top, d)} = ${ft(v)}~`]) : []),
      e: minus ? [] : [[F(a + b, 2 * d), badAdd]] };
  });
  G('fr_add', (r, lv) => {
    let a, b, c, d; do { b = r.int(2, [5, 8, 12][lv - 1]); d = r.int(2, [6, 10, 12][lv - 1]); a = r.int(1, b - 1); c = r.int(1, d - 1); } while (b === d || gcd(a, b) > 1 || gcd(c, d) > 1 || lcm(b, d) > [24, 40, 60][lv - 1] || (lv === 1 && Math.max(b, d) % Math.min(b, d) && r.f() < 0.6));
    const minus = r.bool(0.4); if (minus && a / b < c / d) [a, b, c, d] = [c, d, a, b]; const D = lcm(b, d), x = a * D / b, y = c * D / d, o = minus ? '-' : '+', t = minus ? x - y : x + y, v = F(t, D);
    if (t === 0) return KM_again(r, lv, 'fr_add');
    return { q: L("Hisobla. Javobni qisqartir.", 'Calculate. Simplify your answer.'), m: `${fr(a, b)} ${o} ${fr(c, d)}`, a: A.num(v, { simp: true }), h: L(`Umumiy maxraj kerak: ~${b}~ va ~${d}~ ikkalasiga ham bo'linadigan eng kichik son ~${D}~.`, `You need a common denominator: the smallest number divisible by both ~${b}~ and ~${d}~ is ~${D}~.`),
      s: S([`Umumiy maxraj ~${D}~: ~${fr(a, b)} = ${fr(x, D)}~ va ~${fr(c, d)} = ${fr(y, D)}~`, `Common denominator ~${D}~: ~${fr(a, b)} = ${fr(x, D)}~ and ~${fr(c, d)} = ${fr(y, D)}~`], [`~${fr(x, D)} ${o} ${fr(y, D)} = ${fr(t, D)}~`, `~${fr(x, D)} ${o} ${fr(y, D)} = ${fr(t, D)}~`]).concat(v.d !== D ? S([`Qisqartiramiz: ~${fr(t, D)} = ${ft(v)}~`, `Simplify: ~${fr(t, D)} = ${ft(v)}~`]) : []),
      e: [minus ? null : [F(a + c, b + d), badAdd], [F(Math.abs(minus ? a - c : a + c), D), L("Maxrajni almashtirganda tepani ham o'sha songa ko'paytirish kerak.", 'When you change the denominator, multiply the top by the same number too.')]].filter(Boolean) };
  });
  lesson('a8', { t: L("Kasrlarni qo'shish va ayirish", 'Adding and subtracting fractions'), why: L("Yarim soat dars, chorak soat dam: jami qancha vaqt ketdi? Kasrlarni qo'shasan.", 'Half an hour of study, a quarter hour of rest: how long in total? You add fractions.'),
    terms: [['common denominator', 'umumiy maxraj', 'ikkala kasr uchun bir xil past', 'the same bottom for both fractions'], ['like fractions', "bir xil maxrajli kasrlar", '~\\frac15~ va ~\\frac35~', '~\\frac15~ and ~\\frac35~']],
    idea: [
      { x: L("Bo'laklar bir xil kattalikda bo'lsa, shunchaki **sana**: ~\\frac28 + \\frac38 = \\frac58~. Maxraj o'zgarmaydi.", 'If the pieces are the same size, just **count** them: ~\\frac28 + \\frac38 = \\frac58~. The denominator stays.'), v: { k: 'fbs', r: [[2, 8], [3, 8], [5, 8]] }, q: ['fr_add_same', 1] },
      { x: L("Bo'laklar har xil bo'lsa, avval ularni **bir xil** qil: ~\\frac12 = \\frac24~, endi ~\\frac24 + \\frac14 = \\frac34~.", 'If the pieces differ, make them **match** first: ~\\frac12 = \\frac24~, and now ~\\frac24 + \\frac14 = \\frac34~.'), v: { k: 'fbs', r: [[1, 2], [2, 4], [1, 4]] }, q: ['fr_add', 1] }],
    ex: [['fr_add', 2], ['fr_add', 3]], g: ['fr_add_same', 'fr_add'], key: 1 });

  /* ---- a9: aralash son ---- */
  const frac = (r, lo, hi) => { let a, b; do { b = r.int(lo, hi); a = r.int(1, b - 1); } while (gcd(a, b) !== 1); return [a, b]; };
  G('mix_to_imp', (r, lv) => {
    const w = r.int(1, [4, 7, 12][lv - 1]), [a, b] = frac(r, 2, [5, 8, 11][lv - 1]), t = w * b + a;
    return { q: L("Aralash sonni noto'g'ri kasrga aylantir (improper fraction).", 'Write the mixed number as an improper fraction.'), m: `${w}\\tfrac{${a}}{${b}} = \\frac{\\square}{${b}}`, a: A.num(t), h: L(`~${w}~ butunda nechta ~\\frac{1}{${b}}~ bor? Unga ~${a}~ ni qo'sh.`, `How many ~\\frac{1}{${b}}~ pieces are in ~${w}~ ${w === 1 ? 'whole' : 'wholes'}? Then add ~${a}~.`),
      s: S([`~${w} \\cdot ${b} = ${w * b}~ ta bo'lak, yana ~${a}~: ~${w * b} + ${a} = ${t}~`, `~${w} \\cdot ${b} = ${w * b}~ pieces, plus ~${a}~: ~${w * b} + ${a} = ${t}~`], [`~${w}\\tfrac{${a}}{${b}} = \\frac{${t}}{${b}}~`, `~${w}\\tfrac{${a}}{${b}} = \\frac{${t}}{${b}}~`]), e: [[w + a, L("Butunni maxrajga **ko'paytir**, keyin suratni qo'sh.", '**Multiply** the whole by the denominator, then add the numerator.')], [w * a, L("Butun suratga emas, maxrajga ko'paytiriladi.", 'Multiply the whole by the denominator, not by the numerator.')], [w * b, L("Suratdagi ~" + a + "~ ni qo'shish esdan chiqdi.", 'You forgot to add the ~' + a + '~ on top.')]] };
  });
  G('imp_to_mix', (r, lv) => {
    const w = r.int(1, [4, 7, 12][lv - 1]), [a, b] = frac(r, 2, [5, 8, 11][lv - 1]), t = w * b + a;
    return { q: L("Aralash songa aylantir: butun qismi va surati nechaga teng?", 'Turn it into a mixed number: what are the whole part and the numerator?'), m: `\\frac{${t}}{${b}} = \\square\\tfrac{\\square}{${b}}`, a: A.multi([['w', w, { nm: L('butun', 'whole') }], ['n', a, { nm: L('surat', 'numerator') }]]), h: L(`~${t}~ ni ~${b}~ ga qoldiqli bo'l.`, `Divide ~${t}~ by ~${b}~ with a remainder.`),
      s: S([`~${t} = ${b} \\cdot ${w} + ${a}~`, `~${t} = ${b} \\cdot ${w} + ${a}~`], [`Bo'linma ~${w}~ butun qism, qoldiq ~${a}~ surat bo'ladi: ~\\frac{${t}}{${b}} = ${w}\\tfrac{${a}}{${b}}~`, `The quotient ~${w}~ is the whole part and the remainder ~${a}~ is the numerator: ~\\frac{${t}}{${b}} = ${w}\\tfrac{${a}}{${b}}~`]) };
  });
  G('mix_add', (r, lv) => {
    const b = r.int(3, [5, 8, 10][lv - 1]), d = lv === 1 ? b : r.pick([2, 3, 4, 6].filter((x) => x !== b && lcm(x, b) <= 30)); const x = r.int(1, 4), y = r.int(1, 4); let a, c; do { a = r.int(1, b - 1); c = r.int(1, d - 1); } while (gcd(a, b) > 1 || gcd(c, d) > 1);
    const p = F(x * b + a, b), q = F(y * d + c, d); const v = fadd(p, q), D = lcm(b, d);
    return { q: L("Hisobla. Aralash son yoki kasr ko'rinishida yozishing mumkin (qisqartir).", 'Calculate. A mixed number or a fraction is fine (simplified).'), m: `${mx(p)} + ${mx(q)}`, a: A.num(v, { simp: true, tex: mx(v) }), h: L("Butunlarni alohida, kasrlarni alohida qo'sh.", 'Add the wholes and the fractions separately.'),
      s: S([`Butunlar: ~${x} + ${y} = ${x + y}~`, `Wholes: ~${x} + ${y} = ${x + y}~`], [`Kasrlar: ~${b === d ? `${fr(a, b)} + ${fr(c, d)}` : `${fr(a, b)} + ${fr(c, d)} = ${fr(a * D / b, D)} + ${fr(c * D / d, D)}`} = ${fr(a * D / b + c * D / d, D)}~`, `Fractions: ~${b === d ? `${fr(a, b)} + ${fr(c, d)}` : `${fr(a, b)} + ${fr(c, d)} = ${fr(a * D / b, D)} + ${fr(c * D / d, D)}`} = ${fr(a * D / b + c * D / d, D)}~`], [`Birga: ~${x + y} + ${fr(a * D / b + c * D / d, D)} = ${mx(v)}~`, `Together: ~${x + y} + ${fr(a * D / b + c * D / d, D)} = ${mx(v)}~`]),
      e: [[fadd(x + y, F(a + c, b + d)), badAdd]] };
  });
  lesson('a9', { t: L('Aralash sonlar', 'Mixed numbers'), why: L("\"Bir yarim soat\" bu ~1\\tfrac12~: butun va kasr birga. AQSh retseptlarida ham shunday yoziladi.", '"An hour and a half" is ~1\\tfrac12~: a whole and a fraction together. American recipes are written this way.'),
    terms: [['mixed number', 'aralash son', '~2\\tfrac13~', '~2\\tfrac13~'], ['improper fraction', "noto'g'ri kasr", "surati maxrajidan katta yoki unga teng: ~\\frac73~", 'the top is at least as big as the bottom: ~\\frac73~']],
    idea: [
      { x: L("~\\frac74~ bu ~7~ ta chorak. ~4~ tasi bitta butun bo'ladi, ~3~ tasi qoladi: ~1\\tfrac34~.", '~\\frac74~ is ~7~ quarters. ~4~ of them make one whole and ~3~ are left: ~1\\tfrac34~.'), v: { k: 'pie', n: 7, d: 4, drag: 1 }, q: ['imp_to_mix', 1] },
      { x: L("Orqaga qaytish: ~2\\tfrac13~ da ~2 \\cdot 3 = 6~ ta uchdan bir va yana ~1~ ta bor. Jami ~\\frac73~.", 'Going back: ~2\\tfrac13~ has ~2 \\cdot 3 = 6~ thirds plus ~1~ more. That is ~\\frac73~.'), v: { k: 'pie', n: 7, d: 3, drag: 1 }, q: ['mix_to_imp', 1] }],
    ex: [['mix_add', 2]], g: ['mix_to_imp', 'imp_to_mix', 'mix_add'] });

  /* ---- a10: kasrlarni ko'paytirish va bo'lish ---- */
  G('fr_mul', (r, lv) => {
    const [a, b] = frac(r, 2, [5, 8, 12][lv - 1]), [c, d] = lv === 3 ? [r.int(2, 9), r.int(2, 9)] : frac(r, 2, [6, 9, 9][lv - 1]); if (gcd(c, d) !== 1 || d === 1) return KM_again(r, lv, 'fr_mul'); const v = F(a * c, b * d);
    return { q: L("Hisobla. Javobni qisqartir.", 'Calculate. Simplify your answer.'), m: `${fr(a, b)} \\cdot ${fr(c, d)}`, a: A.num(v, { simp: true }), h: L("Tepani tepaga, pastni pastga ko'paytir. Bu yerda umumiy maxraj shart emas.", 'Multiply top by top and bottom by bottom. No common denominator needed here.'),
      s: S([`~\\frac{${a} \\cdot ${c}}{${b} \\cdot ${d}} = ${fr(a * c, b * d)}~`, `~\\frac{${a} \\cdot ${c}}{${b} \\cdot ${d}} = ${fr(a * c, b * d)}~`]).concat(v.d !== b * d ? S([`Qisqartiramiz: ~${fr(a * c, b * d)} = ${ft(v)}~`, `Simplify: ~${fr(a * c, b * d)} = ${ft(v)}~`]) : []), e: [[F(a * d, b * c), L("Bu bo'lish natijasi. Ko'paytirishda ikkinchi kasr ag'darilmaydi.", 'That is the result of dividing. When multiplying, do not flip the second fraction.')]] };
  });
  G('fr_div', (r, lv) => {
    const [a, b] = frac(r, 2, [5, 8, 12][lv - 1]); let [c, d] = frac(r, 2, [6, 9, 10][lv - 1]); if (lv === 1 && r.bool()) { d = 1; c = r.int(2, 5); } const v = F(a * d, b * c); const t2 = d === 1 ? String(c) : fr(c, d);
    return { q: L("Hisobla. Javobni qisqartir.", 'Calculate. Simplify your answer.'), m: `${fr(a, b)} \\div ${t2}`, a: A.num(v, { simp: true }), h: L("Ikkinchi kasrni **ag'dar** va ko'paytir.", '**Flip** the second fraction, then multiply.'),
      s: S([`Ag'daramiz: ~${fr(a, b)} \\div ${t2} = ${fr(a, b)} \\cdot ${fr(d, c)}~`, `Flip it: ~${fr(a, b)} \\div ${t2} = ${fr(a, b)} \\cdot ${fr(d, c)}~`], [`~\\frac{${a} \\cdot ${d}}{${b} \\cdot ${c}} = ${fr(a * d, b * c)}${v.d !== b * c ? ' = ' + ft(v) : ''}~`, `~\\frac{${a} \\cdot ${d}}{${b} \\cdot ${c}} = ${fr(a * d, b * c)}${v.d !== b * c ? ' = ' + ft(v) : ''}~`]),
      e: [[F(a * c, b * d), L("Ag'darish esdan chiqdi: bo'lishda ikkinchi kasr teskari qilinadi.", 'You forgot to flip: when dividing, turn the second fraction upside down.')], [F(b * c, a * d), L("Birinchi emas, **ikkinchi** kasr ag'dariladi.", 'Flip the **second** fraction, not the first.')]] };
  });
  G('fr_of', (r, lv) => {
    const [a, b] = frac(r, 2, [5, 8, 10][lv - 1]), k = r.int(2, [8, 12, 25][lv - 1]), N = b * k, t = r.int(0, 2);
    return { q: [L(`Oylik puling ~\\$${N}~. Uning ~${fr(a, b)}~ qismi ijaraga ketadi. Bu necha dollar?`, `You have ~\\$${N}~ a month. ~${fr(a, b)}~ of it goes to rent. How many dollars is that?`), L(`Guruhda ~${N}~ talaba bor. ~${fr(a, b)}~ qismi Computer Science o'qiydi. Ular nechta?`, `A class has ~${N}~ students. ~${fr(a, b)}~ of them study Computer Science. How many is that?`), L(`Video ~${N}~ daqiqa. Uning ~${fr(a, b)}~ qismini ko'rding. Necha daqiqa ko'rding?`, `A video is ~${N}~ minutes long. You watched ~${fr(a, b)}~ of it. How many minutes is that?`)][t], a: A.num(a * k),
      h: L(`Avval ~${N}~ ni ~${b}~ ga bo'l, keyin ~${a}~ ga ko'paytir.`, `First divide ~${N}~ by ~${b}~, then multiply by ~${a}~.`), s: S([`Bitta bo'lak: ~${N} \\div ${b} = ${k}~`, `One piece: ~${N} \\div ${b} = ${k}~`], [`~${a}~ ta bo'lak: ~${k} \\cdot ${a} = ${a * k}~`, `~${a}~ pieces: ~${k} \\cdot ${a} = ${a * k}~`]), e: [[k, L(`Bu ~\\frac{1}{${b}}~ qismi. Endi ~${a}~ ga ko'paytir.`, `That is ~\\frac{1}{${b}}~ of it. Now multiply by ~${a}~.`)], [N - a * k, L("Bu qolgan qismi.", 'That is the part left over.')]] };
  });
  lesson('a10', { t: L("Kasrlarni ko'paytirish va bo'lish", 'Multiplying and dividing fractions'), why: L("\"Oylikning uchdan ikkisi\" degan gap ko'paytirish degani. Byudjet tuzishda har kuni kerak.", '"Two thirds of your pay" means multiplying. You need it every time you plan a budget.'),
    terms: [['reciprocal', 'teskari kasr', "~\\frac23~ ga teskarisi ~\\frac32~", 'the reciprocal of ~\\frac23~ is ~\\frac32~'], ['of', '... ning (qismi)', "matnda \"of\" ko'pincha ko'paytirishni bildiradi", 'in word problems "of" usually means multiply']],
    idea: [
      { x: L("~\\frac12~ ning ~\\frac34~ qismi: to'rtburchakni ikki tomonga bo'lib, ustma-ust tushgan joyni sana. Javob ~\\frac38~: tepa tepaga, past pastga ko'paytiriladi.", '~\\frac34~ of ~\\frac12~: cut the rectangle both ways and count the overlap. It is ~\\frac38~: top times top, bottom times bottom.'), v: { k: 'fmul', a: 1, b: 2, c: 3, d: 4 }, q: ['fr_mul', 1] },
      { x: L("~60~ ning ~\\frac34~ qismi: ~60~ ni ~4~ ga bo'l, ~3~ tasini ol. Javob ~45~.", '~\\frac34~ of ~60~: divide ~60~ by ~4~ and take ~3~ parts. It is ~45~.'), v: { k: 'fb', n: 3, d: 4, drag: 1, of: 60 }, q: ['fr_of', 1] },
      { x: L("Bo'lish savoli: \"~2~ ning ichiga ~\\frac14~ necha marta sig'adi?\" ~8~ marta. Shuning uchun ag'darib ko'paytiramiz: ~2 \\cdot \\frac41 = 8~.", 'Division asks: "how many ~\\frac14~s fit into ~2~?" ~8~ of them. That is why we flip and multiply: ~2 \\cdot \\frac41 = 8~.'), v: { k: 'pie', n: 8, d: 4 }, q: ['fr_div', 1] }],
    ex: [['fr_mul', 3], ['fr_div', 2]], g: ['fr_mul', 'fr_div', 'fr_of'], key: 1 });

  /* ---- a11: o'nli kasrlar ---- */
  const DP = [null, L("o'ndan birlar", 'tenths'), L('yuzdan birlar', 'hundredths'), L('mingdan birlar', 'thousandths')];
  G('dec_place', (r, lv) => {
    const ds = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]), k = lv === 1 ? 2 : 3; const w = ds[0], f = ds.slice(1, 1 + k); const p = r.int(1, k); const d = f[p - 1]; const N = `${w}.${f.join('')}`; const v = F(d, 10 ** p);
    return { q: L(`~${N}~ sonida ~${d}~ raqamining qiymati qancha? Kasr yoki o'nli kasr bilan yoz.`, `In ~${N}~, what is the value of the digit ~${d}~? Write a fraction or a decimal.`), a: A.num(v, { tex: `${rd(d / 10 ** p)}` }), h: L("Nuqtadan keyin: o'ndan bir, yuzdan bir, mingdan bir.", 'After the point: tenths, hundredths, thousandths.'), s: S([`~${d}~ **${DP[p].uz}** xonasida: ~\\frac{${d}}{${10 ** p}} = ${rd(d / 10 ** p)}~`, `~${d}~ is in the **${DP[p].en}** place: ~\\frac{${d}}{${10 ** p}} = ${rd(d / 10 ** p)}~`]), e: [[d, L("Nuqtadan o'ngdagi raqam ~1~ dan kichik qiymatni bildiradi.", 'A digit to the right of the point is worth less than ~1~.')]] };
  });
  G('dec_order', (r, lv) => {
    const w = r.int(0, 5); const set = new Set(); const k = [2, 2, 3][lv - 1]; const lead = r.int(1, 8);
    while (set.size < 3) { const len = r.int(1, k); const s = lv === 1 ? `${w}.${r.int(1, 9)}` : `${w}.${r.pick([lead, lead, 0, r.int(1, 9)])}${len > 1 ? r.int(1, 9) : ''}${len > 2 ? r.int(1, 9) : ''}`; if (s.endsWith('.0') || [...set].some((x) => +x === +s)) continue; set.add(s); }
    const arr = [...set], so = arr.slice().sort((a, b) => a - b); return { q: L("Kichigidan kattasiga tartibla.", 'Order from smallest to largest.'), a: A.order(r, arr.map((x) => [`~${x}~`, +x])), h: L("Oxiriga nol qo'shib, uzunligini tenglashtir: ~0.5 = 0.50~.", 'Add zeros at the end to match lengths: ~0.5 = 0.50~.'), s: S([`Xonama-xona solishtiramiz: ~${so.join(' < ')}~`, `Compare place by place: ~${so.join(' < ')}~`]) };
  });
  G('round', (r, lv) => {
    const p = lv === 1 ? 0 : lv === 2 ? 1 : 2; const N = rd(r.int(1, 40) + r.int(1, 10 ** (p + 1) - 1) / 10 ** (p + 1), 4); if (Number.isInteger(rd(N * 10 ** p))) return KM_again(r, lv, 'round');
    const last = Math.round(N * 10 ** (p + 1)) % 10; const up = last >= 5; const lo = Math.floor(rd(N * 10 ** p)); const v = rd((lo + (up ? 1 : 0)) / 10 ** p); const nm = [L('butun songacha', 'whole number'), L("o'ndan birgacha", 'tenth'), L('yuzdan birgacha', 'hundredth')][p];
    return { q: L(`~${N}~ ni eng yaqin **${nm.uz}** yaxlitla.`, `Round ~${N}~ to the nearest **${nm.en}**.`), v: { k: 'nl', min: lo / 10 ** p, max: rd((lo + 1) / 10 ** p), step: rd(1 / 10 ** (p + 1)), pts: [[N, '']] }, a: A.num(v), h: L("Keyingi raqamga qara: ~5~ yoki undan katta bo'lsa yuqoriga, ~5~ dan kichik bo'lsa pastga.", 'Look at the next digit: ~5~ or more rounds up, less than ~5~ rounds down.'), s: S([`Keyingi raqam ~${last}~, u ~5~ dan ${up ? 'kichik emas: yuqoriga' : 'kichik: pastga'} yaxlitlaymiz.`, `The next digit is ~${last}~, which is ${up ? 'not less than' : 'less than'} ~5~: round ${up ? 'up' : 'down'}.`], [`~${N} \\approx ${v}~`, `~${N} \\approx ${v}~`]), e: [[rd((lo + (up ? 0 : 1)) / 10 ** p), L("Boshqa tomonga yaxlitlading. Keyingi raqam ~5~ dan kichikmi?", 'You rounded the other way. Is the next digit less than ~5~?')]] };
  });
  G('dec_line', (r, lv) => {
    const k = lv === 1 ? 10 : lv === 2 ? 10 : 100; const lo = lv === 3 ? r.int(0, 40) / 10 : r.int(0, 4); const hi = rd(lo + (lv === 3 ? 0.1 : 1)); const j = r.int(1, 9); const v = rd(lo + j / k);
    return { q: L(`Kemani ~${v}~ nuqtasiga qo'y.`, `Move the ship to ~${v}~.`), a: A.nl(v, lo, hi, rd(1 / k)), h: L(`~${lo}~ va ~${hi}~ orasi ~10~ ta teng qismga bo'lingan.`, `The gap from ~${lo}~ to ~${hi}~ is split into ~10~ equal parts.`), s: S([`~${lo}~ dan boshlab ~${j}~ ta bo'lak o'ngga: ~${lo} + ${rd(j / k)} = ${v}~`, `From ~${lo}~ go ~${j}~ steps right: ~${lo} + ${rd(j / k)} = ${v}~`]) };
  });
  lesson('a11', { t: L("O'nli kasrlar", 'Decimals'), why: L("Narxlar (~\\$4.99~), GPA (~3.7~), o'lchovlar: hammasi o'nli kasr. AQShda vergul emas, **nuqta** qo'yiladi.", 'Prices (~\\$4.99~), GPA (~3.7~) and measurements are decimals. In the US they use a **point**, not a comma.'),
    terms: [['decimal', "o'nli kasr", '~0.25~', '~0.25~'], ['tenths', "o'ndan birlar", 'nuqtadan keyingi birinchi xona', 'first place after the point'], ['hundredths', 'yuzdan birlar', 'nuqtadan keyingi ikkinchi xona', 'second place after the point'], ['round', 'yaxlitlash', "yaqin qulay songa o'tkazish", 'move to a nearby simpler number']],
    idea: [
      { x: L("Nuqtadan keyingi birinchi xona ~\\frac{1}{10}~ lar, ikkinchisi ~\\frac{1}{100}~ lar. ~2.7~ bu ~2~ butun va ~7~ ta o'ndan bir.", 'The first place after the point is ~\\frac{1}{10}~s, the second is ~\\frac{1}{100}~s. ~2.7~ is ~2~ wholes and ~7~ tenths.'), v: { k: 'nl', min: 2, max: 3, step: 0.1, drag: 2.7 }, q: ['dec_line', 1] },
      { x: L("Uzun son katta degani emas: ~0.5~ soni ~0.45~ dan katta, chunki ~0.50 > 0.45~.", 'Longer does not mean bigger: ~0.5~ is greater than ~0.45~, because ~0.50 > 0.45~.'), v: { k: 'nl', min: 0.4, max: 0.6, step: 0.01, pts: [[0.45, '0.45'], [0.5, '0.5']] }, q: ['dec_order', 2] },
      { x: L("Yaxlitlash (rounding): son qaysi qo'shniga yaqin? O'rtada (~5~) tursa, yuqoriga.", 'Rounding: which neighbour is closer? If it is exactly halfway (~5~), go up.'), v: { k: 'nl', min: 3, max: 4, step: 0.1, drag: 3.6 }, q: ['round', 1] }],
    ex: [['round', 2], ['dec_place', 2]], g: ['dec_place', 'dec_order', 'round', 'dec_line'], key: 1 });

  /* ---- a12: o'nli kasrlar bilan amallar ---- */
  G('dec_add', (r, lv) => {
    const p = [1, 2, 2][lv - 1], p2 = lv === 1 ? 1 : r.int(1, 2); let a = r.int(11, [99, 999, 4999][lv - 1]) / 10 ** p, b = r.int(3, [60, 90, 900][lv - 1]) / 10 ** p2; if (Number.isInteger(b)) b = rd(b + 0.5); const minus = r.bool(); if (minus && a < b) [a, b] = [b, a]; if (a === b) return KM_again(r, lv, 'dec_add'); const v = rd(minus ? a - b : a + b, 4), o = minus ? '-' : '+'; const D = Math.max((String(a).split('.')[1] || '').length, (String(b).split('.')[1] || '').length);
    return { q: L('Hisobla.', 'Calculate.'), m: `${a} ${o} ${b}`, a: A.num(v), h: L("Nuqtalarni ustma-ust qo'y, bo'sh joyga nol yoz.", 'Line up the decimal points and fill gaps with zeros.'), s: S([`Uzunligini tenglaymiz: ~${a.toFixed(D)} ${o} ${b.toFixed(D)}~`, `Match the lengths: ~${a.toFixed(D)} ${o} ${b.toFixed(D)}~`], [`~${a.toFixed(D)} ${o} ${b.toFixed(D)} = ${v}~`, `~${a.toFixed(D)} ${o} ${b.toFixed(D)} = ${v}~`]) };
  });
  G('dec_mul', (r, lv) => {
    const a = r.int(2, [9, 30, 95][lv - 1]), b = r.int(2, [9, 9, 15][lv - 1]), p = 1, q = [0, 1, r.int(1, 2)][lv - 1]; const x = rd(a / 10 ** p), y = rd(b / 10 ** q); if (Number.isInteger(x) || (q && Number.isInteger(y))) return KM_again(r, lv, 'dec_mul'); const v = rd(x * y, 6), T = p + q;
    return { q: L('Hisobla.', 'Calculate.'), m: `${x} \\times ${y}`, a: A.num(v), h: L("Nuqtani unutib ko'paytir, keyin nuqtadan keyingi xonalarni sanab joyiga qo'y.", 'Multiply without the points, then count decimal places and put the point back.'), s: S([`Nuqtasiz: ~${a} \\times ${b} = ${a * b}~`, `Without points: ~${a} \\times ${b} = ${a * b}~`], [`Nuqtadan keyin jami ~${T}~ ta xona bor: ~${a * b} \\div ${10 ** T} = ${v}~`, `There ${T === 1 ? 'is' : 'are'} ~${T}~ decimal place${T === 1 ? '' : 's'} in total: ~${a * b} \\div ${10 ** T} = ${v}~`]), e: [[a * b, L("Nuqtani joyiga qaytarish esdan chiqdi.", 'You forgot to put the point back.')], [rd(v * 10, 6), L("Nuqta bir xona noto'g'ri joyda.", 'The point is one place off.')], [rd(v / 10, 7), L("Nuqta bir xona noto'g'ri joyda.", 'The point is one place off.')]] };
  });
  G('dec_div', (r, lv) => {
    const q = r.int(2, [12, 25, 48][lv - 1]), b = r.int(2, [6, 9, 12][lv - 1]); let x, y, v, s;
    if (lv === 1) { x = rd(q * b / 10); y = b; v = rd(q / 10); if (Number.isInteger(x)) return KM_again(r, lv, 'dec_div'); s = S([`~${q * b} \\div ${b} = ${q}~, nuqtani joyiga qo'yamiz: ~${x} \\div ${y} = ${v}~`, `~${q * b} \\div ${b} = ${q}~, put the point back: ~${x} \\div ${y} = ${v}~`]); }
    else { const p = lv === 2 ? 1 : 2; y = rd(b / 10 ** p); if (Number.isInteger(y) || (lv === 3 && b === 10)) return KM_again(r, lv, 'dec_div'); x = rd(q * b / 10 ** p); v = q; s = S([`Ikkalasini ~${10 ** p}~ ga ko'paytiramiz, natija o'zgarmaydi: ~${rd(x * 10 ** p)} \\div ${b}~`, `Multiply both by ~${10 ** p}~, the result stays the same: ~${rd(x * 10 ** p)} \\div ${b}~`], [`~${q * b} \\div ${b} = ${q}~`, `~${q * b} \\div ${b} = ${q}~`]); }
    return { q: L('Hisobla.', 'Calculate.'), m: `${x} \\div ${y}`, a: A.num(v), h: lv === 1 ? L("Avval nuqtasiz bo'l, keyin nuqtani qaytar.", 'Divide without the point first, then put it back.') : L("Bo'luvchi butun son bo'lguncha ikkala sonda nuqtani bir xil surib bor.", 'Move the point the same distance in both numbers until the divisor is whole.'), s, e: [[rd(v / 10, 6), L("Nuqta bir xona noto'g'ri joyda.", 'The point is one place off.')], [rd(v * 10, 6), L("Nuqta bir xona noto'g'ri joyda.", 'The point is one place off.')]] };
  });
  G('dec_word', (r, lv) => {
    const c = r.pick([[3.5, 4.5, 2.5], [4.75, 3.25, 5.5], [12.99, 7.49, 8.95]][lv - 1]), k = r.int(2, [5, 7, 6][lv - 1]), tot = rd(c * k, 2), bill = [20, 50, 100][lv - 1]; const t = r.bool();
    if (t || tot >= bill) return { q: L(`Kampusda bitta kofe ~\\$${c.toFixed(2)}~. ~${k}~ ta kofe necha dollar?`, `A campus coffee costs ~\\$${c.toFixed(2)}~. How many dollars do ~${k}~ coffees cost?`), a: A.num(tot), h: L("Bitta kofe narxini ularning soniga ko'paytir.", 'Multiply the price by how many.'), s: S([`~${c.toFixed(2)} \\times ${k} = ${tot.toFixed(2)}~`, `~${c.toFixed(2)} \\times ${k} = ${tot.toFixed(2)}~`]) };
    return { q: L(`~\\$${c.toFixed(2)}~ lik daftardan ~${k}~ ta olding va ~\\$${bill}~ berding. Qaytimi necha dollar?`, `You buy ~${k}~ notebooks at ~\\$${c.toFixed(2)}~ each and pay with ~\\$${bill}~. How many dollars is your change?`), a: A.num(rd(bill - tot, 2)), h: L("Avval jami narxni top, keyin bergan pulingdan ayir.", 'First find the total, then subtract it from what you paid.'), s: S([`Jami: ~${c.toFixed(2)} \\times ${k} = ${tot.toFixed(2)}~`, `Total: ~${c.toFixed(2)} \\times ${k} = ${tot.toFixed(2)}~`], [`Qaytim: ~${bill} - ${tot.toFixed(2)} = ${rd(bill - tot, 2).toFixed(2)}~`, `Change: ~${bill} - ${tot.toFixed(2)} = ${rd(bill - tot, 2).toFixed(2)}~`]), e: [[tot, L("Bu jami narx. Endi uni bergan pulingdan ayir.", 'That is the total. Now subtract it from what you paid.')]] };
  });
  lesson('a12', { t: L("O'nli kasrlar bilan amallar", 'Decimal operations'), why: L("Do'kondagi har chek: o'nli kasrlarni qo'shish va ko'paytirish.", 'Every store receipt is decimals being added and multiplied.'),
    terms: [['decimal point', "o'nli nuqta", "butun va kasr qismni ajratadi", 'separates the whole part from the fraction part'], ['change', 'qaytim', "ortiqcha berilgan pul", 'money you get back']],
    idea: [
      { x: L("Qo'shish va ayirishda **nuqtalar ustma-ust** tursin. ~3.5 + 1.25~ bu ~3.50 + 1.25~.", 'For adding and subtracting, **line up the points**. ~3.5 + 1.25~ is ~3.50 + 1.25~.'), v: { k: 'steps', m: ['3.5 + 1.25', '3.50 + 1.25', '4.75'] }, q: ['dec_add', 1] },
      { x: L("Ko'paytirishda nuqtani vaqtincha unut: ~3 \\times 4 = 12~, demak ~0.3 \\times 0.4 = 0.12~ (jami ikki xona).", 'For multiplying, forget the points for a moment: ~3 \\times 4 = 12~, so ~0.3 \\times 0.4 = 0.12~ (two places in total).'), v: { k: 'pct2', a: 3, b: 4 }, q: ['dec_mul', 1] },
      { x: L("Bo'lishda ikkala sonni ~10~ ga ko'paytirsang, javob o'zgarmaydi: ~1.2 \\div 0.4 = 12 \\div 4 = 3~.", 'When dividing, multiplying both numbers by ~10~ keeps the answer: ~1.2 \\div 0.4 = 12 \\div 4 = 3~.'), v: { k: 'steps', m: ['1.2 \\div 0.4', '12 \\div 4', '3'] }, q: ['dec_div', 1] }],
    ex: [['dec_mul', 2], ['dec_div', 2]], g: ['dec_add', 'dec_mul', 'dec_div', 'dec_word'], key: 1 });

  /* ---- a13: kasr <-> o'nli ---- */
  G('fr_to_dec', (r, lv) => {
    const d = r.pick([[2, 4, 5, 10, 20], [4, 5, 8, 20, 25], [8, 16, 25, 40]][lv - 1]); let a; do { a = r.int(1, lv === 1 ? d - 1 : d * (lv === 2 ? 1 : 2) - 1); } while (gcd(a, d) !== 1); const v = a / d; const pw = [10, 100, 1000, 10000].find((p) => p % d === 0);
    return { q: L("O'nli kasr ko'rinishida yoz.", 'Write it as a decimal.'), m: fr(a, d), a: A.num(F(a, d), { tex: String(rd(v)), dec: true }), h: L(`Maxrajni ~${pw}~ ga aylantir yoki ~${a}~ ni ~${d}~ ga bo'l.`, `Turn the denominator into ~${pw}~, or divide ~${a}~ by ~${d}~.`), s: S([`~${fr(a, d)} = \\frac{${a} \\cdot ${pw / d}}{${d} \\cdot ${pw / d}} = ${fr(a * pw / d, pw)}~`, `~${fr(a, d)} = \\frac{${a} \\cdot ${pw / d}}{${d} \\cdot ${pw / d}} = ${fr(a * pw / d, pw)}~`], [`~${fr(a * pw / d, pw)} = ${rd(v)}~`, `~${fr(a * pw / d, pw)} = ${rd(v)}~`]), e: [[+`${a}.${d}`, L("Chiziq nuqta emas: ~" + fr(a, d) + "~ bu ~" + a + "~ ni ~" + d + "~ ga bo'lish.", 'The bar is not a point: ~' + fr(a, d) + '~ means ~' + a + '~ divided by ~' + d + '~.')]] };
  });
  G('dec_to_fr', (r, lv) => {
    const p = [1, 2, 3][lv - 1], P = 10 ** p; const a = lv === 3 ? 5 * (2 * r.int(0, 99) + 1) : lv === 2 ? r.pick([25, 75, 5, 15, 35, 45, 12, 24, 36, 48, 64, 85, 95, 55, 65, 4, 8, 125, 175]) : r.int(1, 9) + 10 * r.int(0, 2); const v = F(a, P);
    return { q: L("Kasr ko'rinishida yoz va qisqartir.", 'Write it as a simplified fraction.'), m: String(rd(a / P)), a: A.num(v, { simp: true, frac: true }), h: L(`Nuqtadan keyin ~${p}~ ta xona: maxraj ~${P}~.`, `~${p}~ place${p > 1 ? 's' : ''} after the point: the denominator is ~${P}~.`), s: S([`~${rd(a / P)} = \\frac{${a}}{${P}}~`, `~${rd(a / P)} = \\frac{${a}}{${P}}~`]).concat(v.d !== P ? S([`Qisqartiramiz: ~\\frac{${a}}{${P}} = ${ft(v)}~`, `Simplify: ~\\frac{${a}}{${P}} = ${ft(v)}~`]) : []) };
  });
  lesson('a13', { t: L("Kasr va o'nli kasr: bir sonning ikki yuzi", 'Fractions and decimals: two faces of one number'), why: L("Kalkulyator ~0.75~ deydi, do'sting \"to'rtdan uch\" deydi: ikkalasi bitta son.", 'Your calculator says ~0.75~, your friend says "three quarters": it is the same number.'),
    terms: [['convert', 'aylantirish', "bir ko'rinishdan boshqasiga o'tkazish", 'change from one form to another'], ['repeating decimal', "davriy o'nli kasr", '~\\frac13 = 0.333\\ldots~', '~\\frac13 = 0.333\\ldots~']],
    idea: [
      { x: L("Kasr chizig'i **bo'lish** degani: ~\\frac34 = 3 \\div 4 = 0.75~.", 'The fraction bar means **divide**: ~\\frac34 = 3 \\div 4 = 0.75~.'), v: { k: 'fb', n: 3, d: 4, drag: 1, dec: 1 }, q: ['fr_to_dec', 1] },
      { x: L("Teskarisi ham oson: ~0.6~ bu \"o'ndan olti\", ya'ni ~\\frac{6}{10} = \\frac35~.", 'Going back is easy: ~0.6~ is "six tenths", so ~\\frac{6}{10} = \\frac35~.'), v: { k: 'fbs', r: [[6, 10], [3, 5]] }, q: ['dec_to_fr', 1] }],
    ex: [['fr_to_dec', 2], ['dec_to_fr', 2]], g: ['fr_to_dec', 'dec_to_fr'] });

  /* ---- a14: foiz ---- */
  G('pct_convert', (r, lv) => {
    const t = r.int(0, 2), p = lv === 1 ? r.int(1, 9) * 10 : lv === 2 ? r.int(1, 19) * 5 : r.pick([4, 8, 12, 36, 64, 110, 125, 150, 175, 2.5, 7.5, 12.5]);
    if (t === 0) return { q: L("Foizni o'nli kasr qilib yoz.", 'Write the percent as a decimal.'), m: `${p}\\%`, a: A.num(F(p * 10, 1000), { tex: String(rd(p / 100)) }), h: L("Foiz (percent) \"yuzdan\" degani: ~100~ ga bo'l.", 'Percent means "out of a hundred": divide by ~100~.'), s: S([`~${p}\\% = \\frac{${p}}{100} = ${rd(p / 100)}~`, `~${p}\\% = \\frac{${p}}{100} = ${rd(p / 100)}~`]), e: [[rd(p / 10), L("~10~ ga emas, ~100~ ga bo'linadi.", 'Divide by ~100~, not ~10~.')], [p, L("~100~ ga bo'lish esdan chiqdi.", 'You forgot to divide by ~100~.')]] };
    if (t === 1) return { q: L("Foiz qilib yoz.", 'Write it as a percent.'), m: String(rd(p / 100)), a: A.num(p, { suf: '\\%', pct: true, post: '%' }), h: L("~100~ ga ko'paytir.", 'Multiply by ~100~.'), s: S([`~${rd(p / 100)} \\times 100 = ${p}~, demak ~${p}\\%~`, `~${rd(p / 100)} \\times 100 = ${p}~, so ~${p}\\%~`]), e: [[rd(p / 10), L("~100~ ga ko'paytir: nuqta ikki xona o'ngga suriladi.", 'Multiply by ~100~: the point moves two places right.')]] };
    const v = F(p * 10, 1000); return { q: L("Foizni qisqargan kasr qilib yoz.", 'Write the percent as a simplified fraction.'), m: `${p}\\%`, a: A.num(v, { simp: true }), h: L("~100~ ga bo'lib, qisqartir.", 'Put it over ~100~ and simplify.'), s: S([`~${p}\\% = \\frac{${p}}{100} = ${ft(v)}~`, `~${p}\\% = \\frac{${p}}{100} = ${ft(v)}~`]) };
  });
  G('pct_of', (r, lv) => {
    const p = lv === 1 ? r.pick([10, 20, 25, 50]) : lv === 2 ? r.pick([5, 15, 30, 40, 60, 75, 80]) : r.pick([4, 8, 12, 35, 45, 65, 85]); const N = r.int(2, [12, 20, 40][lv - 1]) * 20; const v = rd(p * N / 100); let t = r.int(0, 2); if (t === 1 && !Number.isInteger(v)) t = 0;
    return { q: [L(`~${N}~ ning ~${p}\\%~ i nechaga teng?`, `What is ~${p}\\%~ of ~${N}~?`), L(`Videoni ~${N}~ kishi ko'rdi, ~${p}\\%~ i layk bosdi. Layklar soni?`, `~${N}~ people watched a video and ~${p}\\%~ liked it. How many likes?`), L(`Bankdagi ~\\$${N}~ ning ~${p}\\%~ ini jamg'arasan. Bu necha dollar?`, `You save ~${p}\\%~ of the ~\\$${N}~ in your account. How many dollars is that?`)][t], v: { k: 'pct', p, of: N }, a: A.num(v), h: L(`Avval ~10\\%~ ini top: ~${N / 10}~. Yoki ~${rd(p / 100)}~ ga ko'paytir.`, `Find ~10\\%~ first: ~${N / 10}~. Or multiply by ~${rd(p / 100)}~.`), s: S([`~${p}\\% = ${rd(p / 100)}~`, `~${p}\\% = ${rd(p / 100)}~`], [`~${rd(p / 100)} \\times ${N} = ${v}~`, `~${rd(p / 100)} \\times ${N} = ${v}~`]), e: [[p * N, L("~100~ ga bo'lish esdan chiqdi.", 'You forgot to divide by ~100~.')], [rd(N / p, 6), L("Songa bo'lish emas, ~\\frac{" + p + "}{100}~ ga ko'paytirish kerak.", 'Do not divide by the percent: multiply by ~\\frac{' + p + '}{100}~.')], [rd(N - v), L("Bu qolgan qismi.", 'That is the part left over.')]] };
  });
  G('pct_what', (r, lv) => {
    const p = lv === 1 ? r.pick([10, 20, 25, 50, 75]) : lv === 2 ? r.int(1, 19) * 5 : r.pick([4, 12, 16, 24, 32, 44, 56, 68, 72, 88]); const N = (lv === 3 ? 25 : 20) * r.int(1, [5, 10, 20][lv - 1]); const a = rd(p * N / 100); if (!Number.isInteger(a)) return KM_again(r, lv, 'pct_what');
    return { q: L(`Testda ~${N}~ ta savoldan ~${a}~ tasiga to'g'ri javob berding. Bu necha foiz?`, `You got ~${a}~ out of ~${N}~ questions right. What percent is that?`), a: A.num(p, { suf: '\\%', pct: true, post: '%' }), h: L("Qismni butunga bo'l va ~100~ ga ko'paytir.", 'Divide the part by the whole, then multiply by ~100~.'), s: S([`~\\frac{${a}}{${N}} = ${rd(a / N)}~`, `~\\frac{${a}}{${N}} = ${rd(a / N)}~`], [`~${rd(a / N)} \\times 100 = ${p}~, demak ~${p}\\%~`, `~${rd(a / N)} \\times 100 = ${p}~, so ~${p}\\%~`]), e: [[rd(100 - p), L("Bu xato javoblar foizi.", 'That is the percent you got wrong.')], [rd(N / a * 100, 6), L("Teskari bo'lding: qism butunga bo'linadi.", 'You divided the wrong way: part divided by whole.')]] };
  });
  lesson('a14', { t: L('Foiz', 'Percent'), why: L("Chegirma, batareya, layklar ulushi, stipendiya: foiz (percent) hayotdagi eng ko'p uchraydigan matematika.", 'Discounts, battery, like ratio, scholarships: percent is the math you meet most often.'),
    terms: [['percent', 'foiz', "yuzdan bir ulush: ~1\\% = \\frac{1}{100}~", 'one part in a hundred: ~1\\% = \\frac{1}{100}~'], ['part', 'qism', "butunning bir bo'lagi", 'a piece of the whole'], ['whole', 'butun', '~100\\%~', '~100\\%~']],
    idea: [
      { x: L("Foiz \"yuzdan nechta\" degani. ~37\\%~ bu ~100~ ta katakdan ~37~ tasi. Surib ko'r.", 'Percent means "out of a hundred". ~37\\%~ is ~37~ squares of ~100~. Drag to change it.'), v: { k: 'pct', p: 37, drag: 1 }, q: ['pct_convert', 1] },
      { x: L("~10\\%~ ni topish juda oson: ~10~ ga bo'l. ~80~ ning ~10\\%~ i ~8~, demak ~30\\%~ i ~24~.", 'Finding ~10\\%~ is easy: divide by ~10~. ~10\\%~ of ~80~ is ~8~, so ~30\\%~ is ~24~.'), v: { k: 'pct', p: 30, drag: 1, of: 80 }, q: ['pct_of', 1] },
      { x: L("\"Necha foiz?\" savolida qismni butunga bo'lasan: ~20~ tadan ~15~ tasi ~\\frac{15}{20} = 0.75 = 75\\%~.", 'For "what percent?", divide the part by the whole: ~15~ out of ~20~ is ~\\frac{15}{20} = 0.75 = 75\\%~.'), v: { k: 'fb', n: 15, d: 20, pct: 1 }, q: ['pct_what', 1] }],
    ex: [['pct_of', 2], ['pct_what', 2]], g: ['pct_convert', 'pct_of', 'pct_what'], key: 1 });

  /* ---- a15: foiz o'zgarishi ---- */
  G('pct_disc', (r, lv) => {
    const p = r.pick([[10, 20, 25, 50], [15, 30, 40, 60], [5, 12, 35, 45]][lv - 1]), N = r.int(2, [10, 20, 30][lv - 1]) * 20, up = r.bool(0.4), d = rd(p * N / 100), v = rd(up ? N + d : N - d);
    return { q: up ? L(`Xona ijarasi oyiga ~\\$${N}~ edi, ~${p}\\%~ ga oshdi. Endi necha dollar?`, `Rent was ~\\$${N}~ a month and went up by ~${p}\\%~. How many dollars is it now?`) : L(`Noutbuk sumkasi ~\\$${N}~ turadi, ~${p}\\%~ chegirma bor. Necha dollar to'laysan?`, `A laptop bag costs ~\\$${N}~ and is ~${p}\\%~ off. How many dollars do you pay?`), a: A.num(v), h: L(up ? "Avval oshgan miqdorni top, keyin qo'sh." : 'Avval chegirma miqdorini top, keyin ayir.', up ? 'Find the increase first, then add it.' : 'Find the discount first, then subtract it.'),
      s: S([`~${rd(p / 100)} \\times ${N} = ${d}~`, `~${rd(p / 100)} \\times ${N} = ${d}~`], [`~${N} ${up ? '+' : '-'} ${d} = ${v}~`, `~${N} ${up ? '+' : '-'} ${d} = ${v}~`], [`Tez yo'l: ~${N} \\times ${rd(1 + (up ? p : -p) / 100)} = ${v}~`, `Shortcut: ~${N} \\times ${rd(1 + (up ? p : -p) / 100)} = ${v}~`]), e: [[d, L(up ? "Bu faqat oshgan qismi. Uni eski narxga qo'sh." : 'Bu chegirmaning o\'zi. Uni narxdan ayir.', up ? 'That is only the increase. Add it to the old price.' : 'That is the discount itself. Subtract it from the price.')], [up ? N + p : N - p, L("Foiz dollar emas: avval ~" + N + "~ ning ~" + p + "\\%~ ini hisobla.", 'Percent is not dollars: first work out ~' + p + '\\%~ of ~' + N + '~.')]] };
  });
  G('pct_change', (r, lv) => {
    const p = r.pick([[10, 20, 50, 100], [5, 15, 25, 40, 60], [12, 35, 45, 80, 150]][lv - 1]), N = r.int(1, [8, 12, 20][lv - 1]) * 20, up = p >= 100 || r.bool(), d = rd(p * N / 100), M = rd(up ? N + d : N - d);
    return { q: L(`Kanaldagi ko'rishlar ~${n(N)}~ tadan ~${n(M)}~ taga ${up ? "ko'paydi" : 'kamaydi'}. Necha foizga?`, `Views on a channel went ${up ? 'up' : 'down'} from ~${n(N)}~ to ~${n(M)}~. By what percent?`), a: A.num(p, { suf: '\\%', pct: true, post: '%' }), h: L("Farqni **eski** songa bo'l.", 'Divide the change by the **old** number.'), s: S([`Farq: ~${up ? `${n(M)} - ${n(N)}` : `${n(N)} - ${n(M)}`} = ${n(d)}~`, `Change: ~${up ? `${n(M)} - ${n(N)}` : `${n(N)} - ${n(M)}`} = ${n(d)}~`], [`Eski songa bo'lamiz: ~\\frac{${n(d)}}{${n(N)}} = ${rd(d / N)}~, ya'ni ~${p}\\%~`, `Divide by the old number: ~\\frac{${n(d)}}{${n(N)}} = ${rd(d / N)}~, that is ~${p}\\%~`]), e: [[rd(d / M * 100, 6), L("Yangi songa emas, **eski** songa bo'linadi.", 'Divide by the **old** number, not the new one.')], [d, L("Bu farqning o'zi, foizi emas.", 'That is the change itself, not the percent.')]] };
  });
  G('pct_tip', (r, lv) => {
    const N = r.int(2, 12) * [10, 5, 4][lv - 1], p = r.pick([[10, 20], [15, 20], [8, 15, 18]][lv - 1]), d = rd(p * N / 100, 2), v = rd(N + d, 2);
    return { q: L(`Nyu-Yorkdagi kafeda hisob ~\\$${N}~ chiqdi. ~${p}\\%~ choychaqa (tip) qo'shsang, jami necha dollar?`, `Your bill at a New York café is ~\\$${N}~. With a ~${p}\\%~ tip, how many dollars in total?`), a: A.num(v), h: L("Choychaqani hisoblab, hisobga qo'sh.", 'Work out the tip and add it to the bill.'), s: S([`Choychaqa: ~${rd(p / 100)} \\times ${N} = ${d}~`, `Tip: ~${rd(p / 100)} \\times ${N} = ${d}~`], [`~${N} + ${d} = ${v}~`, `~${N} + ${d} = ${v}~`]), e: [[d, L("Bu faqat choychaqa. Hisobning o'zini ham qo'sh.", 'That is only the tip. Add the bill too.')]] };
  });
  lesson('a15', { t: L("Foiz o'zgarishi: chegirma, soliq, choychaqa", 'Percent change: discounts, tax, tips'), why: L("AQShda narx yorlig'ida soliq (tax) yozilmaydi, kafeda choychaqa kutiladi: haqiqiy narxni o'zing hisoblaysan.", 'In the US the price tag leaves out tax and cafés expect a tip: you work out the real price yourself.'),
    terms: [['discount', 'chegirma', 'narxning kamayishi', 'an amount taken off the price'], ['increase', "o'sish", "ko'payish", 'getting bigger'], ['decrease', 'kamayish', 'pasayish', 'getting smaller'], ['tax', 'soliq', "narxga qo'shiladi", 'added to a price'], ['tip', 'choychaqa', 'xizmat uchun qo\'shimcha pul', 'extra money for service']],
    idea: [
      { x: L("~20\\%~ chegirma: ~100\\%~ dan ~20\\%~ ni ayirsang, ~80\\%~ qoladi. Demak narxni ~0.8~ ga ko'paytirsang bas.", 'With ~20\\%~ off, ~80\\%~ of the price is left. So just multiply the price by ~0.8~.'), v: { k: 'pct', p: 80, drag: 1, of: 50 }, q: ['pct_disc', 1] },
      { x: L("O'zgarish foizi doim **eski** songa nisbatan olinadi: ~50~ dan ~60~ ga o'sish ~\\frac{10}{50} = 20\\%~.", 'Percent change always compares with the **old** number: from ~50~ to ~60~ is ~\\frac{10}{50} = 20\\%~.'), v: { k: 'nl', min: 40, max: 70, step: 10, jump: [[50, 60, '+10']] }, q: ['pct_change', 1] }],
    ex: [['pct_disc', 2], ['pct_change', 2]], g: ['pct_disc', 'pct_change', 'pct_tip'], key: 1 });

  /* ---- a16: nisbat ---- */
  G('ratio_simp', (r, lv) => {
    let a, b; do { a = r.int(1, [5, 8, 12][lv - 1]); b = r.int(1, [6, 9, 13][lv - 1]); } while (gcd(a, b) !== 1 || a === b); const k = r.int(2, [5, 8, 12][lv - 1]); const t = r.bool();
    return { q: t ? L(`Guruhda ~${a * k}~ ta qiz va ~${b * k}~ ta o'g'il bor. Qizlarning o'g'illarga nisbatini eng sodda ko'rinishda yoz.`, `A class has ~${a * k}~ girls and ~${b * k}~ boys. Write the ratio of girls to boys in simplest form.`) : L(`~${a * k} : ${b * k}~ nisbatini eng sodda ko'rinishga keltir.`, `Write the ratio ~${a * k} : ${b * k}~ in simplest form.`), a: A.multi([['', a], ['', b]], { sep: ':' }), h: L("Ikkala sonni eng katta umumiy bo'luvchisiga bo'l.", 'Divide both numbers by their greatest common factor.'), s: S([`Ikkalasini ~${k}~ ga bo'lamiz: ~${a * k} \\div ${k} = ${a}~ va ~${b * k} \\div ${k} = ${b}~`, `Divide both by ~${k}~: ~${a * k} \\div ${k} = ${a}~ and ~${b * k} \\div ${k} = ${b}~`], [`Nisbat: ~${a} : ${b}~`, `The ratio is ~${a} : ${b}~`]), e: [[`${b};${a}`, L("Tartib muhim: birinchi aytilgani birinchi yoziladi.", 'Order matters: what is named first is written first.')]] };
  });
  G('unit_rate', (r, lv) => {
    const b = r.int(2, [5, 8, 12][lv - 1]), v = lv === 1 ? r.int(2, 12) : lv === 2 ? r.int(12, 70) : r.int(5, 60) / 4, a = rd(b * v), t = r.int(0, 2); if (lv === 3 && !Number.isInteger(a * 2)) return KM_again(r, lv, 'unit_rate');
    return { q: [L(`Poyezd ~${a}~ kilometrni ~${b}~ soatda bosib o'tdi. Bir soatda necha kilometr yuradi?`, `A train covers ~${a}~ kilometers in ~${b}~ hours. How many kilometers per hour is that?`), L(`~${b}~ soat ishlab ~\\$${a}~ topding. Bir soatiga necha dollar?`, `You earn ~\\$${a}~ for ~${b}~ hours of work. How many dollars per hour?`), L(`~${b}~ kg meva ~\\$${a}~ turadi. Bir kilogrammi necha dollar?`, `~${b}~ kg of fruit cost ~\\$${a}~. How many dollars per kilogram?`)][t], a: A.num(v), h: L("\"Bittasiga qancha\" ni topish uchun bo'l.", 'To find "how much for one", divide.'), s: S([`~${a} \\div ${b} = ${v}~`, `~${a} \\div ${b} = ${v}~`]), e: [[rd(a * b), L("Bittasiga to'g'ri keladigan miqdor kichikroq bo'ladi: bo'lish kerak.", 'The amount for one is smaller: you need to divide.')], [rd(b / a, 6), L("Teskari bo'lding.", 'You divided the wrong way round.')]] };
  });
  G('ratio_split', (r, lv) => {
    let a, b; do { a = r.int(1, [3, 5, 8][lv - 1]); b = r.int(1, [4, 7, 9][lv - 1]); } while (a === b || gcd(a, b) !== 1); const k = r.int(3, [9, 15, 30][lv - 1]), T = (a + b) * k;
    return { q: L(`Ikki do'st ~\\$${T}~ daromadni ~${a} : ${b}~ nisbatda bo'lishdi. Birinchisi necha dollar oldi?`, `Two friends split ~\\$${T}~ in the ratio ~${a} : ${b}~. How many dollars does the first one get?`), a: A.num(a * k), h: L(`Jami ~${a} + ${b}~ ta teng ulush bor.`, `There are ~${a} + ${b}~ equal shares in all.`), s: S([`Ulushlar: ~${a} + ${b} = ${a + b}~`, `Shares: ~${a} + ${b} = ${a + b}~`], [`Bitta ulush: ~${T} \\div ${a + b} = ${k}~`, `One share: ~${T} \\div ${a + b} = ${k}~`], [`Birinchisi: ~${a} \\cdot ${k} = ${a * k}~`, `The first one: ~${a} \\cdot ${k} = ${a * k}~`]), e: [[b * k, L("Bu ikkinchisining ulushi.", "That is the second friend's share.")], [rd(T / a, 6), L(`Avval ulushlar sonini top: ~${a} + ${b}~.`, `First find the number of shares: ~${a} + ${b}~.`)]] };
  });
  lesson('a16', { t: L('Nisbat va tezlik', 'Ratios and rates'), why: L("\"Ekran nisbati ~16:9~\", \"soatiga ~\\$18~\", \"soniyasiga ~60~ kadr\": bular nisbat (ratio) va me'yor (rate).", '"~16:9~ screen", "~\\$18~ an hour", "~60~ frames per second": these are ratios and rates.'),
    terms: [['ratio', 'nisbat', "ikki miqdorni solishtirish: ~2:3~", 'comparing two amounts: ~2:3~'], ['rate', "me'yor / tezlik", "har xil birlikdagi nisbat: km/soat", 'a ratio of different units: miles per hour'], ['per', '... ga (har biriga)', "\"per hour\": soatiga", '"for each"']],
    idea: [
      { x: L("Nisbat (ratio) ikki miqdorni solishtiradi. ~4:6~ ni ham kasrdek qisqartirish mumkin: ~2:3~.", 'A ratio compares two amounts. ~4:6~ can be reduced like a fraction: ~2:3~.'), v: { k: 'ratio', a: 4, b: 6 }, q: ['ratio_simp', 1] },
      { x: L("Me'yor (rate): **bittasiga** qancha to'g'ri keladi? ~4~ soatda ~\\$60~ bo'lsa, soatiga ~60 \\div 4 = \\$15~.", 'A rate says how much for **one**. ~\\$60~ in ~4~ hours is ~60 \\div 4 = \\$15~ per hour.'), v: { k: 'nl', min: 0, max: 60, step: 15, jump: [[0, 15, '1 h'], [15, 30, '1 h'], [30, 45, '1 h'], [45, 60, '1 h']] }, q: ['unit_rate', 1] }],
    ex: [['unit_rate', 2], ['ratio_split', 2]], g: ['ratio_simp', 'unit_rate', 'ratio_split'], key: 1 });

  /* ---- a17: proporsiya ---- */
  G('prop_solve', (r, lv) => {
    let a, b; do { a = r.int(2, [6, 9, 12][lv - 1]); b = r.int(2, [7, 11, 15][lv - 1]); } while (a === b || gcd(a, b) !== 1); const k = lv === 3 ? r.pick([1.5, 2.5, 3, 7]) : r.int(2, [5, 9][lv - 1]); const c = rd(a * k), d = rd(b * k); const t = r.int(0, 3); const T = [[`\\frac{x}{${b}} = \\frac{${c}}{${d}}`, a, b, c, d], [`\\frac{${a}}{x} = \\frac{${c}}{${d}}`, b, a, d, c], [`\\frac{${a}}{${b}} = \\frac{x}{${d}}`, c, a, d, b], [`\\frac{${a}}{${b}} = \\frac{${c}}{x}`, d, b, c, a]][t];
    const [m, x, p, q, w] = T; return { q: L('~x~ ni top.', 'Find ~x~.'), m, a: A.num(x, { pre: 'x' }), env: { x }, h: L("Ko'ndalang ko'paytir (cross-multiply): diagonallar ko'paytmasi teng.", 'Cross-multiply: the products along the diagonals are equal.'), s: S([`Ko'ndalang ko'paytiramiz: ~${w} \\cdot x = ${p} \\cdot ${q}~`, `Cross-multiply: ~${w} \\cdot x = ${p} \\cdot ${q}~`], [`~x = \\frac{${rd(p * q)}}{${w}} = ${x}~`, `~x = \\frac{${rd(p * q)}}{${w}} = ${x}~`]) };
  });
  G('prop_word', (r, lv) => {
    const a = r.int(2, [5, 8, 12][lv - 1]), u = lv === 3 ? r.int(3, 30) / 2 : r.int(2, [9, 25][lv - 1]), b = rd(a * u); let c; do { c = r.int(2, [9, 15, 24][lv - 1]); } while (c === a); const v = rd(c * u), t = r.int(0, 2);
    return { q: [L(`~${a}~ dona daftar ~\\$${b}~ turadi. ~${c}~ dona shunday daftar necha dollar?`, `~${a}~ notebooks cost ~\\$${b}~. How many dollars do ~${c}~ of the same notebooks cost?`), L(`Retsept bo'yicha ~${a}~ kishiga ~${b}~ dona tuxum kerak deb olaylik. ~${c}~ kishiga nechta kerak?`, `Say a recipe for ~${a}~ people uses ~${b}~ eggs. How many are needed for ~${c}~ people?`), L(`Printer ~${a}~ daqiqada ~${b}~ bet chiqaradi. ~${c}~ daqiqada nechta bet?`, `A printer makes ~${b}~ pages in ~${a}~ minutes. How many pages in ~${c}~ minutes?`)][lv === 3 ? 0 : t], a: A.num(v), h: L("Avval bittasiga qancha ekanini top.", 'First find the amount for one.'), s: S([`Bittasiga: ~${b} \\div ${a} = ${u}~`, `For one: ~${b} \\div ${a} = ${u}~`], [`~${c}~ tasiga: ~${u} \\cdot ${c} = ${v}~`, `For ~${c}~: ~${u} \\cdot ${c} = ${v}~`]), e: [[rd(b + c - a), L("Farqni qo'shib bo'lmaydi: miqdorlar **ko'paytirish** orqali bog'langan.", 'Adding the difference does not work: the amounts are linked by **multiplication**.')]] };
  });
  G('prop_money', (r, lv) => {
    const rate = r.pick([[10_000, 11_000, 12_000], [12_100, 12_500, 12_800], [12_150, 12_450, 12_650]][lv - 1]), k = r.int(2, [9, 20, 45][lv - 1]); const rev = r.bool();
    return { q: rev ? L(`~\\$1~ = ~${n(rate)}~ so'm deb olaylik. ~${n(rate * k)}~ so'm necha dollar bo'ladi?`, `Say ~\\$1~ = ~${n(rate)}~ so'm. How many dollars is ~${n(rate * k)}~ so'm?`) : L(`~\\$1~ = ~${n(rate)}~ so'm deb olaylik. ~\\$${k}~ necha so'm bo'ladi?`, `Say ~\\$1~ = ~${n(rate)}~ so'm. How many so'm is ~\\$${k}~?`), a: A.num(rev ? k : rate * k), h: rev ? L("So'mni kursga bo'l.", "Divide the so'm by the rate.") : L("Dollarni kursga ko'paytir.", 'Multiply the dollars by the rate.'), s: S(rev ? [`~${n(rate * k)} \\div ${n(rate)} = ${k}~`, `~${n(rate * k)} \\div ${n(rate)} = ${k}~`] : [`~${k} \\cdot ${n(rate)} = ${n(rate * k)}~`, `~${k} \\cdot ${n(rate)} = ${n(rate * k)}~`]) };
  });
  lesson('a17', { t: L('Proporsiya', 'Proportions'), why: L("Dollarni so'mga aylantirish, retseptni ko'paytirish, xarita masshtabi: hammasi proporsiya (proportion).", 'Converting dollars to so\'m, scaling a recipe, reading a map: all proportions.'),
    terms: [['proportion', 'proporsiya', 'ikki nisbatning tengligi', 'two equal ratios'], ['cross-multiply', "ko'ndalang ko'paytirish", '~\\frac23 = \\frac46~ bo\'lsa, ~2 \\cdot 6 = 3 \\cdot 4~', 'if ~\\frac23 = \\frac46~ then ~2 \\cdot 6 = 3 \\cdot 4~'], ['exchange rate', 'valyuta kursi', "bir pulning boshqasidagi narxi", 'the price of one currency in another']],
    idea: [
      { x: L("Miqdor ~2~ barobar oshsa, narx ham ~2~ barobar oshadi. ~3~ tasi ~\\$6~ bo'lsa, ~6~ tasi ~\\$12~.", 'If the amount doubles, the price doubles. If ~3~ cost ~\\$6~, then ~6~ cost ~\\$12~.'), v: { k: 'ratio', a: 3, b: 6, scale: 1 }, q: ['prop_word', 1] },
      { x: L("Ikki teng kasrda **diagonallar** ko'paytmasi teng: ~\\frac23 = \\frac46~ va ~2 \\cdot 6 = 3 \\cdot 4~. Noma'lum sonni (uni ~x~ deb yozamiz) shu bilan topamiz.", 'In two equal fractions the **diagonal** products match: ~\\frac23 = \\frac46~ and ~2 \\cdot 6 = 3 \\cdot 4~. That is how we find an unknown number (we call it ~x~).'), v: { k: 'steps', m: ['\\frac{2}{3} = \\frac{x}{12}', '3 \\cdot x = 2 \\cdot 12', 'x = \\frac{24}{3}', 'x = 8'] }, q: ['prop_solve', 1] }],
    ex: [['prop_solve', 2], ['prop_word', 2]], g: ['prop_solve', 'prop_word', 'prop_money'], key: 1 });
})();
