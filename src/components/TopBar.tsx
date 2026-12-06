import { useLocation, useNavigate } from "react-router-dom";
import { Icon } from "./Icon";

const PARENT: [RegExp, string][] = [
  [/^\/units\/[^/]+$/, "/units"],
  [/^\/read\/[^/]+$/, "/read"],
];

export function TopBar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isHome = pathname === "/";

  function back() {
    // react-router stores its own history index; 0 means the app was opened directly on this page.
    if ((window.history.state?.idx ?? 0) > 0) return navigate(-1);
    navigate(PARENT.find(([re]) => re.test(pathname))?.[1] ?? "/");
  }

  return (
    <header className="topbar">
      {!isHome && (
        <button className="icon-btn" aria-label="Go back" onClick={back}>
          <Icon name="back" />
        </button>
      )}
    </header>
  );
}
