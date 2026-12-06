import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { UNITS } from "../data/content";
import { dueIds, learnedToday, useSrs } from "../lib/srs";
import { useState } from "react";
import { dayStreak, level, totalXp, xpToday, type Mood } from "../lib/game";
import { ProgressBar, Ring } from "../components/bits";
import { Meme } from "../components/Reactions";
import { Icon } from "../components/Icon";

// The mascot on the home screen always cheers; worried or sad memes are only for answer feedback.
const HAPPY: Mood[] = ["win", "laugh", "love"];

export default function Today() {
  const state = useSrs();
  const { cards, days, newPerDay, dailyGoal } = state;
  const due = dueIds(cards).length;
  const newLeft = Math.max(0, newPerDay - learnedToday(days));
  const nextUnit = UNITS.find((u) => u.words.some((w) => !cards[w.id])) ?? UNITS[0];
  const total = Object.keys(cards).length;
  const xp = xpToday(state);
  const run = dayStreak(state);
  const lvl = level(totalXp(state));
  const goalDone = xp >= dailyGoal;
  const [mood] = useState(() => HAPPY[Math.floor(Math.random() * HAPPY.length)]);
  const line = goalDone ? "Daily goal done. Легенда." : run > 0 && xp === 0 ? `Don't lose your ${run}-day streak!` : xp === 0 ? "Let's get today's XP." : `${dailyGoal - xp} XP to today's goal`;

  return (
    <div className="stack">
      <header className="card card-high" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16, padding: 16, borderRadius: "var(--radius-xl)" }}>
        <div style={{ flexShrink: 0 }}><Meme mood={mood} size={104} /></div>
        <div className="grow" style={{ minWidth: "min(100%, 12em)", flex: 1 }}>
          <h1 style={{ fontSize: 28 }}>Привет!</h1>
          <p style={{ margin: "2px 0 10px", fontWeight: 500 }}>{line}</p>
          <div className="row" style={{ gap: 20 }}>
            <Ring value={xp / dailyGoal} size={56} color={goalDone ? "var(--success)" : undefined}>
              <span style={{ fontSize: 13, fontWeight: 700 }}>{xp}<br /><span className="muted" style={{ fontSize: 12, fontWeight: 400 }}>/{dailyGoal}</span></span>
            </Ring>
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ textAlign: "center" }}>
              <div className="stat" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <Icon name="flame" size={24} style={{ color: run ? "#ff8a3d" : "var(--md-sys-color-outline)" }} fill="currentColor" fillOpacity={run ? 0.35 : 0} />
                {run}
              </div>
              <div className="muted" style={{ fontSize: 12 }}>day streak</div>
            </motion.div>
            <Link to="/journey" style={{ textDecoration: "none", color: "inherit", minWidth: 120, minHeight: 48, flex: 1, display: "grid", alignContent: "center", gap: 2 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>Level {lvl.level}</div>
              <ProgressBar value={lvl.into / lvl.need} />
              <div className="muted" style={{ fontSize: 12 }}>{lvl.into}/{lvl.need} XP</div>
            </Link>
          </div>
        </div>
      </header>

      <section className="card stack" aria-labelledby="plan">
        <h2 id="plan" style={{ fontSize: 18 }}>1 · Review what's due</h2>
        <p className="muted" style={{ margin: 0 }}>
          Recall before you reveal. Spaced retrieval is the single most effective way to make words stick.
        </p>
        <div>
          <Link to="/study/review" className="btn btn-filled" aria-disabled={due === 0} style={{ textDecoration: "none", pointerEvents: due ? undefined : "none", opacity: due ? 1 : 0.38 }}>
            Review {due} card{due === 1 ? "" : "s"}
          </Link>
        </div>
      </section>

      <section className="card stack" aria-labelledby="new">
        <h2 id="new" style={{ fontSize: 18 }}>2 · Learn new words</h2>
        <p className="muted" style={{ margin: 0 }}>
          {newLeft} new left today from <strong>{nextUnit.title}</strong>. You'll meet them, then drill them until you can recognize, hear and type each one.
        </p>
        <div className="row">
          <Link to={`/study/learn?unit=${nextUnit.id}`} className="btn btn-tonal" style={{ textDecoration: "none" }}>
            Learn 5 words
          </Link>
          <Link to={`/units/${nextUnit.id}`} className="btn btn-text" style={{ textDecoration: "none" }}>
            Read the grammar first
          </Link>
        </div>
      </section>

      <section className="card stack" aria-labelledby="speak">
        <h2 id="speak" style={{ fontSize: 18 }}>3 · Shadow for 10 minutes</h2>
        <p className="muted" style={{ margin: 0 }}>Listen to a phrase, repeat it right away out loud, then record yourself and compare.</p>
        <div>
          <Link to="/shadow" className="btn btn-outlined" style={{ textDecoration: "none" }}>Start shadowing</Link>
        </div>
      </section>

      <section className="card stack" aria-labelledby="tutor">
        <h2 id="tutor" style={{ fontSize: 18 }}>4 · Talk with the tutor</h2>
        <p className="muted" style={{ margin: 0 }}>Get quizzed or chat in simple Russian about {nextUnit.title}, using only what the book has taught so far.</p>
        <div>
          <Link to={`/chat/${nextUnit.id}`} className="btn btn-outlined" style={{ textDecoration: "none" }}><Icon name="chat" size={18} /> Open tutor</Link>
        </div>
      </section>

      <h2 className="section-title">Progress · {total} items in your memory</h2>
      <ul className="list">
        {UNITS.map((u) => {
          const known = u.words.filter((w) => cards[w.id]).length;
          return (
            <li key={u.id}>
              <Link to={`/units/${u.id}`} className="grow" style={{ textDecoration: "none", color: "inherit", minHeight: 44, display: "grid", alignContent: "center", gap: 4 }}>
                <div className="spread">
                  <span>{u.title}</span>
                  <span className="muted" style={{ fontSize: 14 }}>{known}/{u.words.length} words</span>
                </div>
                <ProgressBar value={u.words.length ? known / u.words.length : 0} />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
