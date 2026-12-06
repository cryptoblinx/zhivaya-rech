import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ACHIEVEMENTS, memeSrc, pickMeme, useReaction, type Mood } from "../lib/game";
import { useSrs } from "../lib/srs";
import { Icon } from "./Icon";

export function ReactionLayer() {
  const { current, clear } = useReaction();
  useEffect(() => {
    if (!current) return;
    const t = setTimeout(clear, current.big ? 2600 : 1500);
    return () => clearTimeout(t);
  }, [current, clear]);

  return (
    <div className="reaction-layer" aria-live="polite">
      <AnimatePresence>
        {current && (
          <motion.div
            key={current.key}
            className={`reaction${current.big ? " reaction-big" : ""}`}
            data-mood={current.mood}
            initial={{ opacity: 0, scale: 0.4, rotate: -8, y: 40 }}
            animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 20, transition: { duration: 0.15 } }}
            transition={{ type: "spring", stiffness: 420, damping: 18 }}
          >
            {current.memeId && <img src={memeSrc(current.memeId)} alt="" />}
            {current.text && <div className="reaction-text">{current.text}</div>}
            {current.sub && <div className="reaction-sub">{current.sub}</div>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Unlocks achievements whenever progress changes and celebrates the newest one. */
export function AchievementWatcher() {
  useEffect(() => {
    const check = () => {
      const s = useSrs.getState();
      const fresh = ACHIEVEMENTS.filter((a) => !s.achievements[a.id] && a.test(s));
      if (!fresh.length) return;
      s.unlock(fresh.map((a) => a.id));
      const a = fresh[fresh.length - 1];
      // Let the answer's own reaction play first.
      setTimeout(() => useReaction.getState().show({ mood: "wow", text: a.title, sub: `Achievement · ${a.desc}`, big: true }), 1200);
    };
    check();
    return useSrs.subscribe(check);
  }, []);
  return null;
}

/** A meme that stays on screen, e.g. as the mascot on Today. */
export function Meme({ mood, size = 120 }: { mood: Mood; size?: number }) {
  const on = useSrs((s) => s.memes);
  const [meme] = useState(() => pickMeme(mood));
  if (!on || !meme) return null;
  return (
    <motion.img
      src={memeSrc(meme.id)}
      alt=""
      width={size}
      height={size}
      style={{ objectFit: "contain", flexShrink: 0 }}
      initial={{ scale: 0.6, opacity: 0, rotate: -6 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 16 }}
    />
  );
}

export function MemeToggle() {
  const { memes, setMemes } = useSrs();
  return (
    <button className="chip" aria-pressed={memes} onClick={() => setMemes(!memes)}>
      <Icon name={memes ? "check" : "close"} size={16} /> &nbsp;Meme reactions
    </button>
  );
}
