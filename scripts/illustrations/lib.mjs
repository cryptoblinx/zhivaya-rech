// Shared palette and drawing primitives for the hand-coded word illustrations (style A: flat bold on a dark tile).
export const C = {
  tile: "#1d1433",
  shadow: "#140d24",
  ink: "#0e0a18",
  cream: "#f3e9d2",
  yellow: "#ffc857",
  orange: "#ff8a65",
  red: "#ff5d6c",
  lilac: "#d9c6ff",
  purple: "#b98cff",
  violet: "#6c4ab6",
  brown: "#8b5e3c",
  dbrown: "#5a3a22",
  green: "#6fcf97",
  sage: "#9cc5a1",
  dgreen: "#2f8f5b",
  blue: "#6ec1ff",
  dblue: "#2f6fd6",
  sky: "#3b2a6b",
  gray: "#8a8299",
  lgray: "#c9c3d6",
  white: "#ffffff",
  skin: "#f3e9d2",
  skin2: "#e0b48a",
  skin3: "#a8714a",
};

export const tile = (fill = C.tile) => `<rect width="128" height="128" rx="28" fill="${fill}"/>`;
export const svg = (body, bg = C.tile) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><clipPath id="tile"><rect width="128" height="128" rx="28"/></clipPath><g clip-path="url(#tile)">${tile(bg)}${body}</g></svg>`;
export const shadow = (cx = 64, cy = 110, rx = 36, ry = 6) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${C.shadow}"/>`;

export const circle = (cx, cy, r, fill) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
export const ellipse = (cx, cy, rx, ry, fill) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
// Drawings use x=10..118 to mean "edge to edge"; such rects bleed to the tile edge (the tile clip rounds the corners).
export const rect = (x, y, w, h, fill, rx = 0) => {
  if (x === 10 && w === 108) [x, w, rx] = [0, 128, 0];
  if (x === 0 && y === 10) [y, h] = [0, h + 10];
  if (x === 0 && y + h >= 116) h = 128 - y;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
};
export const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
export const line = (d, stroke, w = 4, extra = "") =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none" ${extra}/>`;
export const poly = (pts, fill) => `<polygon points="${pts}" fill="${fill}"/>`;
export const text = (x, y, s, fill, size = 16, weight = 800) =>
  `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" font-family="system-ui,Segoe UI,Arial,sans-serif" text-anchor="middle">${s}</text>`;
export const g = (body, transform) => `<g transform="${transform}">${body}</g>`;
/** Scale a drawing around an anchor point. */
export const at = (body, x, y, s = 1, ax = 64, ay = 64) => g(body, `translate(${x - ax * s} ${y - ay * s}) scale(${s})`);

// ---------- people ----------
/**
 * Standing person drawn on a 128 canvas with feet at y=112. Place smaller copies with `at(person(...), x, 112, s, 64, 112)`.
 * arms: down | up | forward | wave | hips
 */
export function person({
  skin = C.skin,
  shirt = C.orange,
  pants = C.violet,
  shoes = C.ink,
  hair = C.violet,
  style = "short",
  skirt = false,
  arms = "down",
  beard = false,
  glasses = false,
  mood = "smile",
  belt = null,
  extraBody = "",
} = {}) {
  const sh = { l: [44, 50], r: [84, 50] };
  const hands = {
    down: [[40, 78], [88, 78]],
    up: [[34, 26], [94, 26]],
    forward: [[54, 70], [74, 70]],
    wave: [[40, 78], [96, 28]],
    hips: [[44, 70], [84, 70]],
  }[arms];
  const elbow = arms === "hips" ? [[32, 60], [96, 60]] : null;
  const arm = (s, h, e) => line(e ? `M${s[0]} ${s[1]} L${e[0]} ${e[1]} L${h[0]} ${h[1]}` : `M${s[0]} ${s[1]} L${h[0]} ${h[1]}`, shirt, 11);
  const hairBack =
    style === "long" ? path("M48 24 Q48 10 64 10 Q80 10 80 24 L82 50 Q64 56 46 50Z", hair) : style === "bun" ? circle(64, 9, 7, hair) : "";
  const hairTop = {
    short: path("M51 25 Q50 12 64 12 Q78 12 77 25 Q64 18 51 25Z", hair),
    long: path("M51 26 Q50 12 64 12 Q78 12 77 26 Q70 17 58 20 Q54 22 51 26Z", hair),
    bun: path("M51 25 Q50 13 64 13 Q78 13 77 25 Q64 18 51 25Z", hair),
    bald: path("M51 28 Q50 22 53 20 L55 28Z M77 28 Q78 22 75 20 L73 28Z", hair),
    cap: path("M50 24 Q50 11 64 11 Q78 11 78 24Z", hair) + rect(62, 20, 26, 5, hair, 2.5),
    curly: [52, 58, 64, 70, 76].map((x, i) => circle(x, 16 + (i % 2) * 2, 6, hair)).join(""),
  }[style] ?? "";
  const legs = skirt
    ? path("M44 74 H84 L90 96 H38Z", pants) + line("M55 96 V104 M73 96 V104", C.skin, 7)
    : line("M55 78 V102", pants, 15) + line("M73 78 V102", pants, 15);
  const mouth = beard ? C.cream : C.ink;
  const face =
    circle(59.5, 27.5, 1.8, C.ink) +
    circle(68.5, 27.5, 1.8, C.ink) +
    (mood === "sad"
      ? line(beard ? "M60 37 Q64 34 68 37" : "M60 35.5 Q64 32.5 68 35.5", mouth, 1.8)
      : mood === "o"
        ? ellipse(64, 34.5, 2.2, 2.6, mouth)
        : line(beard ? "M60 35 Q64 38.5 68 35" : "M60 33 Q64 36.5 68 33", mouth, 1.8));
  return (
    hairBack +
    legs +
    ellipse(53, 108, 9, 4.5, shoes) +
    ellipse(75, 108, 9, 4.5, shoes) +
    arm(sh.l, hands[0], elbow?.[0]) +
    arm(sh.r, hands[1], elbow?.[1]) +
    circle(hands[0][0], hands[0][1], 5, skin) +
    circle(hands[1][0], hands[1][1], 5, skin) +
    rect(42, 40, 44, 42, shirt, 14) +
    (belt ? rect(42, 70, 44, 4, belt) : "") +
    extraBody +
    rect(58, 36, 12, 8, skin, 4) +
    circle(64, 26, 12.5, skin) +
    hairTop +
    (beard ? path("M52 29 Q52 42 64 42 Q76 42 76 29 Q70 34 64 34 Q58 34 52 29Z", hair) : "") +
    (glasses ? line("M55 27.5 h9 M64 27.5 h9", C.ink, 0) + `<circle cx="59.5" cy="27.5" r="4" fill="none" stroke="${C.ink}" stroke-width="1.6"/><circle cx="68.5" cy="27.5" r="4" fill="none" stroke="${C.ink}" stroke-width="1.6"/>` : "") +
    face
  );
}
/** Person placed with feet on y, scaled. */
export const personAt = (opts, x, y = 112, s = 1) => at(person(opts), x, y, s, 64, 112);

/** Bust (head and shoulders), handy for jobs where the prop matters. */
export function bust({ skin = C.skin, shirt = C.orange, hair = C.violet, style = "short", beard = false, glasses = false, hat = "" } = {}) {
  return (
    (style === "long" ? path("M40 44 Q40 18 64 18 Q88 18 88 44 L90 80 Q64 88 38 80Z", hair) : "") +
    path("M26 128 Q26 86 64 86 Q102 86 102 128Z", shirt) +
    rect(56, 70, 16, 20, skin, 6) +
    circle(64, 52, 22, skin) +
    ({
      short: path("M41 50 Q40 26 64 26 Q88 26 87 50 Q64 38 41 50Z", hair),
      long: path("M41 52 Q40 26 64 26 Q88 26 87 52 Q76 36 56 40 Q48 44 41 52Z", hair),
      bald: path("M42 54 Q41 42 46 38 L48 54Z M86 54 Q87 42 82 38 L80 54Z", hair),
      curly: [44, 54, 64, 74, 84].map((x, i) => circle(x, 33 + (i % 2) * 3, 10, hair)).join(""),
    }[style] ?? "") +
    (beard ? path("M43 56 Q43 78 64 78 Q85 78 85 56 Q74 64 64 64 Q54 64 43 56Z", hair) : "") +
    (glasses ? `<circle cx="55" cy="54" r="7" fill="none" stroke="${C.ink}" stroke-width="2.4"/><circle cx="73" cy="54" r="7" fill="none" stroke="${C.ink}" stroke-width="2.4"/>` + line("M62 54 h4", C.ink, 2.4) : "") +
    circle(55, 54, 3, C.ink) +
    circle(73, 54, 3, C.ink) +
    line(beard ? "M57 68 Q64 74 71 68" : "M57 64 Q64 70 71 64", beard ? C.cream : C.ink, 2.6) +
    hat
  );
}

// ---------- places ----------
/** Generic building; roof: flat | gable | dome | arch. Returns markup sitting on y=108. */
export function building({ x = 24, w = 80, h = 70, wall = C.lilac, roof = "flat", roofColor = C.violet, windows = 2, rows = 2, door = C.violet, win = C.yellow } = {}) {
  const top = 108 - h;
  let s = rect(x, top, w, h, wall, 4);
  if (roof === "gable") s += poly(`${x - 6},${top + 2} ${x + w / 2},${top - 24} ${x + w + 6},${top + 2}`, roofColor);
  if (roof === "flat") s += rect(x - 4, top - 6, w + 8, 8, roofColor, 3);
  if (roof === "dome") s += path(`M${x + 8} ${top} Q${x + w / 2} ${top - 40} ${x + w - 8} ${top}Z`, roofColor);
  if (roof === "arch") s += poly(`${x - 4},${top} ${x + w / 2},${top - 16} ${x + w + 4},${top}`, roofColor) + rect(x - 4, top - 2, w + 8, 5, roofColor);
  const cellW = w / windows;
  const cellH = (h - 26) / rows;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < windows; c++) s += rect(x + c * cellW + cellW * 0.25, top + 8 + r * cellH, cellW * 0.5, cellH * 0.6, win, 2);
  s += rect(x + w / 2 - 8, 108 - 20, 16, 20, door, 3);
  return s;
}
export const ground = (fill = C.shadow) => rect(10, 106, 108, 8, fill, 4);
export const sign = (x, y, w, label, bg = C.orange, fg = C.ink, size = 11) => rect(x - w / 2, y - 9, w, 14, bg, 4) + text(x, y + 2, label, fg, size);

export const tree = (x = 64, y = 108, s = 1, leaf = C.green) =>
  at(rect(60, 70, 8, 38, C.brown, 3) + circle(64, 58, 22, leaf) + circle(50, 70, 14, leaf) + circle(78, 70, 14, leaf), x, y, s, 64, 108);
export const pine = (x = 64, y = 108, s = 1, leaf = C.dgreen) =>
  at(rect(60, 92, 8, 16, C.brown, 2) + poly("64,22 88,62 40,62", leaf) + poly("64,40 94,94 34,94", leaf), x, y, s, 64, 108);
export const sun = (x = 64, y = 64, r = 18, color = C.yellow) =>
  [...Array(8)].map((_, i) => {
    const a = (i * Math.PI) / 4;
    return line(`M${x + Math.cos(a) * (r + 6)} ${y + Math.sin(a) * (r + 6)} L${x + Math.cos(a) * (r + 13)} ${y + Math.sin(a) * (r + 13)}`, color, 5);
  }).join("") + circle(x, y, r, color);
export const cloud = (x = 64, y = 60, s = 1, fill = C.lilac) =>
  at(circle(48, 64, 16, fill) + circle(66, 54, 20, fill) + circle(84, 66, 14, fill) + rect(36, 64, 60, 16, fill, 8), x, y, s, 64, 64);
export const drops = (pts, color = C.blue) => pts.map(([x, y]) => path(`M${x} ${y} q-5 8 0 11 q5 -3 0 -11Z`, color)).join("");
export const flake = (x, y, r = 8, color = C.white) =>
  [0, 60, 120].map((a) => g(line(`M${x - r} ${y} H${x + r}`, color, 3), `rotate(${a} ${x} ${y})`)).join("");
export const waves = (y, color = C.blue, x0 = 14, x1 = 114) => {
  let d = `M${x0} ${y}`;
  for (let x = x0; x < x1; x += 16) d += ` q4 -6 8 0 t8 0`;
  return line(d, color, 4);
};
export const moon = (x = 64, y = 60, r = 22, fill = C.yellow, bg = C.tile) => circle(x, y, r, fill) + circle(x + r * 0.45, y - r * 0.3, r * 0.85, bg);
export const star = (x, y, r = 4, fill = C.yellow) => {
  const pts = [...Array(10)].map((_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
  });
  return poly(pts.join(" "), fill);
};
export const mountain = (x, w, h, fill = C.violet, snow = C.cream) =>
  poly(`${x},108 ${x + w / 2},${108 - h} ${x + w},108`, fill) +
  poly(`${x + w / 2 - w * 0.12},${108 - h * 0.76} ${x + w / 2},${108 - h} ${x + w / 2 + w * 0.12},${108 - h * 0.76} ${x + w / 2 + 4},${108 - h * 0.7} ${x + w / 2 - 4},${108 - h * 0.7}`, snow);

// ---------- vehicles ----------
export const wheel = (x, y, r = 9) => circle(x, y, r, C.ink) + circle(x, y, r * 0.4, C.lgray);
export function car({ body = C.orange, x = 64, y = 96, s = 1 } = {}) {
  return at(
    path("M18 86 Q18 72 30 70 L42 52 Q46 46 54 46 H78 Q86 46 90 52 L100 70 Q112 72 112 86 V94 H18Z", body) +
      path("M46 70 L54 54 H64 V70Z M70 70 V54 H78 L88 70Z", C.blue) +
      rect(102, 76, 8, 5, C.yellow, 2) +
      wheel(40, 94, 11) +
      wheel(90, 94, 11),
    x, y, s, 64, 96,
  );
}
export function busBody({ body = C.yellow, stripe = C.orange, poles = false } = {}) {
  return (
    (poles ? line("M44 34 L36 14 M60 34 L52 14", C.lgray, 3) + line("M30 14 H58", C.lgray, 3) : "") +
    rect(14, 34, 100, 56, body, 12) +
    [22, 44, 66, 88].map((x) => rect(x, 42, 18, 20, C.blue, 3)).join("") +
    rect(14, 70, 100, 6, stripe) +
    wheel(36, 92, 10) +
    wheel(92, 92, 10)
  );
}

// ---------- kitchen & things ----------
export function cup({ x = 64, y = 64, s = 1, body = C.cream, liquid = C.brown, saucer = C.lilac, steam = true, band = C.orange } = {}) {
  return at(
    (steam ? line("M54 46c-7-6 7-11 0-19M70 46c-7-6 7-11 0-19", C.lilac, 4.5, 'opacity=".85"') : "") +
      (saucer ? ellipse(64, 98, 38, 9, saucer) + ellipse(64, 96, 26, 5, C.purple) : "") +
      line("M90 64a11 11 0 0 1 0 22", body, 7) +
      path("M38 56h52v20a26 22 0 0 1-52 0z", body) +
      ellipse(64, 56, 26, 6, liquid) +
      (band ? line("M44 68h40", band, 5) : ""),
    x, y, s,
  );
}
export function glass({ x = 64, y = 64, s = 1, liquid = C.orange, fill = 0.7, straw = null } = {}) {
  const top = 30;
  const bot = 104;
  const lt = bot - (bot - top) * fill;
  return at(
    (straw ? line(`M70 ${lt + 6} L82 18 H92`, straw, 5) : "") +
      path(`M40 ${top} H88 L82 ${bot} H46Z`, "#ffffff22") +
      path(`M${40 + (lt - top) * 0.08} ${lt} H${88 - (lt - top) * 0.08} L82 ${bot} H46Z`, liquid) +
      line(`M40 ${top} L46 ${bot} H82 L88 ${top}`, C.lilac, 3),
    x, y, s,
  );
}
export function bottle({ x = 64, y = 64, s = 1, body = C.dgreen, label = C.cream, cap = C.yellow, labelText = "" } = {}) {
  return at(
    rect(56, 14, 16, 10, cap, 3) +
      path("M57 22 H71 V38 Q86 46 86 62 V106 Q86 112 80 112 H48 Q42 112 42 106 V62 Q42 46 57 38Z", body) +
      rect(42, 66, 44, 26, label) +
      (labelText ? text(64, 84, labelText, C.ink, 12) : ""),
    x, y, s,
  );
}
export const plate = (x = 64, y = 92, rx = 44, ry = 12) => ellipse(x, y + 2, rx, ry, C.shadow) + ellipse(x, y, rx, ry, C.cream) + ellipse(x, y - 1, rx * 0.7, ry * 0.65, C.lgray);
export function bowl({ food = C.orange, x = 64, y = 64, s = 1, steam = true } = {}) {
  return at(
    (steam ? line("M54 40c-6-5 6-9 0-16M74 40c-6-5 6-9 0-16", C.lilac, 4) : "") +
      ellipse(64, 60, 40, 10, food) +
      path("M24 60 H104 Q100 96 64 96 Q28 96 24 60Z", C.violet) +
      line("M30 70 H98", C.purple, 4) +
      rect(48, 94, 32, 8, C.violet, 4),
    x, y, s,
  );
}
export function book({ cover = C.orange, x = 64, y = 64, s = 1, title = "" } = {}) {
  return at(
    path("M30 26 H90 Q96 26 96 32 V102 H36 Q30 102 30 96Z", cover) +
      rect(36, 94, 60, 8, C.cream) +
      rect(30, 26, 8, 70, C.ink + "33") +
      rect(46, 40, 38, 6, C.cream, 3) +
      rect(46, 52, 26, 5, C.cream + "aa", 2.5) +
      (title ? text(66, 82, title, C.cream, 18) : ""),
    x, y, s,
  );
}
export function screen({ x = 24, y = 28, w = 80, h = 54, frame = C.ink, glow = C.blue, content = "" } = {}) {
  return rect(x, y, w, h, frame, 8) + rect(x + 6, y + 6, w - 12, h - 12, glow, 4) + content;
}
export const note = (x, y, s = 1, fill = C.yellow) => at(circle(52, 92, 10, fill) + rect(58, 40, 6, 52, fill) + path("M58 36 Q80 40 82 58 Q74 48 64 48Z", fill), x, y, s);
export const coin = (x, y, r = 12, fill = C.yellow, label = "") => circle(x, y, r, fill) + circle(x, y, r * 0.75, C.orange + "55") + (label ? text(x, y + r * 0.4, label, C.dbrown, r * 1.1) : "");
export const arrow = (d, color = C.yellow, w = 6) => line(d, color, w);
export const heart = (x, y, s = 1, fill = C.red) => at(path("M64 100 C20 70 30 30 64 48 C98 30 108 70 64 100Z", fill), x, y, s);
export const clock = (x = 64, y = 64, r = 34, face = C.cream, rim = C.violet) =>
  circle(x, y, r + 5, rim) + circle(x, y, r, face) + line(`M${x} ${y} V${y - r * 0.6} M${x} ${y} L${x + r * 0.45} ${y + r * 0.2}`, C.ink, 4) + circle(x, y, 3, C.ink) +
  [0, 90, 180, 270].map((a) => g(rect(x - 1.5, y - r + 3, 3, 6, C.ink), `rotate(${a} ${x} ${y})`)).join("");
export const balloon = (x, y, fill = C.red) => ellipse(x, y, 10, 13, fill) + line(`M${x} ${y + 13} q-3 10 2 20`, C.lilac, 1.5);
export const speech = (x, y, w, h, fill = C.cream, tail = "left") =>
  rect(x, y, w, h, fill, 12) + (tail === "left" ? poly(`${x + 12},${y + h - 2} ${x + 6},${y + h + 12} ${x + 26},${y + h - 2}`, fill) : poly(`${x + w - 12},${y + h - 2} ${x + w - 6},${y + h + 12} ${x + w - 26},${y + h - 2}`, fill));
