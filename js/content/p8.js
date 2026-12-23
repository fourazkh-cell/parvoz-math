/* 8-sayyora: Nyu-York — yakuniy takrorlash va placement testga tayyorgarlik */
(function () {
  'use strict';
  const KM = window.KM, { L, lesson, planet } = KM;
  planet(8, { t: L('Nyu-York', 'New York'), sub: L('Placement testga tayyorgarlik', 'Placement test prep'), color: '#3ECF8E',
    fact: L("Nyu-York metrosi ~24~ soat ishlaydi va dunyoda eng ko'p bekatga ega metrolardan biri.", 'The New York subway runs ~24~ hours a day and has more stations than almost any other metro.'),
    boss: L('Placement test', 'Placement Test') });
  const PL = { h1: [1, 2], h2: [3, 4], h3: [5], h4: [6, 7] };
  const mix = (id, t, why) => lesson(id, { t, why, mix: PL[id], terms: [], idea: [], ex: [], g: KM.lessons.filter((l) => PL[id].includes(l.planet) && l.key).reduce((a, l) => a.concat(l.g), []), key: 1 });
  mix('h1', L('Aralash: Arithmetic va Pre-Algebra', 'Mixed: Arithmetic and Pre-Algebra'), L("Testda mavzular aralash keladi. Eng qiyin joyi: qaysi usul kerakligini o'zing tanish.", 'On a test the topics come mixed. The hard part is spotting which method you need.'));
  mix('h2', L('Aralash: Algebra 1 va Geometriya', 'Mixed: Algebra 1 and Geometry'), L("Placement testdagi savollarning katta qismi shu ikki bo'limdan.", 'A large share of placement questions come from these two.'));
  mix('h3', L('Aralash: Algebra 2', 'Mixed: Algebra 2'), L("Kollejda birinchi semestr matematikasini shu bo'lim hal qiladi.", 'This section decides which college math course you start in.'));
  mix('h4', L('Aralash: Trigonometriya va CS', 'Mixed: Trigonometry and CS'), L("Oxirgi bekat oldidan eng yuqori mavzularni bir joyga yig'amiz.", 'The last stop before the city: the most advanced topics together.'));
})();
