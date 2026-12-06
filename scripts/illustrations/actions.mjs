import {
  C, at, book, bowl, moon, bust, circle, clock, coin, cup, ellipse, glass, ground, heart, line, note, path, person, personAt, plate, poly, rect, screen, shadow, speech, star, sun, text, tree, cloud,
} from "./lib.mjs";

const me = { shirt: C.orange, pants: C.violet, hair: C.dbrown };
const her = { shirt: C.purple, pants: C.violet, hair: C.brown, style: "long", skirt: true };
const ball = (x, y, r, fill, seams = C.ink) => circle(x, y, r, fill) + `<path d="M${x - r} ${y} H${x + r} M${x} ${y - r} V${y + r}" stroke="${seams}" stroke-width="1.5" opacity=".5"/>`;
const stage = (curtain = C.red) => rect(10, 92, 108, 26, C.brown) + rect(10, 10, 108, 14, curtain) + path("M10 10 Q30 50 18 92 H10Z M118 10 Q98 50 110 92 H118Z", curtain) + ellipse(64, 30, 40, 0, C.ink);
const fork = (x, y) => line(`M${x} ${y} V${y + 40} M${x - 5} ${y} V${y + 10} Q${x - 5} ${y + 15} ${x} ${y + 15} Q${x + 5} ${y + 15} ${x + 5} ${y + 10} V${y}`, C.lgray, 3);
const knife = (x, y) => line(`M${x} ${y + 40} V${y}`, C.lgray, 3) + path(`M${x} ${y} Q${x + 8} ${y + 4} ${x + 6} ${y + 18} H${x}Z`, C.lgray);
const table = () => rect(10, 84, 108, 8, C.brown, 2) + rect(10, 92, 108, 26, C.dbrown);

export default {
  работать: () => bust({ shirt: C.blue, hair: C.ink, glasses: true }) + rect(20, 98, 88, 30, C.lgray, 4) + rect(26, 102, 76, 20, C.ink, 2) + rect(30, 106, 40, 3, C.green, 1.5) + rect(30, 112, 54, 3, C.blue, 1.5) + clock(104, 26, 12),
  отдыхать: () => rect(10, 98, 108, 20, C.yellow) + path("M20 96 L40 60 H104 L96 96Z", C.blue) + line("M24 96 L44 60", C.cream, 3) + at(person({ ...me, shirt: C.red }), 72, 80, 0.5, 64, 64) + sun(100, 24, 9) + text(30, 40, "z", C.lilac, 16) + text(40, 28, "z", C.lilac, 11),
  гулять: () => ground(C.dgreen) + tree(24, 104, 0.45) + tree(106, 104, 0.4, C.sage) + personAt({ ...me, arms: "wave" }, 52, 112, 0.8) + at(dog(), 92, 112, 0.42, 64, 112),
  слушать: () => bust({ shirt: C.purple, hair: C.ink, style: "curly" }) + path("M38 50 Q38 20 64 20 Q90 20 90 50", C.ink + "00") + line("M38 54 Q36 18 64 18 Q92 18 90 54", C.ink, 6) + rect(30, 46, 14, 22, C.red, 6) + rect(84, 46, 14, 22, C.red, 6) + note(104, 30, 0.22) + note(22, 26, 0.2, C.lilac),
  читать: () => bust({ shirt: C.green, hair: C.brown, style: "long", glasses: true }) + path("M24 128 L30 92 Q48 88 64 98 Q80 88 98 92 L104 128Z", C.cream) + line("M64 98 V128", C.lgray, 2) + rect(36, 102, 22, 3, C.gray, 1.5) + rect(70, 102, 22, 3, C.gray, 1.5) + rect(36, 110, 18, 3, C.gray, 1.5) + rect(70, 110, 20, 3, C.gray, 1.5),
  покупать: () => personAt({ ...her, arms: "forward" }, 44, 112, 0.85) + at(line("M30 40 H40 L48 70 H86 L92 48 H44", C.ink, 5) + circle(52, 80, 5, C.ink) + circle(82, 80, 5, C.ink) + rect(48, 46, 40, 20, C.red, 3) + circle(58, 44, 7, C.green) + rect(70, 34, 10, 14, C.blue, 2), 90, 94, 0.62, 64, 84),
  смотреть: () => rect(10, 10, 108, 108, C.ink) + screen({ x: 22, y: 16, w: 84, h: 50, glow: C.dblue, content: sun(50, 36, 6) + path("M28 60 L50 42 L64 54 L76 46 L100 60Z", C.green) }) + rect(10, 76, 108, 42, C.violet, 10) + circle(50, 84, 10, C.dbrown) + circle(80, 84, 10, C.yellow) + path("M36 118 Q36 96 50 96 Q64 96 64 118Z", C.orange) + path("M66 118 Q66 96 80 96 Q94 96 94 118Z", C.green),
  курить: () => bust({ shirt: C.gray, hair: C.ink }) + rect(70, 66, 30, 5, C.white, 1) + rect(96, 66, 5, 5, C.orange) + path("M104 60 q-6 -10 2 -18 q8 -8 0 -18", C.lgray + "00") + line("M102 60 q-6 -10 2 -18 q8 -8 0 -18", C.lgray, 3),
  строить: () => ground() + [0, 1, 2, 3].map((r) => [...Array(4 - r)].map((_, c) => rect(24 + r * 9 + c * 18, 92 - r * 12, 16, 10, C.orange, 1)).join("")).join("") + personAt({ shirt: C.yellow, pants: C.dblue, hair: C.yellow, style: "cap", arms: "forward" }, 100, 112, 0.55) + rect(82, 30, 4, 60, C.lgray) + line("M84 30 H40 V44", C.lgray, 2) + rect(34, 44, 12, 8, C.gray, 2),
  писать: () => rect(14, 88, 100, 30, C.brown) + g(rect(28, 60, 72, 50, C.cream, 3) + [68, 76, 84, 92].map((y) => rect(36, y, 50, 3, C.gray, 1.5)).join(""), "rotate(-6 64 85)") + g(rect(84, 20, 10, 56, C.dblue, 4) + poly("84,76 94,76 89,88", C.cream), "rotate(30 89 54)") + circle(104, 80, 6, C.skin),
  говорить: () => bust({ shirt: C.orange, hair: C.dbrown }) + speech(72, 8, 46, 30, C.cream, "left") + text(95, 29, "Привет!", C.ink, 8.5),
  спрашивать: () => personAt({ ...her, arms: "wave" }, 40, 112, 0.8) + speech(68, 10, 48, 42, C.yellow, "left") + text(92, 44, "?", C.ink, 32),
  звонить: () => bust({ shirt: C.purple, hair: C.brown, style: "long" }) + rect(84, 38, 16, 30, C.ink, 4) + rect(86, 42, 12, 22, C.blue, 2) + circle(92, 66, 0, C.ink) + line("M104 34 q6 6 0 14 M110 28 q10 12 0 26", C.yellow, 3),
  ждать: () => ground() + personAt({ ...me, arms: "hips" }, 46, 112, 0.85) + clock(98, 34, 16) + text(98, 74, "...", C.lilac, 18),
  опаздывать: () => ground() + at(person({ ...me, arms: "up", mood: "o" }), 46, 112, 0.8, 64, 112) + clock(96, 36, 18, C.cream, C.red) + line("M84 80 H112 M88 90 H118", C.lilac, 3) + drops2(),
  видеть: () => [44, 84].map((x) => ellipse(x, 56, 18, 14, C.white) + circle(x + 4, 56, 9, C.green) + circle(x + 4, 56, 4, C.ink) + circle(x + 7, 53, 2, C.white)).join("") + line("M64 80 L64 80", C.ink, 0) + star(100, 100, 8) + line("M50 72 L92 98", C.yellow + "88", 3, 'stroke-dasharray="4 5"'),
  платить: () => bust({ shirt: C.green, hair: C.ink }) + g(rect(70, 82, 46, 30, C.blue, 5) + rect(76, 90, 10, 8, C.yellow, 2) + rect(76, 102, 30, 3, C.lilac, 1.5), "rotate(-14 93 97)") + coin(26, 98, 10, C.yellow, "₽") + coin(20, 76, 8, C.yellow),
  пить: () => bust({ shirt: C.blue, hair: C.dbrown }) + at(glass({ liquid: C.blue, fill: 0.7 }), 88, 86, 0.4),
  есть: () => table() + plate(64, 80, 36, 10) + ellipse(64, 74, 16, 6, C.orange) + circle(56, 72, 4, C.green) + fork(18, 52) + knife(108, 52),
  обедать: () => table() + plate(64, 80, 36, 10) + at(bowl({ food: C.red, steam: true }), 64, 60, 0.48) + fork(18, 52) + knife(108, 52) + sun(104, 22, 7),
  ужинать: () => rect(10, 10, 108, 74, C.ink) + table() + plate(64, 80, 36, 10) + ellipse(64, 74, 16, 6, C.red) + rect(24, 50, 6, 30, C.cream, 2) + path("M27 40 q-5 7 0 10 q5 -3 0 -10Z", C.yellow) + star(100, 24, 4) + circle(82, 30, 10, C.yellow) + circle(87, 26, 9, C.ink),
  завтракать: () => table() + plate(56, 80, 32, 9) + ellipse(50, 76, 14, 8, C.white) + circle(50, 76, 5, C.yellow) + at(cup({ saucer: null }), 98, 66, 0.4) + sun(24, 26, 9),
  готовить: () => bust({ shirt: C.white, hair: C.dbrown, hat: path("M40 40 Q34 16 50 18 Q56 6 64 14 Q74 6 80 18 Q96 16 88 40Z", C.white) + rect(40, 36, 48, 8, C.white, 2) }) + rect(70, 102, 48, 22, C.gray, 4) + rect(64, 100, 60, 6, C.lgray, 3) + line("M88 96 q-4 -8 2 -14 M100 96 q-4 -8 2 -14", C.lilac, 3),
  спать: () => rect(10, 10, 108, 108, C.ink) + rect(14, 70, 100, 30, C.violet, 6) + rect(14, 50, 12, 60, C.brown, 4) + rect(28, 62, 26, 14, C.cream, 6) + circle(42, 60, 10, C.skin) + path("M32 58 Q32 48 42 48 Q52 48 52 58Z", C.dbrown) + path("M50 66 H112 V84 H50Z", C.purple) + text(80, 40, "Z", C.lilac, 18) + text(96, 26, "z", C.lilac, 12) + moon(102, 52, 6, C.yellow, C.ink),
  сидеть: () => shadow(64, 110, 40) + rect(36, 70, 48, 8, C.brown, 3) + rect(76, 30, 8, 48, C.brown, 3) + line("M40 78 V108 M80 78 V108", C.brown, 5) + at(personSit(), 62, 64, 1),
  играть: () => ground(C.dgreen) + personAt({ ...me, shirt: C.red, arms: "up" }, 44, 112, 0.8) + ball(92, 92, 14, C.white) + line("M74 70 L82 78", C.lilac, 3) + line("M80 60 L88 64", C.lilac, 3),
  футбол: () => rect(10, 10, 108, 108, C.dgreen) + line("M10 70 H118", C.cream, 2) + `<circle cx="64" cy="70" r="16" fill="none" stroke="${C.cream}" stroke-width="2"/>` + line("M38 14 V34 H90 V14", C.cream, 3) + rect(40, 14, 48, 2, C.cream) + soccer(64, 92, 16),
  хоккей: () => rect(10, 10, 108, 108, C.lilac) + rect(10, 64, 108, 4, C.red) + line("M30 30 L58 86 Q60 92 70 92 H88", C.brown, 7) + ellipse(90, 98, 12, 5, C.ink) + rect(78, 92, 24, 6, C.ink),
  теннис: () => rect(10, 10, 108, 108, C.dblue) + line("M10 94 H118", C.cream, 2) + g(ellipse(56, 50, 22, 28, "none") + `<ellipse cx="56" cy="50" rx="22" ry="28" fill="${C.cream}22" stroke="${C.red}" stroke-width="6"/>` + line("M56 78 V108", C.dbrown, 8) + line("M40 40 H72 M38 52 H74 M42 64 H70 M48 28 V72 M56 24 V76 M64 28 V72", C.cream + "aa", 1.5), "rotate(-25 56 64)") + circle(94, 36, 10, C.green) + path("M86 30 Q94 38 102 30", C.white + "00") + line("M85 32 Q94 40 103 32", C.white, 2),
  баскетбол: () => rect(14, 20, 50, 34, C.white, 3) + rect(30, 34, 18, 12, "none") + `<rect x="30" y="34" width="18" height="12" fill="none" stroke="${C.red}" stroke-width="2.5"/>` + line("M24 54 H54", C.red, 4) + line("M26 56 L32 74 L46 74 L52 56 M32 56 L38 74 M46 56 L40 74", C.lgray, 2) + circle(86, 82, 24, C.orange) + line("M62 82 H110 M86 58 V106 M70 64 Q80 82 70 100 M102 64 Q92 82 102 100", C.dbrown, 2.5),
  шахматы: () => [...Array(16)].map((_, i) => rect(16 + (i % 4) * 24, 30 + Math.floor(i / 4) * 20, 24, 20, (i + Math.floor(i / 4)) % 2 ? C.dbrown : C.cream)).join("") + at(path("M50 104 H78 L74 92 H54Z", C.ink) + path("M54 92 Q56 70 64 68 Q50 60 56 46 Q64 40 70 46 L78 58 L72 62 L70 58 Q76 72 74 92Z", C.ink), 50, 56, 0.8) + at(path("M50 104 H78 L74 92 H54Z", C.white) + path("M54 92 L58 60 H70 L74 92Z", C.white) + circle(64, 52, 10, C.white), 86, 56, 0.7),
  карты: () => [[-18, C.cream, "♠", C.ink], [0, C.cream, "♥", C.red], [18, C.cream, "♦", C.red]].map(([r, f, s, c]) => g(rect(42, 24, 44, 66, f, 6) + `<rect x="42" y="24" width="44" height="66" rx="6" fill="none" stroke="${C.lgray}" stroke-width="2"/>` + text(64, 66, s, c, 26), `rotate(${r} 64 110)`)).join(""),
  бильярд: () => rect(10, 30, 108, 70, C.brown, 10) + rect(18, 38, 92, 54, C.dgreen, 4) + [[18, 38], [64, 36], [110, 38], [18, 92], [64, 94], [110, 92]].map(([x, y]) => circle(x, y, 5, C.ink)).join("") +
    poly("70,64 78,58 78,70", C.ink + "00") + [[72, 64, C.yellow], [80, 59, C.red], [80, 69, C.blue], [88, 54, C.purple], [88, 64, C.ink], [88, 74, C.orange]].map(([x, y, f]) => circle(x, y, 5, f)).join("") + circle(38, 64, 5, C.white) + line("M8 80 L32 66", C.cream, 4),
  концерт: () => rect(10, 10, 108, 108, C.ink) + rect(10, 74, 108, 10, C.violet) + poly("30,10 50,74 10,74", C.yellow + "33") + poly("98,10 118,74 78,74", C.purple + "33") + personAt({ ...me, shirt: C.red, style: "curly", arms: "up" }, 64, 74, 0.5) +
    [18, 34, 50, 66, 82, 98, 112].map((x, i) => circle(x, 102 + (i % 2) * 4, 9, C.violet) + (i % 3 === 0 ? line(`M${x + 4} 96 L${x + 8} 84`, C.violet, 4) : "")).join("") + note(100, 30, 0.2) + note(26, 40, 0.18, C.lilac),
  музыка: () => note(46, 70, 0.9, C.purple) + note(86, 60, 0.7, C.yellow) + line("M24 108 q10 -8 20 0 t20 0 t20 0 t20 0", C.lilac, 3),
  балет: () => rect(10, 92, 108, 26, C.brown) + at(circle(64, 26, 10, C.skin) + circle(64, 15, 6, C.dbrown) + rect(58, 36, 12, 24, C.lilac, 5) + ellipse(64, 60, 28, 8, C.purple) + ellipse(64, 58, 22, 6, C.lilac) + line("M60 64 L56 104 M68 64 L92 76", C.skin, 5) + line("M60 40 Q40 22 36 14 M68 40 Q88 22 92 14", C.skin, 4), 64, 50, 0.9, 64, 50) + stage().replace(/<ellipse[^>]*\/>/, ""),
  опера: () => stage(C.violet) + personAt({ shirt: C.red, pants: C.red, hair: C.ink, style: "bun", skirt: true, arms: "up", mood: "o" }, 64, 100, 0.72) + note(98, 34, 0.25) + note(30, 30, 0.2, C.lilac),
  спектакль: () => stage() + at(path("M30 30 Q46 22 62 30 Q62 60 46 66 Q30 60 30 30Z", C.cream) + circle(40, 40, 3, C.ink) + circle(52, 40, 3, C.ink) + line("M38 50 Q46 56 54 50", C.ink, 2.5) + path("M66 36 Q82 28 98 36 Q98 66 82 72 Q66 66 66 36Z", C.yellow) + circle(76, 48, 3, C.ink) + circle(88, 48, 3, C.ink) + line("M74 62 Q82 56 90 62", C.ink, 2.5), 64, 60, 0.9),
  фильм: () => rect(14, 30, 100, 64, C.ink, 4) + [...Array(7)].map((_, i) => rect(20 + i * 14, 34, 8, 6, C.lgray, 1) + rect(20 + i * 14, 84, 8, 6, C.lgray, 1)).join("") + rect(22, 46, 38, 32, C.blue, 2) + rect(68, 46, 38, 32, C.purple, 2) + sun(40, 58, 5) + star(87, 62, 7),
  выставка: () => rect(10, 10, 108, 90, C.violet) + rect(10, 100, 108, 18, C.dbrown) + rect(22, 26, 36, 28, C.yellow, 2) + rect(26, 30, 28, 20, C.blue) + circle(40, 40, 5, C.orange) + rect(70, 22, 36, 44, C.yellow, 2) + rect(74, 26, 28, 36, C.green) + circle(88, 40, 8, C.red) +
    personAt({ ...her, shirt: C.orange }, 50, 112, 0.42) + personAt({ ...me, shirt: C.blue }, 94, 112, 0.44),
  экскурсия: () => ground() + rect(14, 30, 30, 76, C.cream) + poly("10,32 29,14 48,32", C.red) + personAt({ shirt: C.green, pants: C.violet, hair: C.ink, style: "cap", arms: "wave" }, 66, 112, 0.62) + line("M96 30 V10", C.ink, 2) + path("M96 10 L110 15 L96 20Z", C.yellow) + personAt({ ...her }, 102, 112, 0.42) + personAt({ ...me }, 118, 112, 0.42),
  урок: () => rect(14, 16, 100, 62, C.dgreen, 4) + rect(10, 76, 108, 6, C.brown, 2) + text(64, 44, "Урок 5", C.cream, 15) + line("M30 58 H98", C.cream + "88", 2) + rect(90, 72, 14, 4, C.white, 2) + [26, 64, 102].map((x) => circle(x, 104, 10, C.violet) + path(`M${x - 14} 128 Q${x - 14} 112 ${x} 112 Q${x + 14} 112 ${x + 14} 128Z`, C.purple)).join(""),
  лекция: () => rect(10, 10, 108, 108, C.violet) + rect(18, 16, 92, 46, C.cream, 4) + path("M28 54 L48 34 L62 44 L80 26 L100 40", C.dblue + "00") + line("M28 54 L48 34 L62 44 L80 26 L100 40", C.dblue, 4) + rect(52, 68, 24, 22, C.brown, 2) +
    [[24, 106], [48, 110], [80, 110], [104, 106]].map(([x, y]) => circle(x, y, 9, C.dbrown) + path(`M${x - 12} 128 Q${x - 12} ${y + 10} ${x} ${y + 10} Q${x + 12} ${y + 10} ${x + 12} 128Z`, C.lilac)).join(""),
  экзамен: () => rect(26, 14, 76, 100, C.cream, 6) + text(64, 38, "ТЕСТ", C.ink, 14) + [52, 68, 84].map((y, i) => rect(36, y - 6, 10, 10, C.white, 2) + `<rect x="36" y="${y - 6}" width="10" height="10" rx="2" fill="none" stroke="${C.ink}" stroke-width="2"/>` + rect(52, y - 3, 36, 4, C.gray, 2) + (i < 2 ? line(`M37 ${y - 1} L41 ${y + 3} L48 ${y - 8}`, C.green, 3) : "")).join("") + text(88, 106, "5", C.red, 22),
  тренировка: () => ground() + personAt({ shirt: C.red, pants: C.ink, hair: C.ink, arms: "up" }, 64, 112, 0.85) + line("M18 26 H110", C.lgray, 5) + rect(10, 14, 12, 24, C.ink, 3) + rect(106, 14, 12, 24, C.ink, 3) + drops2(),
  дискотека: () => rect(10, 10, 108, 108, C.ink) + line("M64 10 V20", C.lgray, 2) + circle(64, 36, 16, C.lgray) + [...Array(12)].map((_, i) => rect(52 + (i % 4) * 6, 26 + Math.floor(i / 4) * 7, 5, 5, [C.lilac, C.white, C.purple][i % 3])).join("") +
    poly("64,36 20,118 40,118", C.purple + "44") + poly("64,36 92,118 112,118", C.yellow + "33") + personAt({ ...me, shirt: C.green, arms: "up" }, 40, 116, 0.5) + personAt({ ...her, shirt: C.red, arms: "wave" }, 90, 116, 0.5),
  очередь: () => ground() + rect(100, 30, 18, 78, C.lilac, 3) + rect(104, 40, 10, 10, C.yellow, 2) + [[20, C.green], [44, C.orange], [68, C.purple], [88, C.blue]].map(([x, c], i) => personAt({ shirt: c, pants: C.violet, hair: [C.ink, C.brown, C.dbrown, C.yellow][i], style: i % 2 ? "long" : "short" }, x, 112, 0.5)).join(""),
};

function g(body, transform) {
  return `<g transform="${transform}">${body}</g>`;
}
function drops2() {
  return path("M22 40 q-4 7 0 10 q4 -3 0 -10Z", C.blue) + path("M30 56 q-3 5 0 8 q3 -3 0 -8Z", C.blue);
}
function soccer(x, y, r) {
  return circle(x, y, r, C.white) + poly(`${x},${y - 6} ${x + 6},${y - 2} ${x + 4},${y + 5} ${x - 4},${y + 5} ${x - 6},${y - 2}`, C.ink) + circle(x - 12, y - 6, 3, C.ink) + circle(x + 12, y - 6, 3, C.ink) + circle(x, y + 13, 3, C.ink);
}
function dog() {
  return line("M92 78 Q108 70 104 56", C.brown, 7) + ellipse(68, 84, 28, 18, C.brown) + rect(44, 88, 10, 18, C.brown, 4) + rect(80, 88, 10, 18, C.brown, 4) + circle(48, 54, 20, C.brown) + path("M30 44 Q20 56 28 74 Q36 70 38 52Z", C.dbrown) + ellipse(48, 64, 10, 7, C.cream) + circle(42, 50, 2.5, C.ink) + circle(54, 50, 2.5, C.ink) + ellipse(48, 60, 4, 3, C.ink);
}
function personSit() {
  return rect(42, 30, 40, 40, C.orange, 12) + line("M52 70 H30 V100", C.violet, 13) + line("M72 70 H46 V100", C.violet, 13) + ellipse(26, 104, 9, 4.5, C.ink) + ellipse(44, 104, 9, 4.5, C.ink) + line("M46 40 L40 64", C.orange, 10) + circle(40, 66, 5, C.skin) +
    rect(56, 26, 12, 8, C.skin, 4) + circle(62, 16, 12, C.skin) + path("M49 15 Q48 2 62 2 Q76 2 75 15 Q62 8 49 15Z", C.dbrown) + circle(57.5, 17, 1.8, C.ink) + circle(66.5, 17, 1.8, C.ink) + line("M58 22 Q62 25.5 66 22", C.ink, 1.8);
}
