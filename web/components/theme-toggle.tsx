"use client";

import { useEffect, useState } from "react";
import { THEME_STORAGE_KEY } from "@/lib/theme";

// Switches between the Paper (light) and Ink (dark) editions, as a sun/moon icon. Until someone
// presses it the page follows their system setting; their choice is then
// remembered in localStorage. The script in app/layout.tsx applies a stored
// choice before the first paint, so the page never flashes the wrong theme.

type Theme = "light" | "dark";

function currentTheme(): Theme {
  const chosen = document.documentElement.getAttribute("data-theme");
  if (chosen === "light" || chosen === "dark") return chosen;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeToggle() {
  // Unknown on the server; read once mounted.
  const [theme, setTheme] = useState<Theme | null>(null);
  // Set on the first press, so the icon only animates when someone switches.
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    setTheme(currentTheme());
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setTheme(currentTheme());
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  function toggle() {
    const next: Theme = currentTheme() === "light" ? "dark" : "light";
    const apply = () => {
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Storage can be blocked; the choice still holds for this visit.
      }
      setTheme(next);
      setPressed(true);
    };
    // Cross-fade the whole page where the browser supports view transitions,
    // so the switch between Paper and Ink is never an abrupt brightness jump.
    if (typeof document.startViewTransition === "function") document.startViewTransition(apply);
    else apply();
  }

  // An icon-only button: a moon while the page is light (press for dark), a sun
  // while it is dark (press for light). Both icons are always in the markup and
  // CSS shows the right one from the same rules that pick the theme, so the icon
  // is correct on the first paint, before this component has read anything.
  const label =
    theme === null ? "Switch between light and dark mode" : theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      className="theme-toggle pressable"
      onClick={toggle}
      aria-label={label}
      title={label}
      data-pressed={pressed || undefined}
      suppressHydrationWarning
    >
      <svg className="theme-toggle__icon theme-toggle__moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path className="theme-toggle__fill" d="M20.2 14.6A8.5 8.5 0 0 1 9.4 3.8a8.5 8.5 0 1 0 10.8 10.8Z" />
      </svg>
      <svg className="theme-toggle__icon theme-toggle__sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle className="theme-toggle__fill" cx="12" cy="12" r="4.25" />
        <path
          className="theme-toggle__rays"
          d="M12 2.5v2.25M12 19.25v2.25M2.5 12h2.25M19.25 12h2.25M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"
        />
      </svg>
    </button>
  );
}
