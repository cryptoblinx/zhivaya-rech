import { UNITS } from "../data/content";
import { STORY_COUNT } from "../data/storyCount";
import { isMature, useSrs } from "../lib/srs";
import { ACHIEVEMENTS, courseScore, dayStreak, level, passed, totalXp } from "../lib/game";
import { ProgressBar, Ring } from "../components/bits";
import { Meme, MemeToggle } from "../components/Reactions";
import { Icon } from "../components/Icon";
import { Link } from "react-router-dom";
import { ISSUES, profile, useTakes } from "../lib/voice";
import { PlayBlob } from "./Shadow";
import { syncNow, useSync } from "../lib/sync";

const WEEKS = 16;
const GOALS = [20, 50, 100, 150];

export default function Journey() {
  const state = useSrs();
  const score = courseScore(state);
  const xp = totalXp(state);
  const lvl = level(xp);
  const words = Object.keys(state.cards).length;
  const mastered = Object.values(state.cards).filter(isMature).length;
  const totalWords = UNITS.reduce((n, u) => n + u.words.length, 0);
  const totalExercises = UNITS.reduce((n, u) => n + u.exercises.length, 0);
  const unlocked = ACHIEVEMENTS.filter((a) => state.achievements[a.id]);
  const timeline = unlocked
    .map((a) => ({ ...a, at: state.achievements[a.id] }))
    .sort((a, b) => b.at.localeCompare(a.at));

  return (
    <div className="stack">
      <h1 style={{ fontSize: 28 }}>Your journey</h1>

      <section className="card card-high journey-hero">
        <Ring value={score / 100} size={132} stroke={12}>
          <div>
            <div style={{ fontSize: 40, fontWeight: 800 }}>{score}</div>
            <div className="muted" style={{ fontSize: 12 }}>of 100</div>
          </div>
        </Ring>
        <div className="stack" style={{ gap: 6, minWidth: 0 }}>
          <div style={{ fontWeight: 500 }}>{score < 50 ? "A1 · building the base" : score < 100 ? "A2 · getting fluent with the basics" : "Course complete"}</div>
          <div className="muted" style={{ fontSize: 14 }}>
            Zero to 100 through the whole book: words learned (40), book exercises passed (40) and stories read (20).
          </div>
          <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>Level {lvl.level} · {xp} XP total</div>
          <ProgressBar value={lvl.into / lvl.need} />
          <div className="muted" style={{ fontSize: 12 }}>{lvl.need - lvl.into} XP to level {lvl.level + 1}</div>
        </div>
        <Meme mood={score >= 50 ? "love" : "win"} size={110} />
      </section>

      <div className="badge-grid">
        <Stat icon="flame" value={dayStreak(state)} label="day streak" />
        <Stat icon="sprout" value={`${words}/${totalWords}`} label="words learned" />
        <Stat icon="star" value={mastered} label="words mastered" />
        <Stat icon="check" value={`${passed(state)}/${totalExercises}`} label="exercises passed" />
        <Stat icon="reader" value={`${Object.keys(state.readStories).length}/${STORY_COUNT}`} label="stories read" />
      </div>

      <section className="card stack">
        <h2 style={{ fontSize: 18 }}>Last {WEEKS} weeks</h2>
        <Heatmap xp={state.xp} goal={state.dailyGoal} />
        <div className="row">
          <span className="muted" style={{ fontSize: 14 }}>Daily goal</span>
          {GOALS.map((g) => (
            <button key={g} className="chip" aria-pressed={state.dailyGoal === g} onClick={() => state.setDailyGoal(g)}>{g} XP</button>
          ))}
          <MemeToggle />
        </div>
      </section>

      <Pronunciation />

      <Backup />

      <h2 className="section-title">Achievements · {unlocked.length}/{ACHIEVEMENTS.length}</h2>
      <div className="badge-grid">
        {ACHIEVEMENTS.map((a) => (
          <div key={a.id} className="badge" data-locked={state.achievements[a.id] ? undefined : true}>
            <Icon name={state.achievements[a.id] ? "star" : "info"} size={20} style={{ color: state.achievements[a.id] ? "var(--md-sys-color-primary)" : undefined }} />
            <div style={{ fontWeight: 700, fontSize: 14 }}>{a.title}</div>
            <div className="muted" style={{ fontSize: 12 }}>{a.desc}</div>
          </div>
        ))}
      </div>

      {timeline.length > 0 && (
        <>
          <h2 className="section-title">Milestones</h2>
          <ul className="list">
            {timeline.map((a) => (
              <li key={a.id}>
                <Icon name="star" size={20} style={{ color: "var(--md-sys-color-primary)" }} />
                <div className="grow">
                  <div style={{ fontWeight: 500 }}>{a.title}</div>
                  <div className="muted" style={{ fontSize: 13 }}>{a.desc}</div>
                </div>
                <span className="muted" style={{ fontSize: 13 }}>{new Date(a.at).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function Pronunciation() {
  const takes = useTakes();
  if (!takes?.length) return null;
  const p = profile(takes);
  const byKey = takes.filter((t) => t.audio).reduce<Record<string, typeof takes>>((acc, t) => ((acc[t.key] ??= []).push(t), acc), {});
  const most = Object.values(byKey).sort((a, b) => b.length - a.length)[0];
  const top = p.issues[0]?.[1] ?? 1;
  return (
    <section className="card stack">
      <div className="spread">
        <h2 style={{ fontSize: 18 }}>Pronunciation</h2>
        <Link to="/shadow" className="btn btn-text" style={{ textDecoration: "none" }}>Practise <Icon name="chevronRight" size={18} /></Link>
      </div>
      <div className="badge-grid">
        <Stat icon="mic" value={takes.length} label="takes recorded" />
        {p.first !== null && <Stat icon="sprout" value={`${p.first}%`} label="understood, first 10 takes" />}
        {p.recent !== null && p.scored.length > 10 && <Stat icon="star" value={`${p.recent}%`} label="understood, last 10 takes" />}
        <Stat icon="flame" value={p.trouble.length} label="trouble words" />
      </div>
      {p.issues.length > 0 && (
        <div className="stack" style={{ gap: 8 }}>
          <div className="muted" style={{ fontSize: 14 }}>Sounds that trip you up most</div>
          {p.issues.slice(0, 5).map(([k, n]) => (
            <div key={k} className="stack" style={{ gap: 4 }}>
              <div className="spread" style={{ fontSize: 14 }}><span>{ISSUES[k].label}</span><span className="muted">{n}×</span></div>
              <ProgressBar value={n / top} />
            </div>
          ))}
        </div>
      )}
      {p.trouble.length > 0 && (
        <div className="row ru" style={{ gap: 6 }}>
          {p.trouble.slice(0, 12).map((w) => <span key={w} className="tag" style={{ fontSize: 15 }}>{w}</span>)}
        </div>
      )}
      {most?.length > 1 && (
        <div className="stack" style={{ gap: 6 }}>
          <div className="muted" style={{ fontSize: 14 }}>Then and now · <span className="ru">{most[0].text}</span></div>
          <div className="row">
            <PlayBlob blob={most[0].audio} label="Play your first take" text={new Date(most[0].at).toLocaleDateString()} />
            <PlayBlob blob={most[most.length - 1].audio} label="Play your latest take" text={new Date(most[most.length - 1].at).toLocaleDateString()} />
          </div>
        </div>
      )}
    </section>
  );
}

function ago(iso: string) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  if (min < 60 * 24) return `${Math.round(min / 60)} h ago`;
  return new Date(iso).toLocaleDateString();
}

function Backup() {
  const { state, at, message } = useSync();
  const text =
    state === "syncing" ? "Backing up…"
    : state === "offline" ? "Offline. It backs up when you're connected again."
    : state === "error" ? message ?? "Backup failed. It will retry."
    : at ? `Backed up ${ago(at)}`
    : "Not backed up yet";
  return (
    <section className="card stack" style={{ gap: 8 }}>
      <div className="spread">
        <h2 style={{ fontSize: 18 }}>Backup</h2>
        <button className="btn btn-text" disabled={state === "syncing"} onClick={() => syncNow()}>
          <Icon name="refresh" size={18} /> Back up now
        </button>
      </div>
      <div role="status" style={{ color: state === "error" ? "var(--md-sys-color-error)" : undefined }}>{text}</div>
      <p className="muted" style={{ margin: 0, fontSize: 13 }}>
        Your progress, mistakes, tutor chats and pronunciation results are saved to your private backup and restored on any device where you log in. Voice recordings stay on this phone.
      </p>
    </section>
  );
}

function Stat({ icon, value, label }: { icon: Parameters<typeof Icon>[0]["name"]; value: React.ReactNode; label: string }) {
  return (
    <div className="badge">
      <Icon name={icon} size={20} style={{ color: "var(--md-sys-color-primary)" }} />
      <div style={{ fontSize: 22, fontWeight: 800 }}>{value}</div>
      <div className="muted" style={{ fontSize: 12 }}>{label}</div>
    </div>
  );
}

function Heatmap({ xp, goal }: { xp: Record<string, number>; goal: number }) {
  const end = new Date();
  const start = new Date(end);
  start.setDate(end.getDate() - (WEEKS * 7 - 1) - end.getDay());
  const cells = [];
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const key = d.toISOString().slice(0, 10);
    const v = xp[key] ?? 0;
    const strength = v === 0 ? 0 : Math.min(1, 0.25 + (0.75 * v) / goal);
    cells.push(
      <span
        key={key}
        title={`${key}: ${v} XP`}
        style={v ? { background: v >= goal ? "var(--success)" : `color-mix(in srgb, var(--md-sys-color-primary) ${Math.round(strength * 100)}%, transparent)` } : undefined}
      />,
    );
  }
  return <div className="heatmap" style={{ overflowX: "auto" }}>{cells}</div>;
}
