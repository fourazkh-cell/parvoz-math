# PARVOZ — reja (mavzular ro'yxati va fayllar tuzilishi)

G'oya: Quyosh tizimi — bitta katta metro xaritasi. Har bo'lim — sayyora (metro chizig'i),
har dars — bekat, oxirgi bekat — tungi Nyu-York. Kema Yerdan uchib chiqadi va Yerga, Nyu-Yorkka qaytadi.

## Mavzular

1. **Merkuriy — Arithmetic**: a1 sonlar va xona qiymati · a2 qo'shish va ayirish · a3 ko'paytirish · a4 bo'lish va qoldiq ·
   a5 amallar tartibi · a6 bo'luvchi, karrali, tub son · a7 kasr nima · a8 kasrlarni qo'shish va ayirish · a9 aralash son ·
   a10 kasrlarni ko'paytirish va bo'lish · a11 o'nli kasr · a12 o'nli kasrlar bilan amallar · a13 kasr va o'nli kasr ·
   a14 foiz · a15 foiz o'zgarishi · a16 nisbat va tezlik · a17 proporsiya
2. **Venera — Pre-Algebra**: b1 manfiy sonlar · b2 modul · b3 butun sonlarni qo'shish/ayirish · b4 ko'paytirish/bo'lish ·
   b5 daraja · b6 kvadrat ildiz · b7 ifoda va o'zgaruvchi · b8 o'xshash hadlar · b9 taqsimot qonuni ·
   b10 bir qadamli tenglama · b11 ikki qadamli tenglama
3. **Mars — Algebra 1**: c1 ko'p qadamli tenglama · c2 kasrli tenglama · c3 matnli masalalar · c4 formuladan harfni topish ·
   c5 tengsizlik · c6 qo'sh tengsizlik va modulli tenglama · c7 koordinata tekisligi · c8 qiyalik · c9 y = mx + b ·
   c10 to'g'ri chiziq tenglamasini tuzish · c11 parallel va perpendikulyar · c12 sistema: o'rniga qo'yish ·
   c13 sistema: qo'shish usuli · c14 ikki o'zgaruvchili tengsizlik
4. **Yupiter — Geometry**: d1 burchaklar · d2 parallel chiziqlar · d3 uchburchak · d4 perimetr va yuza · d5 aylana va doira ·
   d6 hajm · d7 o'xshashlik · d8 Pifagor · d9 masofa va o'rta nuqta
5. **Saturn — Algebra 2**: e1 daraja xossalari · e2 nol va manfiy daraja · e3 ko'phad · e4 ko'phadlarni ko'paytirish ·
   e5 umumiy ko'paytuvchi · e6 x²+bx+c · e7 ax²+bx+c va kvadratlar ayirmasi · e8 kvadrat tenglama · e9 kvadrat formula ·
   e10 parabola · e11 ratsional ifoda · e12 ratsional ifodalar bilan amallar · e13 ratsional tenglama · e14 ildizlar ·
   e15 ildizli tenglama · e16 ratsional daraja · e17 funksiya · e18 aniqlanish sohasi · e19 kompozitsiya ·
   e20 teskari funksiya · e21 ko'rsatkichli funksiya · e22 logarifm · e23 logarifm xossalari · e24 ko'rsatkichli va log tenglama
6. **Uran — Precalculus va trigonometriya**: f1 radian · f2 sin/cos/tan · f3 maxsus uchburchaklar · f4 tomon va burchak topish ·
   f5 birlik aylana · f6 choraklar va ishora · f7 funksiya almashtirishlari · f8 sinus grafigi · f9 ayniyatlar ·
   f10 qo'shish formulalari · f11 trigonometrik tenglama
7. **Neptun — Computer Science uchun**: g1 to'plam · g2 Venn va sanash · g3 mantiq · g4 rostlik jadvali va De Morgan ·
   g5 ikkilikdan o'nlikka · g6 o'nlikdan ikkilikka · g7 o'n oltilik · g8 modul (qoldiq) arifmetikasi
8. **Yer — Placement tayyorgarlik**: h1–h4 aralash mashqlar, keyin vaqtli yakuniy test

## Fayllar

    index.html            kirish nuqtasi (oddiy <script>, modul va fetch yo'q — file:// da ishlaydi)
    css/                  ko'rinish
    lib/                  KaTeX va Archivo shrifti (internetsiz)
    js/core/              yordamchi kod: tasodif, kasr, ifoda tahlili, javob tekshirish, til, saqlash, ovoz
    js/viz/               jonli rasmlar: son o'qi, kasr, tarozi, grafik, birlik aylana ...
    js/content/           p1..p7 darslar va generatorlar, formulalar, kartalar
    js/ui/                ekranlar: bosh sahifa, xarita, dars, boss, o'yinlar, statistika ...
    tests/                Python + sympy mustaqil tekshiruvi va brauzer sinovlari
