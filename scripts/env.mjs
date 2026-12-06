import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

// Pasted keys often carry invisible characters (BOM, zero-width or non-breaking spaces) that break auth.
const INVISIBLE = /[\uFEFF\u200B-\u200D\u2060\u00A0]/g;

const file = join(root, ".env.local");
if (existsSync(file)) {
  for (const raw of readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.replace(INVISIBLE, "").trim();
    const m = line.match(/^([A-Z_][A-Z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    const value = m[2].trim().replace(/^(['"])(.*)\1$/, "$2").trim();
    // The project file wins over system-wide variables, which may hold stale keys from other tools.
    if (value) process.env[m[1]] = value;
  }
}
