# PARVOZ

Matematikani noldan placement testgacha o'rgatadigan bepul, ikki tilli (o'zbekcha va inglizcha) sayt.
Yo'l: Yerdan uchib, 8 sayyora va 99 bekatdan o'tib, tungi Nyu-Yorkka yetib borish.

**Ochish:** https://fourazkh-cell.github.io/parvoz-math/

*A free bilingual (Uzbek / English) math course from zero to a US college placement test. It runs entirely in the
browser: no server, no account, no tracking. English is one click away on the site.*

## Kompyuterga saqlash

1. Shu sahifada yashil **Code** tugmasi, keyin **Download ZIP**.
2. ZIP faylni oching (Extract All).
3. `index.html` faylini ikki marta bosing. Internet kerak emas.

Progress faqat brauzer ichida saqlanadi va hech qayerga yuborilmaydi. Veb-manzil bilan kompyuterdagi nusxaning
xotirasi alohida: biridan ikkinchisiga *Sozlamalar → Zaxira nusxa* va *Tiklash* orqali o'tiladi.

## Ichida nima bor

- 99 dars: arifmetika, pre-algebra, algebra 1 va 2, geometriya, trigonometriya, kompyuter ilmi uchun matematika
- 260 xil savol generatori: misollar tasodifiy va cheksiz, javob va yechim qadamlari kod bilan hisoblanadi
- Daraja testi, 10 savollik bekat sinovi (8 ta to'g'ri kerak), boss janglari, vaqtli placement simulyatori
- Oraliqli takrorlash, xatolar daftari, so'z kartochkalari, tezkor hisob o'yini, grafik chizuvchi, formulalar

Bu rasmiy placement test emas va hech bir universitet yoki test tashkilotiga aloqasi yo'q.

## Tekshirish (dasturchi uchun)

Python 3, `sympy`, `mpmath`, `playwright` va o'rnatilgan Google Chrome kerak.

    python tests/verify.py p1 p2 p3 p4 p5 p5b p6 p7 --n 350   # har generatordan 1050 misol, javob mustaqil hisoblanadi
    python tests/pictures.py 350                              # rasmdagi sonlar savol va javobga mosmi
    python tests/lang.py                                      # ikki tildagi matn to'liqmi
    python tests/extra.py                                     # klaviatura, tinch rejim, tezlik
    python tests/e2e.py start lesson boss backup exam tools phone   # haqiqiy brauzerda sinov

Fayllar tuzilishi: [docs/REJA.md](docs/REJA.md). Holat: [PROGRESS.md](PROGRESS.md).

## Litsenziyalar

[KaTeX](https://katex.org) (MIT) va [Archivo](https://github.com/Omnibus-Type/Archivo) shrifti (SIL OFL 1.1) loyiha
ichiga qo'shilgan; litsenziya matnlari `lib/` ichida.
