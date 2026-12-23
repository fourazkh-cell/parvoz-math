/* PARVOZ — "Metro kartalar" kolleksiyasi. Har sayyorada 6 ta, oxirgisi oltin (boss uchun). */
(function () {
  'use strict';
  const { L } = window.KM; const C = [];
  const add = (p, list) => list.forEach(([sy, t, d], i) => C.push({ id: `k${p}${i + 1}`, p, sy, t, d, gold: i === list.length - 1 }));
  add(1, [
    ['0', L('Nol', 'Zero'), L("Nol bilan amallar qoidasini yozib qoldirgan ilk olimlardan biri hind matematigi Brahmagupta edi: ~628~-yil.", 'One of the first people to write down rules for zero was the Indian mathematician Brahmagupta, in the year ~628~.')],
    ['176', L('Merkuriy kuni', 'A day on Mercury'), L("Merkuriyda bir quyosh chiqishidan keyingisigacha ~176~ Yer kuni o'tadi. Bu uning ikki yiliga teng!", 'From one sunrise to the next, Mercury takes ~176~ Earth days. That is two of its years!')],
    ['25¢', L('Quarter', 'Quarter'), L("AQSh tangalari: penny ~1~ sent, nickel ~5~, dime ~10~, quarter ~25~. To'rtta quarter: bir dollar.", 'US coins: a penny is ~1~ cent, a nickel ~5~, a dime ~10~ and a quarter ~25~. Four quarters make a dollar.')],
    ['1904', L('Metro ochildi', 'The subway opens'), L("Nyu-York metrosi ~1904~-yil ~27~-oktabrda ochilgan. Birinchi chipta ~5~ sent turgan.", 'The New York subway opened on October ~27~, ~1904~. The first ride cost ~5~ cents.')],
    ['A→B', L('Algoritm', 'Algorithm'), L("\"Algoritm\" so'zi al-Xorazmiy ismining lotincha yozilishidan kelib chiqqan.", 'The word "algorithm" comes from the Latin spelling of al-Khwarizmi’s name.')],
    ['20', L("Manxetten to'ri", 'The Manhattan grid'), L("Manxettenda shimoldan janubga ~20~ ta ko'cha taxminan bir mil (~1.6~ km). Ko'cha raqamlarini ayirib, masofani chamalasa bo'ladi.", 'In Manhattan, ~20~ streets north to south make about one mile (~1.6~ km). Subtract street numbers and you can estimate distance.')],
  ]);
  add(2, [
    ['±', L("Qizil va qora cho'plar", 'Red and black rods'), L("Qadimgi Xitoyda musbat sonlar qizil, manfiylari qora cho'plar bilan hisoblangan.", 'In ancient China, positive numbers were counted with red rods and negative ones with black rods.')],
    ['465°', L('Eng issiq sayyora', 'The hottest planet'), L("Venera yuzasi taxminan ~465~ gradus Selsiy: qo'rg'oshin erib ketadi.", 'The surface of Venus is about ~465~ degrees Celsius: hot enough to melt lead.')],
    ['↺', L('Teskari aylanish', 'Spinning backwards'), L("Venera ko'p sayyoralarga teskari aylanadi: u yerda Quyosh g'arbdan chiqadi.", 'Venus spins the opposite way from most planets, so the Sun rises in the west there.')],
    ['√', L('Ildiz belgisi', 'The root sign'), L("~\\sqrt{\\,}~ belgisi bosma kitobda birinchi marta ~1525~-yilda paydo bo'lgan.", 'The ~\\sqrt{\\,}~ sign first appeared in a printed book in ~1525~.')],
    ['=', L('Tenglik belgisi', 'The equals sign'), L("Uni ~1557~-yilda Robert Recorde o'ylab topgan: \"ikki parallel chiziqdan ko'ra teng narsa bo'lmaydi\".", 'Robert Recorde invented it in ~1557~, reasoning that nothing is more equal than two parallel lines.')],
    ['°F', L('Farengeyt', 'Fahrenheit'), L("AQShda harorat Farengeytda o'lchanadi: ~F = \\frac{9}{5}C + 32~. Suv ~32^\\circ~ da muzlaydi, ~212^\\circ~ da qaynaydi.", 'The US measures temperature in Fahrenheit: ~F = \\frac{9}{5}C + 32~. Water freezes at ~32^\\circ~ and boils at ~212^\\circ~.')],
  ]);
  add(3, [
    ['جبر', L('Al-jabr', 'Al-jabr'), L("\"Algebra\" so'zi al-Xorazmiyning IX asrdagi kitobi nomidan: \"al-jabr\", ya'ni tiklash, joyiga qaytarish.", 'The word "algebra" comes from the title of al-Khwarizmi’s 9th-century book: "al-jabr", restoring.')],
    ['x, y', L('Dekart', 'Descartes'), L("Rene Dekart ~1637~-yilda algebra bilan geometriyani birlashtirdi. Koordinatalar shuning uchun \"Cartesian\" deyiladi.", 'In ~1637~ René Descartes joined algebra and geometry. That is why coordinates are called Cartesian.')],
    ['24:39', L('Mars kuni', 'A day on Mars'), L("Marsdagi bir kun \"sol\" deyiladi va Yernikidan taxminan ~40~ daqiqa uzun.", 'A day on Mars is called a "sol". It is about ~40~ minutes longer than ours.')],
    ['38%', L('Yengil qadam', 'Light steps'), L("Marsda og'irliging Yerdagining taxminan ~38\\%~ i bo'ladi.", 'On Mars you would weigh about ~38\\%~ of your weight on Earth.')],
    ['1883', L("Bruklin ko'prigi", 'Brooklyn Bridge'), L("~1883~-yilda ochilgan. Asosiy oralig'i ~486~ metr: o'sha paytda dunyodagi eng uzuni.", 'It opened in ~1883~. Its main span of ~486~ meters was the longest in the world at the time.')],
    ['x = 0', L('Beshinchi avenyu', 'Fifth Avenue'), L("Manxettenda Beshinchi avenyu ko'chalarni \"West\" va \"East\"ga ajratadi: xuddi ~y~ o'qiday.", 'In Manhattan, Fifth Avenue splits the streets into West and East, just like the ~y~-axis.')],
  ]);
  add(4, [
    ['π', L('Pi kuni', 'Pi Day'), L("AQShda sana oy/kun tartibida yoziladi, shuning uchun ~14~-mart (~3/14~) Pi kuni.", 'Americans write dates as month/day, so March ~14~ (~3/14~) is Pi Day.')],
    ['∠', L('Yevklid', 'Euclid'), L("Yevklidning \"Negizlar\" kitobi miloddan avvalgi ~300~-yillar atrofida yozilgan va ikki ming yildan ortiq darslik bo'lib kelgan.", 'Euclid wrote the "Elements" around ~300~ BC. It was used as a textbook for over two thousand years.')],
    ['11×', L('Yupiter', 'Jupiter'), L("Yupiterning diametri Yernikidan taxminan ~11~ marta katta.", 'Jupiter is about ~11~ times as wide as Earth.')],
    ['R', L('Beruniy', 'Al-Biruni'), L("Beruniy tog' balandligi va ufqning pasayish burchagini o'lchab, Yer radiusini hisoblagan. Bor-yo'g'i uchburchak!", 'Al-Biruni worked out the radius of the Earth from the height of a mountain and the dip of the horizon. Just a triangle!')],
    ['◣', L('Flatiron', 'Flatiron Building'), L("~1902~-yilda qurilgan uchburchak bino. Shakli dazmolga o'xshagani uchun shunday nomlangan.", 'A triangular tower from ~1902~, named for looking like a clothes iron.')],
    ['381', L('Empire State Building', 'Empire State Building'), L("Tomigacha ~381~ metr, ~102~ qavat. ~1931~-yildan taxminan ~40~ yil dunyodagi eng baland bino bo'lgan.", '~381~ meters to the roof, ~102~ floors. From ~1931~ it was the tallest building in the world for about ~40~ years.')],
  ]);
  add(5, [
    ['x³', L('Umar Xayyom', 'Omar Khayyam'), L("Shoir Umar Xayyom kub tenglamalarni parabola va aylananing kesishgan nuqtasi orqali yechgan.", 'The poet Omar Khayyam solved cubic equations by finding where a parabola meets a circle.')],
    ['0.69', L('Suzadigan sayyora', 'The floating planet'), L("Saturnning o'rtacha zichligi suvnikidan kam: ~0.69~ g/cm³.", 'Saturn is less dense than water on average: ~0.69~ g/cm³.')],
    ['log', L('Jon Neper', 'John Napier'), L("Logarifmlarni ~1614~-yilda e'lon qilgan. Ular ko'paytirishni qo'shishga aylantirib, astronomlar ishini yengillatgan.", 'He published logarithms in ~1614~. They turned multiplication into addition and saved astronomers years of work.')],
    ['e', L('e soni', 'The number e'), L("~e \\approx 2.71828~. Uzluksiz o'sish bor joyda chiqadi: bank foizi, aholi soni, radioaktiv yemirilish.", '~e \\approx 2.71828~. It appears wherever growth is continuous: interest, populations, radioactive decay.')],
    ['2⁶⁴', L("Shaxmat taxtasidagi don", 'Grains on a chessboard'), L("Har katakka ikki baravar ko'p don qo'yilsa, jami ~2^{64} - 1~ ta: taxminan ~18~ kvintillion.", 'Double the grains on every square and you need ~2^{64} - 1~ in total: about ~18~ quintillion.')],
    ['4 cm', L("Verrazzano ko'prigi", 'Verrazzano Bridge'), L("Minoralarining tepasi pastidan taxminan ~4~ santimetr uzoqroq turadi: Yerning egriligi hisobga olingan.", 'The tops of its towers are about ~4~ centimeters farther apart than the bases, because the Earth is curved.')],
  ]);
  add(6, [
    ['sin', L("\"Sinus\" so'zi", 'The word "sine"'), L("Sanskritcha so'z arab tiliga, undan lotinchaga o'tgan. Tarjimada adashib, \"sinus\" (qo'yin, egat) bo'lib qolgan.", 'A Sanskrit word passed into Arabic and then Latin, where a mix-up turned it into "sinus", a fold or bay.')],
    ['1018', L("Ulug'bek", 'Ulugh Beg'), L("Samarqand rasadxonasida ~1018~ ta yulduz katalogi va juda aniq sinus jadvallari tuzilgan (~1437~).", 'At his Samarkand observatory, a catalog of ~1018~ stars and very precise sine tables were made (~1437~).')],
    ['98°', L('Yonboshlagan sayyora', 'The sideways planet'), L("Uranning o'qi taxminan ~98^\\circ~ og'gan: u Quyosh atrofida yumalab ketayotgandek aylanadi.", 'Uranus is tilted by about ~98^\\circ~, so it seems to roll around the Sun.')],
    ['440', L('Lya notasi', 'The note A'), L("Musiqachilar cholg'uni ~440~ Hz ga sozlaydi: havo sekundiga ~440~ marta sinusoida bo'ylab tebranadi.", 'Musicians tune to ~440~ Hz: the air moves in a sine wave ~440~ times a second.')],
    ['29°', L('Manhattanhenge', 'Manhattanhenge'), L("Manxetten ko'chalari shimoldan taxminan ~29^\\circ~ burilgan. Shuning uchun yiliga ikki marta quyosh aynan ko'cha oxirida botadi.", 'Manhattan’s grid is turned about ~29^\\circ~ from true north, so twice a year the Sun sets exactly at the end of the streets.')],
    ['319', L('Chrysler Building', 'Chrysler Building'), L("~1930~-yilda qurilgan, ~319~ metr. Atigi ~11~ oy dunyodagi eng baland bino bo'lgan.", 'Finished in ~1930~ at ~319~ meters, it was the tallest building in the world for only ~11~ months.')],
  ]);
  add(7, [
    ['1843', L('Ada Lavleys', 'Ada Lovelace'), L("~1843~-yilda hali qurilmagan mashina uchun algoritm yozgan. Ko'pchilik uni birinchi dasturchi deb biladi.", 'In ~1843~ she wrote an algorithm for a machine that did not exist yet. Many call her the first programmer.')],
    ['T/F', L('Jorj Bul', 'George Boole'), L("Mantiqni algebraga aylantirgan (~1854~). Dasturlashdagi ~\\text{boolean}~ turi uning nomi bilan ataladi.", 'He turned logic into algebra (~1854~). The ~\\text{boolean}~ type in programming is named after him.')],
    ['1846', L('Qalam uchidagi sayyora', 'Found on paper'), L("Neptunni avval hisob-kitob bilan topishgan, keyin teleskopda ko'rishgan (~1846~).", 'Neptune was found by calculation first and seen through a telescope after (~1846~).')],
    ['bug', L('Haqiqiy bug', 'A real bug'), L("~1947~-yilda Harvard Mark II kompyuterida haqiqiy kuya topilib, daftarga yopishtirib qo'yilgan.", 'In ~1947~ a real moth was found inside the Harvard Mark II computer and taped into the logbook.')],
    ['#FFC21A', L('Taksi rangi', 'Taxi yellow'), L("Saytdagi sariq rang kodi shu. Olti xonali hex bilan ~16_777_216~ xil rang yozish mumkin.", 'This is the code of the yellow on this site. Six hex digits can write ~16_777_216~ colors.')],
    ['A.T.', L('Alan Tyuring', 'Alan Turing'), L("~1936~-yilda qog'ozda ixtiro qilgan xayoliy mashinasi bugungi hamma kompyuterlarning nazariy asosi.", 'The imaginary machine he described in ~1936~ is the theory behind every computer today.')],
  ]);
  add(8, [
    ['93', L('Ozodlik haykali', 'Statue of Liberty'), L("Yerdan mash'alagacha ~93~ metr. ~1886~-yilda ochilgan, Fransiyaning sovg'asi.", '~93~ meters from the ground to the torch. Opened in ~1886~, a gift from France.')],
    ['843', L('Central Park', 'Central Park'), L("~843~ akr, taxminan ~3.4~ kvadrat kilometr yashil hudud shahar o'rtasida.", '~843~ acres, about ~3.4~ square kilometers of green in the middle of the city.')],
    ['1776', L('One World Trade Center', 'One World Trade Center'), L("Balandligi ~1776~ fut (~541~ metr): AQSh mustaqilligi e'lon qilingan yil.", 'It is ~1776~ feet tall (~541~ meters): the year of American independence.')],
    ['5', L('Besh tuman', 'Five boroughs'), L('Manhattan, Brooklyn, Queens, The Bronx va Staten Island: Nyu-York shu beshtadan iborat.', 'Manhattan, Brooklyn, Queens, the Bronx and Staten Island: together they are New York.')],
    ['42 St', L('Times Square', 'Times Square'), L("~1904~-yilda \"The New York Times\" gazetasi shu yerga ko'chgach, maydon uning nomini olgan.", 'It took its name in ~1904~, when The New York Times moved in.')],
    ['NYC', L('Yetib kelding', 'You made it'), L("~99~ bekat, ~8~ boss. Bu karta faqat butun yo'lni bosib o'tganlarda bor.", '~99~ stations, ~8~ bosses. Only those who travel the whole line own this card.')],
  ]);
  window.KM.cards = C;
})();
