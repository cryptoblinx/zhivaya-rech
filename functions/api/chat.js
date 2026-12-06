// Book-grounded Russian tutor. The password gate in ../_middleware.js runs first; ANTHROPIC_API_KEY is a Pages secret.
import a1 from "../../src/data/a1.json";
import u1 from "../../src/data/units/u1.lesson.json";
import u2 from "../../src/data/units/u2.lesson.json";
import u3 from "../../src/data/units/u3.lesson.json";
import u4 from "../../src/data/units/u4.lesson.json";
import u5 from "../../src/data/units/u5.lesson.json";
import u6 from "../../src/data/units/u6.lesson.json";
import u7 from "../../src/data/units/u7.lesson.json";
import u8 from "../../src/data/units/u8.lesson.json";
import u9 from "../../src/data/units/u9.lesson.json";
import u10 from "../../src/data/units/u10.lesson.json";

const LESSONS = { u1, u2, u3, u4, u5, u6, u7, u8, u9, u10 };
const UNITS = a1.units.filter((u) => LESSONS[u.id]);
const MODEL = "claude-haiku-5-5";
const MAX_TURNS = 24;
const MAX_CHARS = 2000;

const RULES = `You are a friendly, patient Russian tutor inside a personal study app built on the textbook «Живая речь A1». The learner started from zero and is working through the book unit by unit. They understand English and Spanish; always explain in English.

Stay inside the book:
- Use only the grammar and vocabulary from the units listed below (the current unit and earlier ones). If you truly need another word, mark it "(new)" and translate it.
- If asked about something the book has not covered yet, say in one sentence that it comes later (or is outside the book) and steer back to the current unit.
- Politely decline anything unrelated to learning Russian.

How to teach:
- Keep replies short: 2 to 6 sentences, or a short list. One idea at a time.
- Write Russian in Cyrillic with stress marks (а́) on words of two or more syllables, followed by an English translation in parentheses when the learner may not know it.
- When the learner writes Russian, first say whether it is correct. If not, show the corrected version and explain the single most important fix in one line.
- For quizzes, ask one question at a time and wait for the answer.
- In conversation practice, play a simple role, ask one question per turn, and keep Russian sentences short.
- Never use transliteration unless asked.`;

const line = (e) => `${e.ru} — ${e.en}`;

function fullUnit(u) {
  const lesson = LESSONS[u.id];
  const topics = u.topics.map((t) => {
    const l = lesson.topics.find((x) => x.code === t.code) ?? {};
    const parts = [`### ${t.code} ${t.title}`];
    if (l.summary?.length) parts.push(l.summary.map((s) => `- ${s}`).join("\n"));
    if (l.table) parts.push([l.table.headers, ...l.table.rows].map((r) => r.join(" | ")).join("\n"));
    if (l.examples?.length) parts.push(l.examples.map(line).join("\n"));
    return parts.join("\n");
  });
  return [
    `## CURRENT UNIT: ${u.title}`,
    topics.join("\n\n"),
    `### Vocabulary\n${lesson.vocab.map(line).join("\n")}`,
    `### Phrases\n${lesson.phrases.map(line).join("\n")}`,
  ].join("\n\n");
}

function earlierUnit(u) {
  const lesson = LESSONS[u.id];
  return `## ${u.title} (already studied)\nTopics: ${u.topics.map((t) => `${t.code} ${t.title}`).join("; ")}\nWords: ${lesson.vocab.map((v) => v.ru).join(", ")}`;
}

const SYSTEM = Object.fromEntries(
  UNITS.map((u, i) => [u.id, `${RULES}\n\n# Book content\n\n${UNITS.slice(0, i).map(earlierUnit).join("\n\n")}\n\n${fullUnit(u)}`]),
);

const MAX_PROFILE = 3000;

function learnerBlock(raw) {
  if (typeof raw !== "string" || !raw.trim()) return [];
  const text = `# This learner's weak spots (tracked by the app)
${raw.slice(0, MAX_PROFILE)}

Use this to personalise the lesson:
- When quizzing or practising, work these items in often, mixed with the rest of the unit. Don't drill one item twice in a row.
- If they repeat one of these mistakes, point out that it is a recurring one and give a short memory hook.
- When they ask to practise their weak spots, go through these items one question at a time.
- For pronunciation problems, give a one-line articulation tip when the sound comes up; you cannot hear them, so don't claim to.
- Don't list or recite this data unless they ask what you know about them.`;
  return [{ type: "text", text }];
}

const SPOKEN = [{ type: "text", text: `# Voice turn
The learner's last message was spoken aloud and transcribed by speech recognition, and your reply will be read aloud by text-to-speech.
- Ignore missing punctuation and capital letters.
- A misspelled word is the recognizer's fault, never theirs: silently read it as the word they meant and never mention spelling. Only correct grammar they clearly said (endings, word order, gender).
- Keep the conversation going: end with one short question they can answer aloud.
- Reply in 1 to 3 short sentences, like speech: no lists, tables, headings or emoji.
- Put Russian sentences first and the English after, so it reads naturally aloud.` }];

function cleanMessages(raw) {
  if (!Array.isArray(raw)) return null;
  const msgs = raw
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }))
    .slice(-MAX_TURNS);
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length || msgs.at(-1).role !== "user") return null;
  return msgs.filter((m, i) => i === 0 || m.role !== msgs[i - 1].role);
}

function textStream(body) {
  const dec = new TextDecoder();
  const enc = new TextEncoder();
  let buf = "";
  return body.pipeThrough(
    new TransformStream({
      transform(chunk, ctrl) {
        buf += dec.decode(chunk, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop();
        for (const l of lines) {
          if (!l.startsWith("data: ")) continue;
          const ev = JSON.parse(l.slice(6));
          if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta") ctrl.enqueue(enc.encode(ev.delta.text));
          if (ev.type === "error") ctrl.enqueue(enc.encode(`\n\n[Tutor error: ${ev.error?.message ?? "unknown"}]`));
        }
      },
    }),
  );
}

const fail = (message, status) => new Response(message, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });

export async function onRequestPost({ request, env }) {
  if (!env.ANTHROPIC_API_KEY) return fail("The tutor is not set up yet (missing ANTHROPIC_API_KEY).", 503);
  const body = await request.json().catch(() => null);
  const system = SYSTEM[body?.unit];
  const messages = cleanMessages(body?.messages);
  if (!system || !messages) return fail("Bad request.", 400);
  if (body.spoken === true) {
    const last = messages.at(-1);
    last.content = `[Voice message, auto-transcribed: spelling and punctuation come from the recognizer, not from me]\n${last.content}`;
  }

  const upstream = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: env.CHAT_MODEL ?? MODEL,
      max_tokens: 700,
      thinking: { type: "disabled" },
      stream: true,
      system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }, ...learnerBlock(body.profile), ...(body.spoken === true ? SPOKEN : [])],
      messages,
    }),
  });
  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => "");
    return fail(`The tutor could not answer (${upstream.status}). ${detail.slice(0, 300)}`, 502);
  }
  return new Response(textStream(upstream.body), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
