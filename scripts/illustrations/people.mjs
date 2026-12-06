import { C, at, bust, circle, ellipse, heart, line, path, person, personAt, poly, rect, shadow, text, book, screen, note, star } from "./lib.mjs";

const dad = { shirt: C.blue, pants: C.violet, hair: C.dbrown, beard: true };
const mom = { shirt: C.orange, pants: C.violet, hair: C.brown, style: "long", skirt: true };
const girl = { shirt: C.red, pants: C.purple, hair: C.yellow, style: "long", skirt: true };
const boy = { shirt: C.green, pants: C.dblue, hair: C.dbrown };
const grandpa = { shirt: C.sage, pants: C.gray, hair: C.lgray, style: "bald", beard: true, glasses: true };
const grandma = { shirt: C.purple, pants: C.violet, hair: C.lgray, style: "bun", skirt: true, glasses: true };

const family = (members) => shadow(64, 110, 50) + members.map(([o, x, s]) => personAt(o, x, 112, s)).join("");

const tie = path("M62 42 h4 l3 22 l-5 6 l-5 -6Z", C.red);
const badge = rect(70, 50, 10, 8, C.yellow, 2);

export default {
  девочка: () => shadow() + person({ ...girl, arms: "wave" }),
  дети: () => family([[boy, 40, 0.75], [girl, 88, 0.75], [{ ...boy, shirt: C.yellow, hair: C.ink, style: "curly" }, 64, 0.62]]),
  семья: () => family([[dad, 34, 0.8], [mom, 94, 0.78], [girl, 64, 0.52]]),
  родители: () => family([[dad, 42, 0.85], [mom, 86, 0.83]]) + heart(64, 30, 0.25),
  папа: () => shadow() + person({ ...dad, arms: "wave" }),
  мама: () => shadow() + person({ ...mom, arms: "wave" }),
  муж: () => shadow() + person({ ...dad, shirt: C.cream, extraBody: tie }) + circle(42, 78, 3, C.yellow),
  жена: () => shadow() + person({ ...mom, shirt: C.lilac }) + circle(86, 78, 3, C.yellow) + heart(100, 26, 0.2),
  сын: () => family([[dad, 44, 0.85], [boy, 88, 0.6]]),
  дочка: () => family([[mom, 44, 0.85], [girl, 88, 0.58]]),
  брат: () => family([[boy, 42, 0.82], [{ ...boy, shirt: C.yellow }, 88, 0.7]]),
  сестра: () => family([[girl, 42, 0.82], [{ ...girl, shirt: C.purple, hair: C.brown }, 88, 0.7]]),
  дедушка: () => shadow() + person(grandpa) + line("M92 70 V112", C.brown, 5) + line("M86 72 Q92 64 96 70", C.brown, 5),
  бабушка: () => shadow() + person({ ...grandma, arms: "forward" }) + rect(52, 64, 24, 10, C.red, 3) + line("M56 64 L52 50 M72 64 L76 50", C.lgray, 2),
  ребенок: () => shadow(64, 108, 30) + at(person({ ...boy, shirt: C.lilac, hair: C.yellow, style: "curly", arms: "up" }), 64, 112, 0.72, 64, 112) + star(30, 30, 6) + star(98, 40, 5),
  люди: () => family([[boy, 26, 0.6], [mom, 50, 0.72], [dad, 78, 0.78], [girl, 104, 0.6]]),
  гость: () => shadow() + person({ shirt: C.green, pants: C.violet, hair: C.ink, style: "cap", arms: "forward" }) + rect(54, 62, 20, 16, C.red, 3) + line("M64 62 V78 M54 70 H74", C.yellow, 3),
  гости: () => family([[{ shirt: C.green, hair: C.ink, style: "cap" }, 40, 0.78], [{ ...mom, shirt: C.yellow }, 90, 0.76]]) + rect(56, 82, 16, 12, C.red, 2),
  друг: () => family([[boy, 40, 0.82], [{ ...boy, shirt: C.orange, hair: C.ink, style: "curly", arms: "wave" }, 88, 0.82]]),
  подруга: () => family([[girl, 40, 0.82], [{ ...girl, shirt: C.green, hair: C.ink, arms: "wave" }, 88, 0.82]]),
  дядя: () => shadow() + person({ shirt: C.dblue, pants: C.ink, hair: C.ink, beard: true, glasses: true, arms: "hips" }),
  тетя: () => shadow() + person({ shirt: C.green, pants: C.violet, hair: C.red, style: "long", skirt: true, arms: "hips" }),
  пенсионер: () => shadow() + person({ ...grandpa, shirt: C.lilac, arms: "forward" }) + rect(48, 58, 32, 22, C.cream, 2) + line("M52 64 H76 M52 70 H72", C.gray, 2),
  турист: () => shadow() + person({ shirt: C.yellow, pants: C.dblue, hair: C.brown, style: "cap" }) + rect(78, 46, 18, 32, C.dgreen, 6) + rect(48, 56, 16, 12, C.ink, 3) + circle(56, 62, 4, C.blue),
  спортсмен: () => shadow() + person({ shirt: C.red, pants: C.ink, hair: C.dbrown, arms: "up" }) + text(64, 66, "1", C.cream, 18),
  студент: () => shadow() + person({ shirt: C.blue, pants: C.violet, hair: C.ink, arms: "forward" }) + at(book({ cover: C.orange }), 64, 68, 0.3),
  студентка: () => shadow() + person({ ...girl, shirt: C.purple, hair: C.brown, arms: "forward" }) + at(book({ cover: C.green }), 64, 68, 0.3),
  бизнесмен: () => shadow() + person({ shirt: C.ink, pants: C.ink, hair: C.dbrown, extraBody: rect(58, 40, 12, 18, C.cream) + tie }) + rect(82, 80, 24, 18, C.brown, 3) + line("M89 80 V75 H99 V80", C.dbrown, 3),
  клиент: () => shadow() + person({ shirt: C.green, pants: C.violet, hair: C.brown, arms: "forward" }) + rect(52, 60, 24, 16, C.blue, 3) + rect(52, 64, 24, 4, C.ink),
  охранник: () => shadow() + person({ shirt: C.ink, pants: C.ink, hair: C.ink, style: "cap", arms: "hips", extraBody: badge }) + rect(62, 20, 26, 5, C.ink, 2.5),
  секретарь: () => bust({ shirt: C.purple, hair: C.brown, style: "long", glasses: true }) + rect(84, 22, 30, 24, C.cream, 4) + line("M90 30 H108 M90 36 H104", C.gray, 2),
  преподаватель: () =>
    rect(14, 18, 66, 46, C.dgreen, 4) + text(46, 48, "Aa Бб", C.cream, 15) + shadow(90, 110, 24) + at(person({ shirt: C.orange, pants: C.violet, hair: C.gray, glasses: true, arms: "wave" }), 92, 112, 0.78, 64, 112),
  директор: () => bust({ shirt: C.ink, hair: C.gray, glasses: true }) + rect(56, 86, 16, 6, C.cream) + path("M61 90 h6 l3 26 l-6 8 l-6 -8Z", C.red),
  врач: () => bust({ shirt: C.white, hair: C.dbrown, glasses: true }) + line("M48 96 Q48 116 64 116 Q76 116 76 104", C.dblue, 3) + circle(76, 102, 4, C.gray) + rect(84, 98, 12, 12, C.red, 2) + rect(88, 100, 4, 8, C.white) + rect(86, 102, 8, 4, C.white),
  официант: () => shadow() + person({ shirt: C.white, pants: C.ink, hair: C.ink, arms: "wave", extraBody: path("M58 42 l6 4 l6 -4 v6 l-6 -2 l-6 2Z", C.ink) }) + ellipse(96, 24, 18, 4, C.lgray) + path("M84 22 Q96 6 108 22Z", C.lilac),
  музыкант: () => shadow() + person({ shirt: C.violet, pants: C.ink, hair: C.ink, style: "curly", arms: "forward" }) + ellipse(60, 74, 16, 12, C.orange) + ellipse(60, 74, 5, 4, C.ink) + line("M70 70 L100 46", C.brown, 5) + note(98, 28, 0.25),
  строитель: () => shadow() + person({ shirt: C.orange, pants: C.dblue, hair: C.yellow, style: "cap", arms: "wave" }) + path("M48 22 Q48 8 64 8 Q80 8 80 22 H84 V26 H44 V22Z", C.yellow) + line("M96 28 L104 12", C.brown, 4) + rect(98, 6, 14, 8, C.gray, 2),
  шофер: () => bust({ shirt: C.blue, hair: C.ink, hat: path("M38 40 Q38 22 64 22 Q90 22 90 40Z", C.ink) + rect(36, 38, 56, 6, C.ink, 3) }) + `<circle cx="64" cy="114" r="20" fill="none" stroke="${C.ink}" stroke-width="7"/>`,
  художник: () => shadow() + person({ shirt: C.cream, pants: C.violet, hair: C.red, style: "curly", arms: "wave" }) + ellipse(40, 80, 14, 10, C.brown) + circle(36, 78, 3, C.red) + circle(44, 76, 3, C.blue) + circle(42, 84, 3, C.yellow) + line("M96 28 L110 12", C.brown, 3) + circle(110, 12, 3, C.blue),
  программист: () => bust({ shirt: C.violet, hair: C.ink, glasses: true }) + rect(28, 96, 72, 32, C.lgray, 4) + circle(64, 112, 4, C.white) + text(100, 30, "&lt;/&gt;", C.green, 18),
  инженер: () => bust({ shirt: C.blue, hair: C.dbrown, hat: path("M38 44 Q38 20 64 20 Q90 20 90 44Z", C.yellow) + rect(34, 40, 60, 6, C.yellow, 3) }) + rect(90, 70, 26, 34, C.cream, 2) + line("M94 80 H112 M94 88 H108 M94 96 H112", C.dblue, 2),
  писатель: () => bust({ shirt: C.brown, hair: C.gray, beard: true }) + rect(20, 104, 88, 24, C.cream, 2) + line("M88 120 L104 92", C.dblue, 4) + line("M30 112 H70 M30 120 H60", C.gray, 2),
  царь: () =>
    bust({ shirt: C.red, hair: C.brown, beard: true }) +
    path("M42 30 L46 12 L55 22 L64 6 L73 22 L82 12 L86 30Z", C.yellow) +
    circle(64, 18, 3, C.red) +
    rect(26, 110, 76, 6, C.cream),
};
