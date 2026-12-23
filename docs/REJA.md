# PARVOZ — reja (mavzular va fayllar tuzilishi)

G'oya: Quyosh tizimi — bitta katta metro xaritasi. Har bo'lim — sayyora (metro chizig'i),
har dars — bekat, oxirgi bekat — tungi Nyu-York. Kema Yerdan uchib chiqadi va Yerga, Nyu-Yorkka qaytadi.

## Mavzular (saytdagi haqiqiy tartibda)

1. **Merkuriy — Arithmetic**: a1 Sonlar va xona qiymati · a2 Qo'shish va ayirish · a3 Ko'paytirish · a4 Bo'lish va qoldiq · a5 Amallar tartibi · a6 Bo'luvchi, karrali va tub sonlar · a7 Kasr nima · a8 Kasrlarni qo'shish va ayirish · a9 Aralash sonlar · a10 Kasrlarni ko'paytirish va bo'lish · a11 O'nli kasrlar · a12 O'nli kasrlar bilan amallar · a13 Kasr va o'nli kasr: bir sonning ikki yuzi · a14 Foiz · a15 Foiz o'zgarishi: chegirma, soliq, choychaqa · a16 Nisbat va tezlik · a17 Proporsiya
2. **Venera — Pre-Algebra**: b1 Manfiy sonlar · b2 Modul: noldan masofa · b3 Butun sonlarni qo'shish va ayirish · b4 Butun sonlarni ko'paytirish va bo'lish · b5 Daraja · b6 Kvadrat ildiz · b7 O'zgaruvchi va ifoda · b8 O'xshash hadlar · b9 Taqsimot qonuni · b10 Bir qadamli tenglama · b11 Ikki qadamli tenglama
3. **Mars — Algebra 1**: c1 Ko'p qadamli tenglamalar · c2 Kasrli tenglamalar · c3 Matnli masalalar · c4 Formuladan harfni topish · c5 Tengsizliklar · c6 Qo'sh tengsizlik va modulli tenglama · c7 Koordinata tekisligi · c8 Qiyalik · c9 To'g'ri chiziq: y = mx + b · c10 To'g'ri chiziq tenglamasini tuzish · c11 Parallel va perpendikulyar chiziqlar · c12 Sistema: grafik va o'rniga qo'yish · c13 Sistema: qo'shish usuli va masalalar · c14 Ikki o'zgaruvchili tengsizlik
4. **Yupiter — Geometry**: d1 Burchaklar · d2 Parallel chiziqlar va burchaklar · d3 Uchburchaklar · d4 Perimetr va yuza · d5 Aylana va doira · d6 Hajm va sirt · d7 O'xshashlik va masshtab · d8 Pifagor teoremasi · d9 Masofa va o'rta nuqta
5. **Saturn — Algebra 2**: e1 Daraja xossalari · e2 Nol va manfiy daraja, standart shakl · e14 Ildizlar bilan amallar · e16 Ratsional daraja · e3 Ko'phadlar · e4 Ko'phadlarni ko'paytirish · e5 Umumiy ko'paytuvchini chiqarish · e6 x^2 + bx + c ni ko'paytuvchilarga ajratish · e7 ax^2 + bx + c va maxsus holatlar · e8 Kvadrat tenglama: ko'paytuvchi va ildiz usuli · e9 Kvadrat formula va diskriminant · e10 Parabola · e11 Ratsional ifodalar · e12 Ratsional ifodalar bilan amallar · e13 Ratsional tenglamalar · e15 Ildizli tenglamalar · e17 Funksiya · e18 Aniqlanish va qiymatlar sohasi · e19 Funksiyalar kompozitsiyasi · e20 Teskari funksiya · e21 Ko'rsatkichli funksiya · e22 Logarifm · e23 Logarifm xossalari · e24 Ko'rsatkichli va logarifmik tenglamalar
6. **Uran — Precalculus va trigonometriya**: f1 Radian · f2 Sinus, kosinus, tangens · f3 Maxsus uchburchaklar · f4 Tomon va burchakni topish · f5 Birlik aylana · f6 Choraklar va ishoralar · f7 Funksiya almashtirishlari · f8 Sinus va kosinus grafigi · f9 Trigonometrik ayniyatlar · f10 Qo'shish va ikkilangan burchak formulalari · f12 Sinuslar va kosinuslar teoremasi · f11 Trigonometrik tenglamalar
7. **Neptun — Computer Science uchun**: g1 To'plamlar · g2 Venn diagrammasi va sanash · g3 Mantiq: va, yoki, emas · g4 Rostlik jadvali va De Morgan · g5 Ikkilik sanoq · g6 O'nlikdan ikkilikka va qo'shish · g7 O'n oltilik sanoq (hex) · g8 Modul arifmetikasi (qoldiq)
8. **Nyu-York — Placement tayyorgarlik**: h1 Aralash: Arithmetic va Pre-Algebra · h2 Aralash: Algebra 1 va Geometriya · h3 Aralash: Algebra 2 · h4 Aralash: Trigonometriya va CS

Tartibdagi farqlar: `e14` va `e16` (ildiz va ratsional daraja) kvadrat tenglamadan oldin turadi, chunki kvadrat
formula ildiz bilan ishlashni talab qiladi; `f12` (sinus va kosinus teoremasi) `f11` dan oldin.
Dars identifikatorlari (`a1`, `e14` ...) va generator nomlari **o'zgarmasin**: saqlangan progress shularga bog'langan.

## Fayllar

    index.html            kirish nuqtasi: oddiy <script>, modul va fetch yo'q, file:// da ishlaydi
    css/                  base (rang, shrift), ui (ekranlar), viz (jonli rasmlar)
    lib/                  KaTeX va Archivo shrifti (internetsiz)
    js/core/
      util.js             til, matn va formula chiqarish, takrorlanadigan tasodif (seed), kasrlar
      expr.js             foydalanuvchi yozgan ifodani o'qish va hisoblash
      answer.js           javob turlari, teng shakllar, tushunarli izohlar
      store.js            localStorage, versiya va ko'chirish, zaxira va tiklash
      progress.js         ochilish, oraliqli takrorlash, daraja, kema qismlari, reja va sana
      audio.js            tovushlar (kod yaratadi, fayl yo'q)
    js/viz/               jonli rasmlar: son o'qi, kasr, tarozi, grafik, birlik aylana, chiroqlar ...
    js/content/           p1..p7, p5b: darslar va savol generatorlari; formulas.js, cards.js
    js/ui/
      scene.js            kosmos, sayyoralar, kema, Nyu-York (canvas)
      kit.js              qobiq, menyu, oynalar, seans vaqti
      inputs.js           javob maydoni, matematik klaviatura
      question.js         bitta savol: maslahat, xato izohi, yechim, "Xato bor"
      lesson.js           dars bosqichlari
      quiz.js             daraja testi, boss, takrorlash, xatolar daftari, placement simulyatori
      pages.js            bosh sahifa, xarita, natijalar, reja, sozlamalar, yo'riqnoma
      tools.js            meteor o'yini, grafik chizuvchi, so'zlar, formulalar, kartalar, ustaxona
    sw.js, manifest.webmanifest   faqat veb-manzilda: internetsiz ochilish va "ilova" sifatida o'rnatish
    tests/                mustaqil tekshiruv (Python + sympy) va haqiqiy Chrome'dagi sinovlar

## Qoidalar

- Savol `[generator, seed, daraja]` bilan saqlanadi va shu uchtasidan aynan qayta tiklanadi.
- Javob har doim kod bilan hisoblanadi, qo'lda yozilmaydi.
- Matn `L("o'zbekcha", 'english')` yoki `U.T(...)` juftligi bo'lib yoziladi; `~...~` ichidagi narsa formula.
- Yangi generator qo'shilsa, unga `tests/v_pN.py` ichida mustaqil yechuvchi yoziladi.
- Repo ochiq: shaxsiy ma'lumot yozilmaydi.
