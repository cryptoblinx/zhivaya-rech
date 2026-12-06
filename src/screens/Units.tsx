import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { UNITS } from "../data/content";
import { useSrs } from "../lib/srs";
import { unitProgress } from "../lib/game";
import { Ring } from "../components/bits";
import { Icon } from "../components/Icon";

const ZIGZAG = [0, 40, 80, 40];

export default function Units() {
  const state = useSrs();
  const progress = UNITS.map((u) => unitProgress(state, u.id));
  const current = progress.findIndex((p) => p.total < 1);

  return (
    <div className="stack">
      <h1 style={{ fontSize: 28 }}>Your path</h1>
      <p className="muted" style={{ margin: 0 }}>
        Живая речь A1, unit by unit. A unit is complete when every word is learned and every book exercise is passed (80%+). Nothing is locked: jump to where you are.
      </p>
      <div className="path">
        <Link to="/alphabet" className="path-node">
          <Ring value={1} size={64} color="var(--md-sys-color-tertiary)"><Icon name="alphabet" /></Ring>
          <div>
            <div style={{ fontWeight: 500 }}>Alphabet & sounds</div>
            <div className="muted" style={{ fontSize: 14 }}>The 33 letters, practice anytime</div>
          </div>
        </Link>
        {UNITS.map((u, i) => {
          const p = progress[i];
          const done = p.total >= 1;
          const isCurrent = i === current;
          return (
            <div key={u.id} style={{ marginLeft: ZIGZAG[i % ZIGZAG.length] }}>
              <div className="path-connector" style={{ marginLeft: 38, background: done ? "var(--success)" : undefined }} />
              <Link to={`/units/${u.id}`} className="path-node" style={isCurrent ? { background: "var(--md-sys-color-surface-container)" } : undefined}>
                <motion.div
                  animate={isCurrent ? { scale: [1, 1.07, 1] } : undefined}
                  transition={isCurrent ? { repeat: Infinity, duration: 1.8 } : undefined}
                >
                  <Ring value={p.total} size={64} color={done ? "var(--success)" : undefined}>
                    {done ? <Icon name="check" style={{ color: "var(--success)" }} /> : <span style={{ fontSize: 22, fontWeight: 700 }}>{i + 1}</span>}
                  </Ring>
                </motion.div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 500 }}>
                    {u.title}
                    {isCurrent && <span className="tag" style={{ marginLeft: 8, background: "var(--md-sys-color-primary)", color: "var(--md-sys-color-on-primary)" }}>Continue</span>}
                  </div>
                  <div className="muted" style={{ fontSize: 14 }}>{u.topics.filter((t) => t.code !== "intro").map((t) => t.title).join(" · ")}</div>
                  <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                    Words {Math.round(p.words * 100)}% · Exercises {Math.round(p.exercises * 100)}%
                  </div>
                </div>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
