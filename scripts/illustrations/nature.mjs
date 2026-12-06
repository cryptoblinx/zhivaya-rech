import { C, at, circle, cloud, drops, ellipse, flake, ground, line, moon, path, person, personAt, pine, poly, rect, shadow, star, sun, text, tree, clock, heart } from "./lib.mjs";

const cat = (fill = C.yellow) =>
  shadow(64, 106, 36) +
  line("M86 98c20 0 22-24 10-32", fill, 9) + ellipse(62, 82, 26, 24, fill) + ellipse(62, 86, 12, 15, C.cream) +
  poly("45,40 44,20 60,32", fill) + poly("83,40 84,20 68,32", fill) + poly("48,36 47,25 56,32", C.orange) + poly("80,36 81,25 72,32", C.orange) +
  circle(64, 50, 21, fill) + ellipse(56, 50, 3, 4, C.ink) + ellipse(72, 50, 3, 4, C.ink) + circle(57, 48.5, 1, C.white) + circle(73, 48.5, 1, C.white) +
  poly("61,57 67,57 64,60.5", C.orange) + line("M64 60.5q-3 3.5-7 1.5M64 60.5q3 3.5 7 1.5", C.ink, 1.8) + line("M46 56h-12M46 60l-11 3M82 56h12M82 60l11 3", C.cream, 1.6) +
  ellipse(53, 104, 8, 4.5, C.cream) + ellipse(71, 104, 8, 4.5, C.cream);
const thermo = (x, level, color) => rect(x - 7, 22, 14, 70, C.cream, 7) + rect(x - 3, 30 + (60 - level), 6, level, color, 3) + circle(x, 96, 11, C.cream) + circle(x, 96, 7, color);
const leaf = (x, y, r, fill) => `<g transform="rotate(${r} ${x} ${y})">${path(`M${x} ${y - 10} Q${x + 9} ${y} ${x} ${y + 10} Q${x - 9} ${y} ${x} ${y - 10}Z`, fill)}</g>`;
const blob = (fill) => path("M64 18 Q92 14 104 40 Q118 70 96 96 Q74 118 46 104 Q16 92 20 60 Q22 26 64 18Z", fill) + circle(100, 104, 7, fill) + circle(22, 30, 5, fill) + ellipse(50, 44, 10, 6, C.white + "44");
const snowman = (x, y, s) => at(circle(64, 92, 20, C.white) + circle(64, 58, 14, C.white) + poly("64,58 78,61 64,62", C.orange) + circle(59, 54, 2, C.ink) + circle(69, 54, 2, C.ink) + rect(52, 40, 24, 6, C.ink) + rect(56, 26, 16, 16, C.ink), x, y, s, 64, 112);

export default {
  кошка: () => cat(),
  собака: () =>
    shadow(64, 106, 38) + line("M92 78 Q108 70 104 56", C.brown, 7) + ellipse(68, 84, 28, 18, C.brown) + rect(44, 88, 10, 18, C.brown, 4) + rect(80, 88, 10, 18, C.brown, 4) +
    circle(48, 54, 20, C.brown) + path("M30 44 Q20 56 28 74 Q36 70 38 52Z", C.dbrown) + path("M66 44 Q76 56 68 74 Q60 70 58 52Z", C.dbrown) + ellipse(48, 64, 10, 7, C.cream) +
    circle(42, 50, 2.5, C.ink) + circle(54, 50, 2.5, C.ink) + ellipse(48, 60, 4, 3, C.ink) + path("M46 68 Q48 76 52 68Z", C.red) + rect(52, 70, 28, 5, C.red, 2),
  попугай: () => line("M24 96 H104", C.brown, 6) + path("M64 30 Q88 30 86 60 Q84 86 70 96 H58 Q46 84 46 58 Q46 30 64 30Z", C.green) + path("M60 96 L54 120 L66 104 L70 120 L72 96Z", C.blue) +
    path("M70 62 Q92 64 84 90 Q72 84 70 62Z", C.dgreen) + circle(68, 46, 9, C.cream) + circle(70, 46, 4, C.ink) + path("M50 42 Q38 46 44 60 Q48 52 54 52Z", C.yellow) + path("M58 26 Q62 14 70 20 Q64 22 62 30Z", C.red),
  черепаха: () => shadow(64, 102, 46) + ellipse(30, 82, 12, 9, C.sage) + circle(26, 79, 2, C.ink) + rect(40, 86, 12, 14, C.sage, 5) + rect(76, 86, 12, 14, C.sage, 5) + path("M36 88 Q36 46 66 46 Q96 46 96 88Z", C.dgreen) +
    path("M52 60 L66 54 L80 60 L80 74 L66 80 L52 74Z", C.green) + line("M52 60 L44 54 M80 60 L88 54 M52 74 L40 84 M80 74 L92 84 M66 80 V88", C.green, 3) + poly("96,86 108,82 98,92", C.sage),
  солнце: () => sun(64, 64, 26),
  дождь: () => cloud(64, 48, 1, C.lgray) + drops([[40, 82], [60, 92], [80, 82], [50, 104], [72, 106], [92, 98]]),
  дожди: () => cloud(44, 40, 0.7, C.lgray) + cloud(88, 52, 0.7, C.gray) + drops([[30, 70], [46, 80], [62, 70], [78, 86], [94, 78], [104, 94], [38, 98], [62, 102]]),
  снег: () => cloud(64, 42, 1, C.lgray) + flake(36, 80, 7) + flake(64, 92, 8) + flake(92, 78, 7) + flake(50, 108, 5) + flake(82, 106, 5),
  ночь: () => rect(10, 10, 108, 108, C.ink) + moon(70, 54, 26, C.yellow, C.ink) + star(30, 30, 5) + star(98, 90, 4) + star(28, 86, 3) + star(100, 24, 3) + star(52, 100, 3),
  темно: () => rect(10, 10, 108, 108, "#05030a") + ellipse(48, 64, 9, 5, C.yellow) + ellipse(80, 64, 9, 5, C.yellow) + circle(48, 64, 3, C.ink) + circle(80, 64, 3, C.ink) + star(100, 24, 2.5, C.gray),
  утро: () => rect(10, 10, 108, 108, "#4a2f7a") + rect(10, 70, 108, 48, C.dgreen) + path("M10 76 Q64 60 118 76 V118 H10Z", C.green) + at(sun(64, 64, 22, C.orange), 64, 74, 1) + rect(10, 74, 108, 44, C.dgreen) + cloud(30, 34, 0.35, C.lilac),
  вечер: () => rect(10, 10, 108, 108, "#3a1f5c") + circle(64, 80, 26, C.orange) + rect(10, 80, 108, 38, C.violet) + waves2() + star(30, 26, 3) + star(98, 30, 3) + star(70, 20, 2.5),
  время: () => clock(64, 64, 38),
  зима: () => rect(10, 92, 108, 26, C.white) + pine(30, 96, 0.5, C.dgreen) + snowman(78, 110, 0.85) + flake(24, 26, 5) + flake(104, 34, 5) + flake(56, 18, 4),
  весна: () => ground(C.green) + tree(40, 104, 0.6, C.sage) + [74, 88, 102].map((x, i) => line(`M${x} 106 V80`, C.dgreen, 3) + [0, 72, 144, 216, 288].map((a) => g(ellipse(x, 72, 3.5, 6, [C.purple, C.yellow, C.red][i]), `rotate(${a} ${x} 76)`)).join("") + circle(x, 76, 3, C.orange)).join("") + sun(100, 26, 8) + circle(46, 50, 4, C.lilac) + circle(30, 60, 4, C.lilac),
  лето: () => rect(10, 82, 108, 36, C.yellow) + rect(10, 64, 108, 18, C.dblue) + sun(64, 36, 18) + path("M30 96 Q40 80 52 96Z", C.red) + rect(78, 92, 30, 6, C.blue, 3),
  осень: () => ground(C.dbrown) + tree(48, 104, 0.7, C.orange) + circle(40, 56, 6, C.red) + leaf(88, 66, 30, C.orange) + leaf(100, 88, -20, C.red) + leaf(80, 96, 60, C.yellow) + leaf(24, 96, -40, C.red) + drops([[100, 30], [110, 44]], C.blue),
  холодно: () => person({ shirt: C.blue, pants: C.violet, hair: C.ink, style: "cap", mood: "o", arms: "forward" }) + rect(48, 38, 32, 8, C.red, 4) + thermoSmall(104, 20, C.blue) + flake(22, 30, 6) + flake(26, 70, 5),
  холодный: () => rect(30, 30, 68, 72, C.lilac + "55", 10) + rect(36, 36, 56, 60, C.blue + "88", 8) + line("M46 46 l8 8 M70 44 l10 10", C.white, 4) + flake(64, 70, 14) + flake(100, 22, 5) + flake(24, 104, 5),
  тепло: () => person({ shirt: C.yellow, pants: C.dblue, hair: C.brown, arms: "up" }) + sun(104, 24, 10) + thermoSmall(20, 50, C.orange),
  жарко: () => person({ shirt: C.red, pants: C.cream, hair: C.dbrown, mood: "o", arms: "hips" }) + sun(104, 22, 12) + drops([[46, 16], [86, 20], [80, 44]], C.blue) + thermoSmall(18, 80, C.red),
  жаркий: () => sun(64, 56, 22, C.orange) + path("M20 96 q10 -10 20 0 t20 0 t20 0 t20 0", C.red + "00") + line("M20 96 q10 -10 20 0 t20 0 t20 0 t20 0", C.red, 5) + line("M28 110 q10 -10 20 0 t20 0 t20 0", C.orange, 5),
  зимний: () => rect(10, 10, 108, 108, C.dblue) + snowman(64, 108, 0.9) + flake(24, 30, 6) + flake(104, 40, 6) + flake(30, 80, 4) + flake(100, 92, 4) + rect(10, 100, 108, 18, C.white),
  весенний: () => [0, 60, 120, 180, 240, 300].map((a) => g(ellipse(64, 40, 12, 22, C.purple), `rotate(${a} 64 64)`)).join("") + circle(64, 64, 14, C.yellow) + line("M64 86 V120", C.dgreen, 5) + leaf(76, 104, 50, C.green),
  летний: () => circle(64, 64, 40, C.yellow) + circle(64, 64, 32, C.orange) + [...Array(6)].map((_, i) => g(line("M64 64 V34", C.yellow, 3), `rotate(${i * 60} 64 64)`)).join("") + circle(64, 64, 5, C.yellow) + rect(18, 98, 92, 10, C.cream, 5),
  осенний: () => leafBig() + leaf(26, 104, -30, C.red) + leaf(104, 30, 40, C.yellow),
  белый: () => blob(C.white),
  красный: () => blob(C.red),
  синий: () => blob(C.dblue),
  черный: () => rect(10, 10, 108, 108, C.lilac) + blob(C.ink),
  зеленый: () => blob(C.green),
  веселый: () => circle(64, 64, 44, C.yellow) + circle(48, 52, 6, C.ink) + circle(80, 52, 6, C.ink) + path("M36 70 Q64 104 92 70Z", C.ink) + path("M48 84 Q64 96 80 84 Q64 90 48 84Z", C.red) + ellipse(36, 70, 6, 4, C.orange) + ellipse(92, 70, 6, 4, C.orange),
  грустный: () => circle(64, 64, 44, C.lilac) + circle(48, 54, 6, C.ink) + circle(80, 54, 6, C.ink) + line("M44 90 Q64 74 84 90", C.ink, 6) + path("M82 62 q-6 12 0 16 q6 -4 0 -16Z", C.blue) + line("M40 42 L54 46 M88 42 L74 46", C.ink, 4),
  волосы: () => path("M24 80 Q18 22 64 20 Q110 22 104 80 L108 116 Q90 110 86 80 Q80 50 64 48 Q48 50 42 80 Q38 110 20 116Z", C.brown) + circle(64, 74, 26, C.skin) + path("M38 70 Q36 40 64 38 Q92 40 90 70 Q78 50 64 54 Q50 50 38 70Z", C.brown) + circle(55, 76, 2.5, C.ink) + circle(73, 76, 2.5, C.ink) + line("M58 86 Q64 90 70 86", C.ink, 2.5),
  глаза: () => [40, 88].map((x) => ellipse(x, 64, 22, 16, C.white) + circle(x + 2, 64, 11, C.dblue) + circle(x + 2, 64, 5, C.ink) + circle(x + 6, 60, 2.5, C.white) + line(`M${x - 22} 56 Q${x} 36 ${x + 22} 56`, C.ink, 4)).join(""),
  кровь: () => path("M64 16 Q34 60 34 80 Q34 108 64 108 Q94 108 94 80 Q94 60 64 16Z", C.red) + ellipse(52, 76, 6, 12, C.white + "44") + rect(84, 92, 28, 20, C.cream, 4) + rect(94, 96, 8, 12, C.red) + rect(90, 100, 16, 4, C.red),
};

function g(body, transform) {
  return `<g transform="${transform}">${body}</g>`;
}
function waves2() {
  return line("M14 92 q8 -6 16 0 t16 0 t16 0 t16 0 t16 0 t16 0", C.orange, 3) + line("M24 104 q8 -6 16 0 t16 0 t16 0 t16 0 t16 0", C.orange + "99", 3);
}
function thermoSmall(x, level, color) {
  return at(thermo(64, level, color), x, 64, 0.5);
}
function leafBig() {
  return path("M64 20 L72 40 L92 34 L84 54 L104 62 L84 70 L92 90 L72 84 L64 104 L56 84 L36 90 L44 70 L24 62 L44 54 L36 34 L56 40Z", C.orange) + line("M64 30 V110", C.dbrown, 3) + line("M64 60 L84 44 M64 60 L44 44 M64 76 L86 66 M64 76 L42 66", C.dbrown, 2);
}
