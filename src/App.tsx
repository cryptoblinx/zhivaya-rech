import { lazy, Suspense, useEffect, useRef, type ReactNode } from "react";
import { HashRouter, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import Today from "./screens/Today";
import Units from "./screens/Units";
import UnitView from "./screens/UnitView";
import Session from "./screens/Session";
import Alphabet from "./screens/Alphabet";
import Shadow from "./screens/Shadow";
import { Icon, type IconName } from "./components/Icon";
import { TopBar } from "./components/TopBar";
import { AchievementWatcher, ReactionLayer } from "./components/Reactions";
import Journey from "./screens/Journey";
import Chat from "./screens/Chat";

const Library = lazy(() => import("./screens/Library"));
const Reader = lazy(() => import("./screens/Reader"));

// Fetch the reader chunk once the app is idle so the service worker has it for offline use.
const warmReader = () => { import("./screens/Library"); import("./screens/Reader"); };
if ("requestIdleCallback" in window) requestIdleCallback(warmReader, { timeout: 5000 });
else setTimeout(warmReader, 3000);

const NAV: { to: string; icon: IconName; label: string }[] = [
  { to: "/", icon: "today", label: "Today" },
  { to: "/units", icon: "units", label: "Path" },
  { to: "/read", icon: "reader", label: "Read" },
  { to: "/shadow", icon: "mic", label: "Speak" },
  { to: "/journey", icon: "star", label: "Journey" },
];

function Screen({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const ref = useRef<HTMLElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    ref.current?.focus({ preventScroll: true });
  }, [pathname]);
  return (
    <main className="main" id="main" tabIndex={-1} ref={ref}>
      <TopBar />
      <ErrorBoundary key={pathname}>
        <Suspense fallback={<p className="muted" role="status">Loading…</p>}>{children}</Suspense>
      </ErrorBoundary>
    </main>
  );
}

export default function App() {
  return (
    <HashRouter>
      <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }}>Skip to content</a>
      <div className="shell">
        <nav className="nav" aria-label="Main">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === "/"}>
              <span className="pill"><Icon name={n.icon} /></span>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <Screen>
          <Routes>
            <Route path="/" element={<Today />} />
            <Route path="/units" element={<Units />} />
            <Route path="/units/:unitId" element={<UnitView />} />
            <Route path="/study/:mode" element={<Session />} />
            <Route path="/alphabet" element={<Alphabet />} />
            <Route path="/shadow" element={<Shadow />} />
            <Route path="/read" element={<Library />} />
            <Route path="/read/:storyId" element={<Reader />} />
            <Route path="/journey" element={<Journey />} />
            <Route path="/chat/:unitId?" element={<Chat />} />
          </Routes>
        </Screen>
        <ReactionLayer />
        <AchievementWatcher />
      </div>
      </MotionConfig>
    </HashRouter>
  );
}
