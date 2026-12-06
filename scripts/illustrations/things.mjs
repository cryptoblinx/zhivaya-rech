import {
  C, at, book, bottle, busBody, car, circle, clock, coin, ellipse, ground, line, path, personAt, poly, rect, screen, shadow, star, text, wheel, heart, note, sun,
} from "./lib.mjs";

const road = () => rect(10, 100, 108, 18, C.gray) + [18, 50, 82, 114].map((x) => rect(x, 108, 16, 3, C.cream, 1.5)).join("");
const banknote = (x, y, fill, label, s = 1) =>
  at(rect(24, 44, 80, 40, fill, 5) + `<rect x="30" y="50" width="68" height="28" rx="3" fill="none" stroke="${C.ink}33" stroke-width="2"/>` + circle(64, 64, 11, C.cream + "aa") + text(64, 69, label, C.ink, 14), x, y, s);
const pages = (x, y, w, h, fill = C.cream) => rect(x, y, w, h, fill, 3);
const lines = (x, y, w, n, gap = 7, color = C.gray) => [...Array(n)].map((_, i) => rect(x, y + i * gap, w * (i % 3 === 2 ? 0.6 : 1), 3, color, 1.5)).join("");
const shoe = (x, y, s, fill) => at(path("M24 70 Q24 52 34 50 L46 52 Q52 66 72 70 L100 76 Q108 80 104 90 H24Z", fill) + rect(24, 88, 82, 6, C.cream, 3) + line("M44 58 L52 56 M48 64 L56 62", C.cream, 2.5), x, y, s);
const stringsInstrument = (body, neck, s = 1, x = 64, y = 64, bow = false) =>
  at(
    line("M64 12 V70", C.dbrown, 7) + rect(58, 6, 12, 12, C.dbrown, 3) +
      path("M64 50 Q40 46 42 66 Q44 76 50 78 Q38 86 44 102 Q52 118 64 116 Q76 118 84 102 Q90 86 78 78 Q84 76 86 66 Q88 46 64 50Z", body) +
      rect(60, 70, 8, 3, C.ink) + rect(56, 98, 16, 4, C.ink, 2) + line("M62 14 V100 M66 14 V100", C.cream, 1) +
      (bow ? line("M24 30 L104 96", C.cream, 2.5) + line("M24 30 L28 26", C.dbrown, 4) : ""),
    x, y, s,
  );

export default {
  машина: () => road() + car({ y: 100 }),
  такси: () => road() + car({ body: C.yellow, y: 100 }) + rect(54, 46, 20, 9, C.ink, 2) + text(64, 54, "TAXI", C.yellow, 7) + [26, 34, 42].map((x, i) => rect(x, 80, 6, 6, i % 2 ? C.ink : C.cream)).join(""),
  "водить машину": () => road() + car({ body: C.blue, y: 100 }) + circle(60, 60, 7, C.skin) + path("M53 58 Q53 50 60 50 Q67 50 67 58Z", C.dbrown) + `<circle cx="72" cy="66" r="6" fill="none" stroke="${C.ink}" stroke-width="3"/>`,
  автобус: () => road() + at(busBody({ body: C.orange, stripe: C.yellow }), 64, 102, 1, 64, 102) + rect(100, 42, 10, 20, C.blue, 3),
  троллейбус: () => road() + at(busBody({ body: C.blue, stripe: C.cream, poles: true }), 64, 102, 1, 64, 102),
  трамвай: () => rect(10, 100, 108, 18, C.gray) + line("M10 104 H118 M10 112 H118", C.lgray, 2) + line("M10 12 H118", C.lgray, 2) + line("M64 30 L56 12 L72 12", C.lgray, 3) +
    rect(18, 30, 92, 64, C.red, 12) + [26, 50, 74].map((x) => rect(x, 38, 20, 22, C.cream, 3)).join("") + rect(94, 38, 10, 40, C.cream, 3) + rect(18, 70, 92, 5, C.yellow) + wheel(38, 98, 8) + wheel(90, 98, 8),
  метро: () => rect(10, 10, 108, 108, C.ink) + path("M10 118 V70 Q64 30 118 70 V118Z", C.violet) + rect(40, 62, 48, 46, C.lilac, 10) + rect(46, 70, 36, 18, C.blue, 4) + circle(52, 96, 4, C.yellow) + circle(76, 96, 4, C.yellow) +
    circle(64, 28, 13, C.red) + text(64, 34, "M", C.white, 16),
  поезд: () => rect(10, 102, 108, 16, C.gray) + line("M10 108 H118", C.lgray, 2) + path("M14 98 V50 Q14 36 28 36 H80 Q104 36 112 70 V98Z", C.dgreen) + rect(24, 46, 18, 18, C.blue, 3) + rect(50, 46, 18, 18, C.blue, 3) + path("M80 46 H92 Q100 50 104 64 H80Z", C.blue) +
    rect(14, 74, 98, 6, C.yellow) + wheel(32, 100, 8) + wheel(64, 100, 8) + wheel(94, 100, 8) + circle(108, 86, 3, C.yellow),
  мотоцикл: () => road() + wheel(32, 92, 14) + wheel(96, 92, 14) + path("M32 92 L52 68 H80 L96 92 M52 68 L62 92 H80", C.red + "00") + line("M32 92 L50 66 H78 L96 92", C.ink, 5) + path("M46 66 Q50 54 64 56 H80 L84 66Z", C.red) +
    path("M60 56 Q70 48 84 52 L80 58Z", C.ink) + line("M84 56 L92 40 H100", C.lgray, 4) + rect(66, 70, 16, 10, C.lgray, 3),
  велосипед: () => road() + `<circle cx="34" cy="86" r="18" fill="none" stroke="${C.ink}" stroke-width="5"/><circle cx="94" cy="86" r="18" fill="none" stroke="${C.ink}" stroke-width="5"/>` +
    line("M34 86 L52 60 H84 L94 86 M52 60 L64 86 L84 60 M64 86 H34", C.green, 5) + line("M48 52 H60 M84 60 L80 46 H92", C.ink, 5) + circle(64, 86, 4, C.lgray),
  авария: () => road() + at(car({ body: C.blue }), 40, 100, 0.6, 64, 96) + g2(at(car({ body: C.orange }), 64, 96, 1), "translate(88 100) scale(-0.6 0.6) translate(-64 -96)") + poly("64,60 70,72 82,70 74,80 80,92 66,84 58,94 58,82 46,78 58,72", C.yellow) + poly("64,68 67,76 74,76 68,80 70,86 64,82 60,86 61,80 56,76 62,75", C.red),
  бензин: () => rect(34, 26, 46, 80, C.red, 6) + rect(40, 34, 34, 22, C.cream, 3) + text(57, 50, "95", C.ink, 12) + rect(28, 104, 58, 6, C.gray, 3) + line("M80 44 H90 Q96 44 96 50 V82 Q96 88 90 88", C.ink, 4) + path("M86 86 h10 l2 16 h-14Z", C.ink) + path("M60 70 q-8 12 0 16 q8 -4 0 -16Z", C.yellow),

  книга: () => shadow(64, 108, 34) + book({ cover: C.orange }),
  роман: () => shadow(64, 108, 34) + book({ cover: C.red }) + heart(66, 78, 0.18, C.cream),
  словарь: () => shadow(64, 108, 34) + book({ cover: C.dblue, title: "А–Я" }),
  журнал: () => rect(32, 18, 64, 92, C.purple, 4) + text(64, 38, "ЖУРНАЛ", C.cream, 10) + circle(64, 72, 20, C.lilac) + circle(64, 66, 8, C.skin) + path("M50 92 Q50 76 64 76 Q78 76 78 92Z", C.orange) + rect(40, 98, 30, 4, C.cream, 2),
  газета: () => path("M22 26 H98 V102 Q98 108 92 108 H28 Q22 108 22 102Z", C.cream) + path("M98 40 H108 V100 Q108 108 100 108 H92", C.lgray) + rect(30, 34, 60, 10, C.ink, 2) + rect(30, 52, 28, 22, C.gray, 2) + lines(62, 52, 28, 4) + lines(30, 82, 60, 3),
  новости: () => screen({ x: 16, y: 22, w: 96, h: 70, glow: C.dblue }) + rect(22, 70, 84, 14, C.red) + lines(26, 75, 50, 1, 7, C.cream) + circle(46, 48, 10, C.skin) + path("M32 70 Q32 58 46 58 Q60 58 60 70Z", C.ink) + rect(70, 36, 30, 22, C.lilac, 3) + rect(54, 92, 20, 10, C.ink) + rect(44, 100, 40, 6, C.ink, 3),
  письмо: () => rect(18, 34, 92, 62, C.cream, 6) + path("M18 40 L64 72 L110 40", C.ink + "00") + line("M20 38 L64 70 L108 38", C.lgray, 4) + rect(86, 42, 16, 18, C.red, 2) + star(94, 51, 5, C.yellow),
  открытка: () => g2(rect(16, 28, 96, 70, C.cream, 4) + rect(22, 34, 46, 58, C.blue, 2) + sun(45, 52, 7) + path("M22 92 L40 70 L52 82 L60 74 L68 84 V92Z", C.dgreen) + line("M76 54 H104 M76 66 H104 M76 78 H100", C.gray, 2) + rect(90, 36, 14, 12, C.red, 1), "rotate(-6 64 64)"),
  ручка: () => g2(rect(56, 14, 16, 84, C.dblue, 6) + rect(58, 14, 12, 18, C.blue, 4) + rect(70, 20, 4, 30, C.lgray, 2) + poly("56,98 72,98 64,116", C.cream) + circle(64, 114, 2, C.ink), "rotate(30 64 64)"),
  карандаш: () => g2(rect(56, 22, 16, 72, C.yellow) + rect(56, 14, 16, 10, C.red, 3) + rect(56, 22, 16, 4, C.lgray) + poly("56,94 72,94 64,114", C.cream) + poly("61,106 67,106 64,114", C.ink) + rect(62, 26, 4, 68, C.orange), "rotate(30 64 64)"),
  сумка: () => line("M44 50 Q44 18 64 18 Q84 18 84 50", C.dbrown, 6) + path("M26 50 H102 L96 106 Q96 110 90 110 H38 Q32 110 32 106Z", C.brown) + rect(26, 50, 76, 14, C.dbrown, 3) + rect(58, 58, 12, 12, C.yellow, 3),
  стол: () => shadow(64, 110, 46) + rect(16, 54, 96, 12, C.brown, 4) + rect(22, 64, 84, 6, C.dbrown) + line("M26 68 V108 M102 68 V108", C.brown, 7) + ellipse(84, 50, 10, 3, C.lgray) + path("M78 50 h12 v-10 h-12Z", C.cream) + rect(32, 46, 22, 8, C.red, 2),
  мебель: () => ground(C.dbrown) + rect(16, 74, 46, 26, C.orange, 6) + rect(12, 64, 10, 36, C.orange, 4) + rect(56, 64, 10, 36, C.orange, 4) + rect(74, 22, 40, 82, C.brown, 3) + line("M94 24 V102", C.dbrown, 2) + circle(90, 64, 2, C.yellow) + circle(98, 64, 2, C.yellow) + line("M38 64 V40", C.lgray, 3) + path("M28 40 H48 L44 28 H32Z", C.yellow),
  диван: () => shadow(64, 108, 50) + rect(22, 40, 84, 40, C.purple, 12) + rect(14, 62, 100, 30, C.violet, 10) + rect(10, 56, 18, 40, C.purple, 8) + rect(100, 56, 18, 40, C.purple, 8) + line("M64 66 V90", C.purple, 3) + line("M20 96 V104 M108 96 V104", C.dbrown, 5) + rect(30, 48, 22, 18, C.yellow, 6),
  окно: () => rect(22, 16, 84, 92, C.cream, 6) + rect(30, 24, 68, 76, C.blue, 2) + sun(80, 44, 8) + circle(48, 70, 0, C.ink) + path("M30 100 V80 Q46 68 60 80 Q76 70 98 82 V100Z", C.green) + line("M64 24 V100 M30 62 H98", C.cream, 5) + rect(16, 104, 96, 8, C.lgray, 3),
  календарь: () => rect(20, 26, 88, 82, C.cream, 8) + path("M20 46 V34 Q20 26 28 26 H100 Q108 26 108 34 V46Z", C.red) + rect(38, 16, 8, 20, C.lgray, 4) + rect(82, 16, 8, 20, C.lgray, 4) +
    [...Array(15)].map((_, i) => rect(28 + (i % 5) * 16, 54 + Math.floor(i / 5) * 16, 10, 10, i === 8 ? C.orange : C.lilac, 2)).join(""),
  билет: () => g2(path("M14 40 H114 V56 Q106 56 106 64 Q106 72 114 72 V88 H14 V72 Q22 72 22 64 Q22 56 14 56Z", C.yellow) + line("M86 42 V86", C.orange, 3, 'stroke-dasharray="4 4"') + text(52, 70, "★", C.orange, 18) + lines(30, 50, 40, 1, 6, C.orange) + lines(30, 78, 40, 1, 6, C.orange), "rotate(-10 64 64)"),
  компьютер: () => screen({ x: 18, y: 18, w: 92, h: 64, glow: C.blue, content: rect(30, 30, 30, 6, C.cream, 3) + rect(30, 42, 46, 4, C.lilac, 2) + rect(30, 50, 38, 4, C.lilac, 2) + rect(80, 30, 18, 22, C.yellow, 3) }) + rect(56, 82, 16, 14, C.lgray) + rect(36, 94, 56, 8, C.lgray, 4) + rect(26, 106, 60, 8, C.cream, 3) + ellipse(98, 110, 6, 4, C.cream),
  телевизор: () => screen({ x: 14, y: 24, w: 100, h: 66, glow: C.dblue, content: sun(48, 50, 8) + path("M20 84 L48 60 L66 76 L80 64 L108 84Z", C.green) }) + line("M48 24 L36 8 M80 24 L92 8", C.lgray, 3) + line("M44 90 L36 106 M84 90 L92 106", C.ink, 5),
  телефон: () => rect(40, 12, 48, 104, C.ink, 12) + rect(44, 22, 40, 80, C.blue, 4) + rect(58, 16, 12, 3, C.gray, 1.5) + circle(64, 109, 4, C.gray) + [...Array(6)].map((_, i) => rect(49 + (i % 3) * 11, 34 + Math.floor(i / 3) * 14, 8, 8, [C.red, C.yellow, C.green, C.purple, C.orange, C.cream][i], 2)).join(""),
  радио: () => line("M86 40 L100 12", C.lgray, 3) + rect(16, 40, 96, 64, C.orange, 10) + circle(46, 72, 20, C.dbrown) + [...Array(9)].map((_, i) => circle(38 + (i % 3) * 8, 64 + Math.floor(i / 3) * 8, 2, C.orange)).join("") + rect(74, 52, 30, 14, C.cream, 3) + line("M86 52 V66", C.red, 2) + circle(80, 84, 6, C.ink) + circle(98, 84, 6, C.ink),
  диск: () => circle(64, 64, 46, C.lgray) + circle(64, 64, 46, C.purple + "66") + path("M64 18 A46 46 0 0 1 110 64 H84 A20 20 0 0 0 64 44Z", C.blue + "88") + path("M18 64 A46 46 0 0 0 64 110 V84 A20 20 0 0 1 44 64Z", C.yellow + "66") + circle(64, 64, 14, C.cream) + circle(64, 64, 6, C.tile),
  фотоальбом: () => rect(18, 22, 92, 84, C.brown, 6) + rect(26, 30, 76, 68, C.cream, 3) + rect(32, 36, 30, 24, C.blue, 2) + sun(54, 44, 4) + rect(66, 40, 30, 22, C.green, 2) + rect(36, 66, 28, 26, C.purple, 2) + circle(50, 76, 6, C.skin) + rect(68, 68, 28, 22, C.orange, 2),
  сканер: () => rect(16, 58, 96, 40, C.lgray, 8) + path("M16 58 L24 34 H104 L112 58Z", C.gray) + rect(24, 66, 80, 6, C.blue, 3) + rect(24, 66, 80, 6, C.blue + "88", 3) + circle(98, 86, 4, C.green) + rect(30, 26, 54, 12, C.cream, 1),
  кондиционер: () => rect(16, 24, 96, 40, C.cream, 10) + rect(24, 50, 80, 6, C.lgray, 3) + circle(98, 34, 3, C.green) + line("M36 72 q-4 10 0 20 M56 72 q-4 10 0 20 M76 72 q-4 10 0 20 M96 72 q-4 10 0 20", C.blue, 4) + line("M24 40 H70", C.lgray, 2),
  холодильник: () => rect(32, 10, 64, 104, C.cream, 10) + line("M32 46 H96", C.lgray, 3) + rect(40, 22, 5, 16, C.gray, 2.5) + rect(40, 56, 5, 26, C.gray, 2.5) + rect(70, 60, 14, 12, C.yellow, 2) + circle(80, 26, 5, C.red) + rect(66, 84, 18, 8, C.blue, 2),
  посуда: () => ellipse(64, 100, 46, 10, C.shadow) + ellipse(50, 92, 32, 9, C.cream) + ellipse(50, 90, 22, 5, C.lgray) + path("M70 60 H104 V78 a17 14 0 0 1 -34 0z", C.blue) + line("M104 66 a7 7 0 0 1 0 14", C.blue, 5) +
    line("M28 40 V84 M22 40 V52 Q22 58 28 58 Q34 58 34 52 V40", C.lgray, 3) + line("M40 40 V84 M40 40 Q48 46 46 60 H40", C.lgray, 3),
  ключ: () => g2(circle(40, 64, 20, C.yellow) + circle(40, 64, 8, C.tile) + rect(56, 58, 54, 12, C.yellow, 4) + rect(88, 70, 8, 12, C.yellow, 2) + rect(100, 70, 8, 16, C.yellow, 2), "rotate(-30 64 64)"),
  ключи: () => circle(64, 30, 14, "none") + `<circle cx="64" cy="30" r="13" fill="none" stroke="${C.lgray}" stroke-width="4"/>` +
    g2(rect(58, 40, 12, 52, C.yellow, 3) + rect(48, 76, 10, 6, C.yellow) + rect(48, 86, 10, 6, C.yellow) + circle(64, 46, 9, C.yellow), "rotate(20 64 30)") + g2(rect(58, 40, 12, 52, C.lgray, 3) + rect(70, 76, 10, 6, C.lgray) + rect(70, 86, 10, 6, C.lgray) + circle(64, 46, 9, C.lgray), "rotate(-25 64 30)"),
  деньги: () => banknote(56, 72, C.green, "₽", 0.9) + banknote(64, 60, C.sage, "₽", 0.9) + coin(96, 96, 14, C.yellow, "₽") + coin(26, 100, 10, C.yellow),
  рубль: () => coin(64, 64, 44, C.yellow) + circle(64, 64, 36, C.orange + "44") + text(64, 82, "₽", C.dbrown, 52),
  доллар: () => banknote(64, 64, C.sage, "$", 1.15),
  евро: () => coin(64, 64, 44, C.lgray) + circle(64, 64, 32, C.yellow) + text(64, 82, "€", C.dbrown, 48),
  скидки: () => g2(path("M30 30 H80 L110 60 L72 98 L30 56Z", C.red) + circle(46, 44, 6, C.cream) + text(72, 76, "%", C.cream, 32), "rotate(10 64 64)") + text(30, 108, "-50", C.yellow, 18),
  терминал: () => rect(36, 14, 56, 100, C.ink, 10) + rect(42, 22, 44, 30, C.green, 4) + text(64, 42, "₽", C.ink, 18) + [...Array(9)].map((_, i) => rect(44 + (i % 3) * 14, 60 + Math.floor(i / 3) * 12, 12, 9, C.lgray, 2)).join("") + g2(rect(72, 76, 40, 26, C.blue, 4) + rect(76, 82, 10, 8, C.yellow, 2), "rotate(-15 92 88)"),
  виза: () => rect(26, 16, 76, 96, C.dred ?? C.red, 6) + text(64, 44, "VISA", C.yellow, 14) + circle(64, 70, 14, C.yellow + "00") + `<circle cx="64" cy="70" r="13" fill="none" stroke="${C.yellow}" stroke-width="3"/>` + line("M51 70 H77 M64 57 V83", C.yellow, 2) + rect(70, 86, 30, 20, C.purple, 3) + text(85, 100, "✓", C.cream, 12),
  права: () => rect(16, 32, 96, 64, C.lilac, 8) + rect(16, 32, 96, 14, C.dblue, 8) + rect(16, 40, 96, 6, C.dblue) + rect(24, 54, 30, 34, C.cream, 3) + circle(39, 66, 7, C.skin) + path("M28 88 Q28 76 39 76 Q50 76 50 88Z", C.orange) + lines(60, 56, 44, 4, 8, C.violet),
  аспирин: () => rect(30, 48, 46, 62, C.cream, 6) + rect(28, 34, 50, 16, C.red, 4) + rect(36, 62, 34, 30, C.white) + rect(48, 68, 10, 18, C.red) + rect(44, 72, 18, 10, C.red) + circle(92, 92, 12, C.white) + line("M84 92 H100", C.lgray, 2.5) + circle(98, 66, 8, C.white),
  часы: () => clock(64, 60, 30) + rect(54, 18, 20, 6, C.violet, 2) + rect(54, 96, 20, 22, C.violet, 3) + rect(54, 6, 20, 14, C.violet, 3),
  очки: () => `<circle cx="40" cy="64" r="20" fill="${C.blue}55" stroke="${C.ink}" stroke-width="6"/><circle cx="88" cy="64" r="20" fill="${C.blue}55" stroke="${C.ink}" stroke-width="6"/>` + line("M58 60 Q64 54 70 60 M20 60 L10 50 M108 60 L118 50", C.ink, 5) + line("M32 56 l6 -6 M80 56 l6 -6", C.white, 3),
  одежда: () => line("M30 24 H98", C.lgray, 3) + path("M26 34 L42 26 Q48 34 54 26 L70 34 L64 48 L58 46 V96 H38 V46 L32 48Z", C.red) + path("M74 30 Q82 38 90 30 L104 36 L106 62 H98 V96 H80 V62 H70 L72 36Z", C.blue),
  платье: () => line("M64 10 V18", C.lgray, 3) + path("M54 18 Q64 26 74 18", C.lgray + "00") + path("M50 20 L56 18 Q64 28 72 18 L78 20 L76 48 L100 108 H28 L52 48Z", C.purple) + rect(50, 46, 28, 6, C.yellow, 3) + circle(48, 90, 3, C.lilac) + circle(70, 80, 3, C.lilac) + circle(84, 98, 3, C.lilac),
  брюки: () => path("M36 14 H92 L100 112 H72 L64 46 L56 112 H28Z", C.violet) + rect(36, 14, 56, 10, C.purple) + line("M64 24 V44", C.ink, 2),
  джинсы: () => path("M36 14 H92 L100 112 H72 L64 46 L56 112 H28Z", C.dblue) + rect(36, 14, 56, 10, C.blue) + line("M64 24 V44 M44 26 Q46 36 56 36 M84 26 Q82 36 72 36", C.yellow, 2) + rect(60, 16, 8, 6, C.yellow, 1),
  обувь: () => shoe(54, 60, 0.85, C.red) + shoe(74, 78, 0.85, C.violet),
  гитара: () => g2(stringsInstrument(C.orange, C.brown), "rotate(25 64 64)"),
  скрипка: () => g2(stringsInstrument(C.brown, C.dbrown, 0.85, 64, 66, true), "rotate(15 64 64)"),
  виолончель: () => stringsInstrument(C.dbrown, C.dbrown, 1, 64, 60) + line("M64 112 V124", C.lgray, 3),
  флейта: () => g2(rect(10, 58, 108, 12, C.lgray, 6) + rect(10, 58, 14, 12, C.gray, 4) + [36, 50, 62, 74, 86, 98].map((x) => circle(x, 64, 3, C.ink)).join(""), "rotate(-25 64 64)") + note(96, 96, 0.3) + note(26, 30, 0.25, C.lilac),
  рояль: () => path("M14 50 Q14 30 40 30 H76 Q114 30 114 60 V74 H14Z", C.ink) + path("M20 44 L90 14", C.ink + "00") + line("M30 32 L96 10", C.ink, 4) + rect(14, 74, 100, 14, C.white) + [...Array(12)].map((_, i) => rect(20 + i * 8, 74, 4, 8, C.ink)).join("") + line("M22 88 V112 M106 88 V112 M64 88 V112", C.ink, 5) + note(104, 20, 0.25, C.yellow),
  картина: () => rect(14, 20, 100, 82, C.yellow, 4) + rect(22, 28, 84, 66, C.blue) + sun(82, 46, 8) + mountainLite() + line("M64 20 L52 8 M64 20 L76 8", C.lgray, 2),
};

function g2(body, transform) {
  return `<g transform="${transform}">${body}</g>`;
}
function mountainLite() {
  return poly("22,94 50,56 72,94", C.violet) + poly("52,94 80,66 106,94", C.purple) + rect(22, 86, 84, 8, C.green);
}
