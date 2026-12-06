import { C, at, bottle, bowl, circle, cup, ellipse, glass, line, path, plate, poly, rect, shadow, text, star } from "./lib.mjs";

const apple = (x, y, s = 1, fill = C.red) => at(path("M64 40 Q40 26 30 50 Q22 80 46 100 Q56 106 64 100 Q72 106 82 100 Q106 80 98 50 Q88 26 64 40Z", fill) + line("M64 40 Q62 28 68 20", C.dbrown, 4) + path("M68 28 Q82 18 90 28 Q78 34 68 28Z", C.green) + ellipse(46, 56, 6, 10, C.white + "44"), x, y, s);
const banana = (x, y, s = 1) => at(path("M24 40 Q30 92 80 100 Q102 102 106 92 Q72 92 54 70 Q40 52 36 34Z", C.yellow) + rect(30, 30, 8, 8, C.dbrown, 2) + line("M40 52 Q52 80 86 92", C.orange, 2), x, y, s);
const carrot = (x, y, s = 1, r = 0) => at(`<g transform="rotate(${r} 64 64)">` + path("M54 40 H74 L66 112 Q64 116 62 112Z", C.orange) + line("M58 56 h6 M62 72 h6 M60 88 h5", C.dbrown + "88", 2) + path("M64 40 Q50 18 56 12 Q62 24 64 40 Q66 20 76 14 Q74 30 64 40Z", C.green) + "</g>", x, y, s);
const fish = (x, y, s = 1, fill = C.blue) => at(path("M24 64 Q48 36 80 52 L104 38 V90 L80 76 Q48 92 24 64Z", fill) + circle(42, 60, 4, C.ink) + line("M58 52 q6 12 0 24", C.ink + "55", 2.5), x, y, s);

export default {
  вода: () => shadow(64, 112, 26) + glass({ liquid: C.blue, fill: 0.75 }) + circle(56, 70, 3, C.white + "88") + circle(70, 84, 2, C.white + "88"),
  сок: () => shadow(64, 112, 26) + glass({ liquid: C.orange, fill: 0.8, straw: C.red }) + at(circle(64, 64, 18, C.orange) + circle(64, 64, 14, C.yellow) + line("M64 50 V78 M50 64 H78 M54 54 L74 74 M74 54 L54 74", C.orange, 1.5), 96, 30, 0.6),
  молоко: () => shadow(64, 112, 28) + path("M40 40 L52 22 H76 L88 40 V108 H40Z", C.white) + path("M52 22 L64 40 H40Z", C.lgray) + rect(52, 14, 24, 10, C.blue, 2) + rect(40, 54, 48, 34, C.blue) + text(64, 77, "МОЛОКО", C.white, 7.5),
  чай: () => cup({ body: C.white, liquid: C.orange, band: C.green }) + line("M84 50 L96 36", C.lgray, 1.5) + rect(92, 28, 10, 10, C.yellow, 1),
  кофе: () => cup({}),
  вино: () => shadow(84, 112, 18) + bottle({ x: 44, y: 64, s: 0.9, body: C.violet, label: C.cream, cap: C.red }) + at(path("M40 20 H88 Q90 60 64 70 Q38 60 40 20Z", C.white + "33") + path("M42 36 H86 Q84 62 64 68 Q44 62 42 36Z", C.red) + line("M64 70 V104 M48 106 H80", C.lilac, 4), 88, 74, 0.55),
  пиво: () => shadow(64, 112, 30) + rect(36, 34, 46, 72, C.yellow, 6) + line("M82 46 H92 Q100 46 100 54 V80 Q100 88 92 88 H82", C.lilac, 6) + path("M32 38 Q32 22 46 26 Q52 14 64 22 Q76 14 82 28 Q90 28 86 40 H32Z", C.cream) + circle(50, 60, 3, C.cream + "aa") + circle(64, 80, 2.5, C.cream + "aa") + circle(58, 92, 2, C.cream + "aa"),
  водка: () => shadow(64, 112, 30) + bottle({ body: C.lilac + "cc", label: C.red, cap: C.red, labelText: "ВОДКА", s: 0.95 }),
  коньяк: () => shadow(64, 112, 28) + path("M38 34 Q30 80 64 86 Q98 80 90 34Z", C.white + "33") + path("M34 60 Q36 84 64 86 Q92 84 94 60Z", C.orange) + line("M64 86 V104 M46 106 H82", C.lilac, 5) + `<path d="M38 34 Q30 80 64 86 Q98 80 90 34" fill="none" stroke="${C.lilac}" stroke-width="3"/>`,
  коктейль: () => shadow(64, 112, 24) + path("M24 28 H104 L64 72Z", C.white + "33") + path("M32 34 H96 L64 66Z", C.red) + line("M24 28 H104 L64 72 V104 M46 106 H82", C.lilac, 3.5) + circle(92, 30, 9, C.yellow) + circle(92, 30, 5, C.orange) + line("M70 46 L94 10", C.green, 3),
  "кока-кола": () => shadow(64, 112, 28) + bottle({ body: C.dbrown, label: C.red, cap: C.red, s: 0.95 }) + text(64, 84, "Cola", C.white, 11),
  рыба: () => fish(64, 64, 1),
  сыр: () => shadow(64, 104, 40) + path("M18 70 L96 34 L110 70 V94 H18Z", C.yellow) + path("M18 70 L96 34 L110 70Z", "#ffe08a") + circle(40, 82, 6, C.orange) + circle(74, 78, 8, C.orange) + circle(96, 86, 4, C.orange) + circle(84, 56, 4, C.orange),
  хлеб: () => shadow(64, 104, 46) + path("M16 80 Q16 44 64 44 Q112 44 112 80 Q112 96 96 96 H32 Q16 96 16 80Z", C.orange) + path("M16 80 Q16 44 64 44 Q112 44 112 80Z", "#ffb070") + line("M40 56 l10 14 M60 52 l10 14 M80 54 l10 14", C.brown, 4),
  мясо: () => shadow(64, 104, 46) + path("M24 60 Q24 30 60 34 Q100 36 104 64 Q108 96 66 96 Q24 96 24 60Z", C.red) + path("M38 60 Q42 46 62 48 Q86 50 88 66", C.cream + "00") + line("M38 62 Q46 48 64 50 Q84 52 88 66", C.cream, 4) + circle(76, 74, 8, C.cream) + circle(76, 74, 4, C.lgray),
  курица: () => shadow(64, 108, 40) + path("M22 70 Q20 36 62 38 Q96 40 98 66 Q100 96 60 98 Q24 98 22 70Z", C.orange) + line("M92 56 L110 40", C.cream, 9) + circle(112, 36, 6, C.cream) + circle(106, 34, 5, C.cream) + ellipse(50, 56, 12, 6, "#ffb070"),
  суп: () => bowl({ food: C.orange }) + circle(54, 58, 4, C.green) + circle(70, 62, 3, C.cream) + line("M98 30 L84 60", C.lgray, 4) + ellipse(100, 26, 6, 4, C.lgray),
  борщ: () => bowl({ food: C.red }) + ellipse(68, 58, 10, 4, C.white) + circle(52, 60, 3, C.green) + circle(80, 62, 2.5, C.green),
  каша: () => bowl({ food: C.cream }) + ellipse(64, 58, 8, 3, C.yellow) + circle(46, 60, 3, C.brown) + circle(80, 58, 3, C.red),
  салат: () => bowl({ food: C.green, steam: false }) + circle(50, 54, 8, C.green) + circle(64, 50, 9, C.sage) + circle(78, 54, 8, C.green) + circle(58, 58, 5, C.red) + circle(74, 58, 4, C.red) + circle(68, 56, 3, C.yellow),
  сметана: () => shadow(64, 108, 34) + path("M34 50 H94 L88 104 H40Z", C.white) + rect(30, 42, 68, 12, C.blue, 4) + text(64, 84, "СМЕТАНА", C.blue, 8) + path("M40 42 Q64 26 88 42Z", C.cream),
  яйцо: () => shadow(64, 108, 30) + ellipse(64, 66, 30, 40, C.cream) + ellipse(52, 52, 6, 12, C.white),
  торт: () => shadow(64, 108, 46) + rect(22, 62, 84, 42, C.purple, 6) + rect(22, 62, 84, 12, C.cream, 6) + path("M22 70 q6 10 12 0 q6 10 12 0 q6 10 12 0 q6 10 12 0 q6 10 12 0 q6 10 12 0 q6 10 12 0", C.cream) + rect(22, 86, 84, 4, C.red) +
    [44, 64, 84].map((x) => rect(x - 3, 40, 6, 22, C.lilac, 2) + path(`M${x} 28 q-5 8 0 12 q5 -4 0 -12Z`, C.yellow)).join(""),
  шоколад: () => g(rect(26, 22, 76, 88, C.dbrown, 6) + [...Array(8)].map((_, i) => rect(32 + (i % 2) * 34, 28 + Math.floor(i / 2) * 20, 30, 16, C.brown, 3)).join("") + path("M26 74 H102 V104 Q102 110 96 110 H32 Q26 110 26 104Z", C.red) + text(64, 98, "ШОК", C.cream, 11), "rotate(-8 64 64)"),
  печенье: () => [[46, 56, 26], [82, 78, 24]].map(([x, y, r]) => circle(x, y, r, C.orange) + circle(x, y, r - 4, "#ffb070") + circle(x - 8, y - 6, 3, C.dbrown) + circle(x + 7, y - 2, 3, C.dbrown) + circle(x - 2, y + 9, 3, C.dbrown)).join(""),
  блины: () => plate(64, 92) + [86, 80, 74, 68].map((y) => ellipse(64, y, 34, 8, y % 12 ? C.orange : "#ffb070")).join("") + ellipse(64, 66, 34, 8, C.yellow) + ellipse(64, 64, 10, 4, C.cream) + path("M54 64 q10 -12 20 0Z", C.red),
  икра: () => plate(64, 88) + path("M30 70 Q30 54 64 54 Q98 54 98 70Z", C.cream) + [...Array(18)].map((_, i) => circle(42 + (i % 6) * 9, 60 + Math.floor(i / 6) * 5 - (i % 2), 4, C.orange)).join("") + rect(30, 70, 68, 4, C.orange, 2),
  пицца: () => circle(64, 66, 46, C.orange) + circle(64, 66, 40, C.yellow) + [[48, 50], [78, 52], [60, 76], [86, 80], [40, 80]].map(([x, y]) => circle(x, y, 7, C.red)).join("") + circle(66, 58, 4, C.green) + circle(50, 66, 3, C.green) + line("M64 66 L64 20 M64 66 L104 88 M64 66 L24 88", C.orange, 2),
  лазанья: () => plate(64, 90) + [[56, C.red], [66, C.cream], [76, C.red]].map(([y, f]) => rect(26, y, 76, 10, f, 2)).join("") + rect(26, 50, 76, 8, C.yellow, 3) + circle(46, 50, 3, C.green) + circle(80, 50, 3, C.green),
  "яблоко": () => shadow(64, 108, 30) + apple(64, 64, 0.95),
  банан: () => banana(64, 64, 1),
  фрукты: () => shadow(64, 108, 46) + apple(44, 72, 0.55) + banana(78, 60, 0.6) + circle(84, 88, 14, C.orange) + line("M84 74 V70", C.dbrown, 3) + circle(60, 92, 10, C.purple) + circle(70, 94, 10, C.purple),
  овощи: () => shadow(64, 108, 46) + carrot(40, 64, 0.7, -20) + circle(78, 82, 18, C.red) + path("M74 64 L78 70 L84 64", C.green + "00") + line("M72 64 L78 68 L86 62", C.green, 3) + circle(98, 60, 12, C.green) + circle(98, 60, 6, C.sage),
  морковь: () => carrot(64, 64, 1, 30),
  капуста: () => shadow(64, 108, 40) + circle(64, 66, 40, C.green) + path("M64 26 Q46 46 52 104 M64 26 Q84 50 76 104 M24 66 Q56 54 104 66", C.dgreen + "00") + line("M64 30 Q46 50 54 104 M64 30 Q82 50 74 104", C.dgreen, 3) + circle(64, 66, 20, C.sage) + line("M64 48 Q58 64 64 84", C.dgreen, 2),
  лук: () => shadow(64, 108, 30) + path("M64 30 Q30 60 40 92 Q50 106 64 106 Q78 106 88 92 Q98 60 64 30Z", "#e3a96c") + line("M64 30 V12 M64 30 Q54 16 50 10 M64 30 Q74 18 80 12", C.green, 3) + line("M52 50 Q44 76 54 100 M76 50 Q84 76 74 100", C.brown, 2) + line("M58 106 V114 M64 106 V116 M70 106 V114", C.cream, 2),
  гриб: () => shadow(64, 108, 30) + path("M50 70 H78 L82 104 Q64 110 46 104Z", C.cream) + path("M18 72 Q18 24 64 24 Q110 24 110 72Z", C.red) + circle(44, 48, 6, C.white) + circle(70, 38, 5, C.white) + circle(88, 56, 6, C.white) + circle(58, 60, 4, C.white),
  продукты: () => path("M24 50 H104 L96 112 H32Z", C.brown) + rect(20, 46, 88, 10, C.dbrown, 3) + rect(36, 22, 16, 30, C.white, 2) + rect(36, 32, 16, 10, C.blue) + path("M56 46 Q56 20 80 22 Q100 24 98 46Z", C.orange) + line("M64 40 L72 30 M74 42 L82 32", C.brown, 2) + carrot(94, 30, 0.35, 30) + circle(48, 80, 0, C.ink),
  завтрак: () => plate(64, 86) + ellipse(52, 82, 18, 12, C.white) + circle(52, 82, 7, C.yellow) + rect(70, 72, 26, 18, C.orange, 6) + rect(72, 74, 22, 4, "#ffb070", 2) + at(cup({ saucer: null, steam: true }), 100, 38, 0.38),
  обед: () => plate(64, 86) + at(bowl({ food: C.red }), 64, 64, 0.62) + line("M18 60 V104 M110 60 V104 M104 60 V74 Q104 80 110 80", C.lgray, 3),
  ужин: () => plate(64, 88) + path("M38 82 Q38 66 64 66 Q90 66 90 82Z", C.red) + circle(52, 80, 5, C.green) + circle(80, 80, 4, C.yellow) + line("M24 20 V40 M24 30 q-6 -2 -6 -10", C.yellow + "00") +
    rect(98, 30, 6, 24, C.cream, 2) + path("M101 22 q-4 6 0 9 q4 -3 0 -9Z", C.yellow) + star(28, 26, 4),
};

function g(body, transform) {
  return `<g transform="${transform}">${body}</g>`;
}
