import {
  C, at, building, circle, cloud, ellipse, ground, line, mountain, path, personAt, pine, poly, rect, shadow, sign, star, sun, text, tree, waves, moon, wheel, book, note, heart,
} from "./lib.mjs";

const water = (y = 80) => rect(10, y, 108, 118 - y, C.dblue, 0) + waves(y + 8, C.blue) + waves(y + 22, C.blue, 22, 106);
const clip = (body) => `<clipPath id="t"><rect width="128" height="128" rx="28"/></clipPath><g clip-path="url(#t)">${body}</g>`;
const columns = (x, w, n, top, color = C.cream) => [...Array(n)].map((_, i) => rect(x + (i * w) / (n - 1) - 3, top, 6, 108 - top, color, 2)).join("");
const temple = (wall, roof, label) =>
  ground() + poly(`18,40 64,16 110,40`, roof) + rect(20, 38, 88, 8, roof, 2) + rect(22, 46, 84, 62, wall, 2) + columns(32, 64, 5, 50) + rect(18, 100, 92, 8, roof, 2) + (label ? sign(64, 32, 40, label, C.yellow) : "");
const onionDome = (x, y, s, color) => at(path("M64 20 Q84 44 80 60 H48 Q44 44 64 20Z", color) + line("M64 20 V6", C.yellow, 3) + line("M58 11 H70", C.yellow, 3), x, y, s, 64, 60);

export default {
  дом: () => ground() + building({ x: 30, w: 68, h: 52, wall: C.cream, roof: "gable", roofColor: C.red, windows: 2, rows: 1, door: C.brown }) + rect(80, 34, 8, 16, C.dbrown),
  деревня: () =>
    ground(C.dgreen) +
    at(building({ x: 30, w: 68, h: 52, wall: C.brown, roof: "gable", roofColor: C.orange, windows: 2, rows: 1, door: C.dbrown }), 40, 108, 0.6, 64, 108) +
    at(building({ x: 30, w: 68, h: 52, wall: C.dbrown, roof: "gable", roofColor: C.violet, windows: 2, rows: 1, door: C.ink }), 90, 108, 0.55, 64, 108) +
    pine(64, 108, 0.5) + pine(112, 108, 0.35) + sun(100, 26, 8),
  дача: () =>
    ground(C.dgreen) + building({ x: 34, w: 56, h: 40, wall: C.brown, roof: "gable", roofColor: C.green, windows: 2, rows: 1, door: C.dbrown }) +
    line("M12 96 H34 M94 96 H118 M16 88 V106 M24 88 V106 M100 88 V106 M108 88 V106 M116 88 V106", C.cream, 3) + circle(22, 30, 0, C.ink) + sun(26, 26, 8) +
    circle(104, 100, 6, C.red) + circle(112, 102, 5, C.red),
  церковь: () =>
    ground() + rect(36, 58, 56, 50, C.cream, 2) + rect(52, 40, 24, 20, C.cream) + onionDome(64, 42, 0.7, C.yellow) + onionDome(42, 60, 0.4, C.blue) + onionDome(86, 60, 0.4, C.blue) +
    path("M56 108 V88 Q64 78 72 88 V108Z", C.brown) + rect(44, 66, 6, 12, C.violet, 3) + rect(78, 66, 6, 12, C.violet, 3),
  город: () =>
    ground() + rect(14, 52, 22, 56, C.violet, 2) + rect(34, 30, 26, 78, C.purple, 2) + rect(60, 44, 24, 64, C.lilac, 2) + rect(84, 22, 30, 86, C.violet, 2) +
    [...Array(18)].map((_, i) => rect([18, 39, 49, 65, 74, 89, 101][i % 7], 36 + Math.floor(i / 3) * 12, 5, 6, C.yellow, 1)).join("") + moon(26, 26, 9, C.yellow, C.tile),
  парк: () => ground(C.dgreen) + tree(34, 104, 0.7) + tree(94, 104, 0.6, C.sage) + rect(46, 86, 36, 6, C.brown, 2) + line("M50 92 V102 M78 92 V102 M46 80 H82", C.brown, 4) + sun(100, 24, 8),
  сад: () => ground(C.dgreen) + tree(40, 104, 0.75) + circle(30, 52, 4, C.red) + circle(46, 46, 4, C.red) + circle(52, 62, 4, C.red) +
    [76, 90, 104].map((x, i) => line(`M${x} 108 V86`, C.dgreen, 3) + circle(x, 82, 6, [C.yellow, C.red, C.purple][i]) + circle(x, 82, 2.5, C.orange)).join(""),
  лес: () => ground(C.dgreen) + pine(30, 108, 0.6) + pine(64, 108, 0.8) + pine(98, 108, 0.62) + pine(46, 112, 0.45, C.green) + pine(84, 112, 0.42, C.green),
  магазин: () => ground() + building({ x: 22, w: 84, h: 62, wall: C.cream, roof: "flat", roofColor: C.orange, windows: 2, rows: 1 }) +
    path("M18 52 H110 L106 64 H22Z", C.red) + [26, 42, 58, 74, 90].map((x) => rect(x, 52, 8, 12, C.cream)).join("") + sign(64, 40, 64, "МАГАЗИН", C.yellow, C.ink, 9),
  улица: () =>
    rect(10, 84, 108, 34, C.gray) + rect(10, 80, 108, 6, C.lgray) + [16, 44, 72, 100].map((x) => rect(x, 100, 14, 4, C.cream, 2)).join("") +
    rect(14, 30, 26, 50, C.purple, 2) + rect(44, 40, 30, 40, C.lilac, 2) + rect(78, 24, 34, 56, C.violet, 2) +
    [20, 30, 50, 62, 86, 100].map((x) => rect(x, 46, 5, 8, C.yellow, 1)).join("") + line("M112 80 V40 Q112 34 104 34", C.ink, 3) + circle(103, 37, 3, C.yellow),
  площадь: () =>
    rect(10, 88, 108, 30, C.lgray) + [20, 44, 68, 92].map((x) => line(`M${x} 88 L${x - 8} 118`, C.gray, 2)).join("") +
    rect(16, 46, 96, 42, C.red, 2) + [24, 40, 56, 72, 88, 100].map((x) => rect(x, 56, 6, 10, C.yellow, 1)).join("") +
    rect(54, 20, 20, 30, C.red) + poly("52,22 64,4 76,22", C.dgreen) + star(64, 10, 4, C.red) + circle(64, 34, 6, C.cream),
  театр: () => temple(C.lilac, C.red, "") + path("M28 46 Q46 70 28 100Z M100 46 Q82 70 100 100Z", C.red) + at(path("M48 40 Q64 30 80 40 Q80 70 64 76 Q48 70 48 40Z", C.cream) + circle(57, 50, 3, C.ink) + circle(71, 50, 3, C.ink) + line("M56 60 Q64 66 72 60", C.ink, 2.5), 64, 74, 0.6),
  музей: () => temple(C.cream, C.violet, "") + rect(30, 50, 0, 0, C.ink) + text(64, 36, "M", C.yellow, 13),
  университет: () => temple(C.lilac, C.dblue, "") + at(path("M30 50 L64 36 L98 50 L64 64Z", C.ink) + line("M88 54 V68", C.yellow, 3), 64, 30, 0.45),
  институт: () => ground() + building({ x: 18, w: 92, h: 64, wall: C.lilac, roof: "flat", roofColor: C.dblue, windows: 4, rows: 2 }) + at(path("M30 50 L64 36 L98 50 L64 64Z", C.ink) + line("M88 54 V68", C.yellow, 3), 64, 26, 0.5),
  школа: () => ground() + building({ x: 18, w: 92, h: 56, wall: C.orange, roof: "flat", roofColor: C.dbrown, windows: 4, rows: 2, win: C.cream }) + rect(52, 26, 24, 24, C.orange) + circle(64, 37, 8, C.cream) + line("M64 37 V32 M64 37 h4", C.ink, 2),
  библиотека: () => ground() + building({ x: 18, w: 92, h: 62, wall: C.cream, roof: "arch", roofColor: C.violet, windows: 3, rows: 1 }) +
    [24, 32, 40, 86, 94].map((x, i) => rect(x, 74, 7, 34 - (i % 2) * 6, [C.red, C.blue, C.green, C.yellow, C.purple][i], 1)).join(""),
  ресторан: () => ground() + building({ x: 20, w: 88, h: 60, wall: C.red, roof: "flat", roofColor: C.ink, windows: 2, rows: 1, win: C.yellow }) +
    line("M52 30 V44 M48 30 V36 Q48 40 52 40 Q56 40 56 36 V30", C.cream, 2.5) + line("M76 30 V44 M76 30 Q82 32 80 38 H76", C.cream, 2.5) + rect(40, 24, 48, 24, "none"),
  кафе: () => ground() + building({ x: 22, w: 84, h: 58, wall: C.cream, roof: "flat", roofColor: C.brown, windows: 2, rows: 1, door: C.brown, win: C.blue }) +
    path("M18 52 H110 L106 62 H22Z", C.dgreen) + sign(64, 38, 44, "КАФЕ", C.yellow, C.ink, 10) + ellipse(100, 100, 10, 3, C.lgray) + line("M100 100 V108", C.lgray, 2),
  бар: () => ground() + building({ x: 22, w: 84, h: 60, wall: C.violet, roof: "flat", roofColor: C.ink, windows: 2, rows: 1, win: C.purple }) + sign(64, 38, 40, "БАР", C.red, C.cream, 11) +
    path("M50 60 H62 L56 70Z", C.cream) + line("M56 70 V78 M52 78 H60", C.cream, 2) + path("M70 62 H80 V76 Q75 78 70 76Z", C.yellow),
  стадион: () => ellipse(64, 76, 54, 30, C.gray) + ellipse(64, 76, 44, 22, C.dgreen) + line("M64 54 V98", C.cream, 2) + `<circle cx="64" cy="76" r="8" fill="none" stroke="${C.cream}" stroke-width="2"/>` +
    [22, 106].map((x) => line(`M${x} 50 V22`, C.lgray, 3) + rect(x - 7, 16, 14, 8, C.yellow, 2)).join(""),
  аптека: () => ground() + building({ x: 22, w: 84, h: 58, wall: C.cream, roof: "flat", roofColor: C.dgreen, windows: 2, rows: 1, door: C.dgreen, win: C.sage }) +
    rect(52, 22, 24, 24, C.green, 4) + rect(60, 26, 8, 16, C.white) + rect(56, 30, 16, 8, C.white),
  вокзал: () => ground() + building({ x: 14, w: 100, h: 54, wall: C.cream, roof: "arch", roofColor: C.dblue, windows: 4, rows: 1 }) + rect(54, 28, 20, 20, C.dblue) + circle(64, 38, 7, C.cream) + line("M64 38 V33 M64 38 h4", C.ink, 2),
  почта: () => ground() + building({ x: 22, w: 84, h: 58, wall: C.dblue, roof: "flat", roofColor: C.ink, windows: 2, rows: 1, win: C.lilac }) +
    rect(46, 24, 36, 24, C.cream, 3) + line("M46 26 L64 38 L82 26", C.red, 3),
  банк: () => temple(C.cream, C.dgreen, "") + circle(64, 32, 0, C.ink) + text(64, 38, "$", C.yellow, 16),
  рынок: () => ground() + [20, 64].map((x, i) => path(`M${x} 50 L${x + 22} 34 L${x + 44} 50Z`, [C.red, C.green][i]) + rect(x + 2, 50, 40, 6, C.cream) + line(`M${x + 4} 56 V108 M${x + 40} 56 V108`, C.brown, 3) + rect(x, 80, 44, 10, C.brown, 2)).join("") +
    [28, 36, 44, 74, 82, 90].map((x, i) => circle(x, 76, 5, [C.red, C.orange, C.yellow, C.green, C.red, C.purple][i])).join(""),
  офис: () => ground() + rect(30, 20, 68, 88, C.dblue, 4) + [...Array(15)].map((_, i) => rect(36 + (i % 3) * 20, 28 + Math.floor(i / 3) * 14, 16, 9, C.blue, 2)).join("") + rect(56, 94, 16, 14, C.ink, 2),
  кабинет: () => rect(10, 92, 108, 26, C.dbrown) + rect(20, 70, 60, 8, C.brown, 2) + line("M26 78 V100 M74 78 V100", C.brown, 5) + rect(40, 50, 26, 20, C.ink, 3) + rect(43, 53, 20, 13, C.blue, 2) +
    rect(88, 24, 24, 68, C.brown, 2) + [36, 54, 72].map((y) => rect(91, y, 18, 4, C.dbrown)).join("") + [93, 98, 103].map((x, i) => rect(x, 26, 4, 10, [C.red, C.yellow, C.green][i])).join(""),
  аэропорт: () => ground() + rect(14, 74, 100, 34, C.lilac, 4) + rect(18, 80, 92, 12, C.blue, 2) + rect(90, 40, 10, 34, C.lgray) + rect(84, 32, 22, 10, C.blue, 3) +
    at(path("M20 64 L100 56 Q110 56 108 62 L28 72Z", C.cream) + path("M54 60 L72 40 H80 L70 58Z M56 68 L70 84 H78 L66 66Z", C.cream) + path("M24 64 L18 50 H26 L34 62Z", C.orange), 54, 40, 0.55),
  киоск: () => ground() + rect(32, 40, 64, 68, C.green, 4) + path("M26 40 H102 L96 28 H32Z", C.dgreen) + rect(38, 48, 52, 28, C.blue, 3) +
    [42, 52, 62, 72, 82].map((x, i) => rect(x, 56, 7, 16, [C.red, C.yellow, C.cream, C.orange, C.purple][i], 1)).join("") + rect(38, 80, 52, 6, C.cream),
  гипермаркет: () => ground() + rect(10, 48, 108, 60, C.lilac, 4) + rect(10, 44, 108, 10, C.red, 3) + rect(16, 62, 96, 22, C.blue, 2) + rect(54, 88, 20, 20, C.blue, 2) +
    at(line("M30 40 H40 L48 70 H86 L92 48 H44", C.ink, 5) + circle(52, 80, 5, C.ink) + circle(82, 80, 5, C.ink), 64, 26, 0.4),
  "торговый центр": () => ground() + rect(14, 40, 100, 68, C.purple, 4) + path("M14 40 Q64 10 114 40Z", C.blue) + rect(20, 54, 88, 18, C.lilac, 2) + rect(20, 78, 88, 18, C.lilac, 2) + rect(54, 90, 20, 18, C.ink, 2) +
    [30, 56, 82].map((x, i) => rect(x, 58, 14, 10, [C.red, C.yellow, C.green][i], 2)).join(""),
  завод: () => ground() + rect(14, 64, 100, 44, C.gray, 2) + poly("14,64 34,48 34,64 54,48 54,64 74,48 74,64", C.lgray) + rect(84, 22, 14, 42, C.red) + rect(84, 30, 14, 4, C.cream) + rect(84, 42, 14, 4, C.cream) +
    cloud(92, 14, 0.3, C.lgray) + [22, 40, 58].map((x) => rect(x, 76, 12, 10, C.yellow, 2)).join(""),
  гостиница: () => ground() + rect(28, 20, 72, 88, C.orange, 4) + [...Array(12)].map((_, i) => rect(36 + (i % 3) * 20, 34 + Math.floor(i / 3) * 14, 16, 8, C.yellow, 2)).join("") + rect(52, 92, 24, 16, C.dbrown, 2) +
    sign(64, 27, 40, "HOTEL", C.ink, C.yellow, 9) + star(42, 14, 3) + star(64, 12, 3) + star(86, 14, 3),
  филармония: () => temple(C.cream, C.violet, "") + at(path("M58 40 h8 v34 a8 6 0 1 1 -8 -5Z", C.yellow) + path("M66 40 q14 4 12 18 q-4 -10 -12 -10Z", C.yellow), 64, 26, 0.4),
  "фитнес-клуб": () => ground() + building({ x: 18, w: 92, h: 58, wall: C.violet, roof: "flat", roofColor: C.ink, windows: 3, rows: 1, win: C.purple }) +
    line("M42 34 H86", C.lgray, 5) + rect(34, 24, 8, 20, C.red, 2) + rect(86, 24, 8, 20, C.red, 2) + rect(28, 28, 6, 12, C.red, 2) + rect(94, 28, 6, 12, C.red, 2),
  цирк: () => ground() + path("M16 108 V64 Q64 50 112 64 V108Z", C.red) + [28, 46, 64, 82, 100].map((x) => rect(x - 4, 62, 8, 46, C.cream)).join("") +
    path("M12 66 L64 18 L116 66Z", C.yellow) + path("M64 18 L40 66 H52Z M64 18 L76 66 H88Z", C.red) + line("M64 18 V6", C.ink, 2) + path("M64 6 L76 10 L64 14Z", C.red) + path("M54 108 Q64 84 74 108Z", C.ink),
  квартира: () => ground() + rect(24, 18, 80, 90, C.lilac, 4) + [...Array(12)].map((_, i) => rect(32 + (i % 3) * 24, 26 + Math.floor(i / 3) * 18, 16, 12, i === 7 ? C.yellow : C.violet, 2)).join("") + rect(56, 94, 16, 14, C.violet, 2) + heart(88, 60, 0.12, C.red),
  комната: () => rect(10, 10, 108, 82, C.violet) + rect(10, 92, 108, 26, C.dbrown) + rect(36, 22, 34, 30, C.blue, 3) + line("M53 22 V52 M36 37 H70", C.cream, 3) +
    rect(18, 70, 50, 26, C.orange, 6) + rect(14, 62, 10, 34, C.orange, 4) + rect(62, 62, 10, 34, C.orange, 4) + line("M96 92 V50", C.lgray, 3) + path("M86 50 H106 L100 36 H92Z", C.yellow),
  кухня: () => rect(10, 10, 108, 108, C.violet) + rect(14, 64, 100, 44, C.cream, 3) + rect(14, 60, 100, 6, C.lgray) + [20, 52, 84].map((x) => rect(x, 72, 24, 30, C.lilac, 3) + rect(x + 10, 76, 4, 6, C.gray, 2)).join("") +
    rect(26, 18, 34, 22, C.cream, 3) + rect(68, 18, 34, 22, C.cream, 3) + ellipse(44, 56, 14, 4, C.gray) + path("M32 56 Q32 44 44 44 Q56 44 56 56Z", C.red),
  гараж: () => ground() + path("M18 108 V52 L64 30 L110 52 V108Z", C.lgray) + rect(28, 60, 72, 48, C.gray, 2) + [68, 78, 88, 98].map((y) => rect(28, y, 72, 2, C.lgray)).join("") +
    at(path("M18 86 Q18 72 30 70 L42 52 Q46 46 54 46 H78 Q86 46 90 52 L100 70 Q112 72 112 86 V94 H18Z", C.red), 64, 108, 0.45, 64, 94),
  бассейн: () => rect(14, 50, 100, 60, C.lilac, 6) + rect(20, 56, 88, 48, C.blue, 4) + waves(70, C.cream, 24, 104) + waves(86, C.cream, 24, 104) + line("M30 28 V60 M42 28 V60 M30 36 H42 M30 46 H42", C.lgray, 4),
  аквапарк: () => water(86) + path("M20 30 H40 V86 H28 V42 H20Z", C.lilac) + line("M34 30 Q90 30 82 60 Q76 84 104 86", C.orange, 10) + line("M34 30 Q90 30 82 60 Q76 84 104 86", C.yellow, 3) + sun(104, 26, 8),
  пляж: () => rect(10, 76, 108, 42, C.yellow) + rect(10, 54, 108, 22, C.dblue) + waves(72, C.cream) + sun(100, 24, 9) +
    line("M42 108 L54 46", C.cream, 3) + path("M26 50 Q52 20 82 44Z", C.red) + path("M44 40 Q52 28 62 44Z", C.cream) + rect(70, 96, 30, 6, C.blue, 3),
  море: () => rect(10, 10, 108, 56, C.sky) + water(62) + sun(64, 60, 14) + rect(10, 60, 108, 4, C.dblue) + at(path("M40 70 H88 L80 82 H48Z", C.cream) + line("M64 70 V40", C.cream, 3) + path("M66 42 L86 66 H66Z", C.orange), 34, 50, 0.4),
  океан: () => water(50) + waves(46, C.blue) + path("M70 74 Q88 56 104 70 Q96 70 92 76 Q80 82 70 74Z", C.violet) + path("M98 66 L108 58 L106 70Z", C.violet) + circle(88, 66, 1.8, C.cream) + line("M84 52 q-4 -10 2 -16 M84 52 q4 -10 10 -12", C.blue, 3),
  озеро: () => ground(C.dgreen) + ellipse(64, 86, 50, 18, C.dblue) + waves(84, C.blue, 30, 96) + pine(22, 80, 0.45) + pine(108, 82, 0.42) + mountain(30, 70, 44, C.violet),
  река: () => rect(10, 10, 108, 108, C.dgreen) + path("M40 10 Q20 40 56 62 Q92 84 70 118 H100 Q118 84 82 58 Q52 38 70 10Z", C.dblue) + line("M56 30 q6 -4 12 0 M74 74 q6 -4 12 0", C.blue, 3) + tree(24, 104, 0.4) + tree(108, 40, 0.38),
  остров: () => water(78) + ellipse(64, 82, 34, 9, C.yellow) + line("M64 82 Q60 56 70 34", C.brown, 6) + path("M70 34 Q50 26 40 40 Q56 32 70 34 Q74 18 92 22 Q78 26 70 34 Q90 34 96 48 Q82 36 70 34Z", C.green) + sun(26, 26, 8),
  горы: () => mountain(6, 70, 66, C.violet) + mountain(46, 80, 86, C.purple) + mountain(80, 46, 48, C.violet) + ground(C.dgreen) + cloud(28, 28, 0.3, C.lilac),
  планета: () => star(24, 24, 3) + star(104, 30, 2.5) + star(30, 100, 2.5) + star(100, 104, 3) + circle(64, 64, 28, C.orange) + path("M40 52 Q64 46 88 56 M38 70 Q64 64 90 74", C.ink + "00") +
    rect(36, 56, 56, 6, C.yellow, 3) + rect(40, 70, 48, 5, C.red, 2.5) + `<ellipse cx="64" cy="64" rx="50" ry="12" fill="none" stroke="${C.lilac}" stroke-width="5" transform="rotate(-18 64 64)"/>`,
  выход: () => rect(22, 28, 84, 72, C.dgreen, 10) + text(64, 54, "ВЫХОД", C.white, 15) + at(circle(50, 22, 6, C.white) + line("M48 30 L44 48 L52 56 L50 70 M44 48 L36 62 M48 36 L60 42 M48 36 L36 40", C.white, 5), 46, 86, 0.6) + arrow2(),
  лифт: () => rect(26, 14, 76, 100, C.lgray, 6) + rect(32, 30, 30, 80, C.gray, 2) + rect(66, 30, 30, 80, C.gray, 2) + line("M64 30 V110", C.ink, 2) + rect(54, 18, 20, 8, C.ink, 2) + text(64, 25, "3", C.red, 8) +
    poly("108,52 114,62 102,62", C.yellow) + poly("108,76 114,66 102,66", C.yellow),
};

function arrow2() {
  return line("M66 82 H92 M84 74 L92 82 L84 90", C.white, 5);
}
