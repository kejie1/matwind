import { useEffect, useState } from "react";
import { useT } from "./locale";

/** Docs-only theme switch. index.html runs the same logic inline before first paint. */
export type ThemeChoice = "light" | "dark" | "system";

export const THEME_KEY = "matwind-theme";

function readChoice(): ThemeChoice {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function systemDark() {
  return (
    typeof matchMedia === "function" &&
    matchMedia("(prefers-color-scheme: dark)").matches
  );
}

export function applyTheme(choice: ThemeChoice) {
  const dark = choice === "dark" || (choice === "system" && systemDark());
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.classList.toggle("light", !dark);
}

export function useThemeChoice() {
  const [choice, setChoice] = useState<ThemeChoice>(readChoice);

  useEffect(() => {
    applyTheme(choice);
    if (choice !== "system" || typeof matchMedia !== "function") return;
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [choice]);

  const set = (next: ThemeChoice) => {
    try {
      if (next === "system") localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, next);
    } catch {
      /* private mode: still switch for this page view */
    }
    setChoice(next);
  };

  return [choice, set] as const;
}

const paths: Record<ThemeChoice, string> = {
  light:
    "M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0-5v2m0 16v2M4.22 4.22l1.42 1.42m12.72 12.72 1.42 1.42M2 12h2m16 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42",
  dark: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z",
  system: "M3 4h18v12H3zM8 20h8M12 16v4",
};

export function ThemeToggle() {
  const t = useT();
  const [choice, setChoice] = useThemeChoice();
  const label: Record<ThemeChoice, string> = {
    light: t("浅色", "Light"),
    dark: t("深色", "Dark"),
    system: t("跟随系统", "System"),
  };
  return (
    <div
      role="group"
      aria-label={t("主题", "Theme")}
      className="flex overflow-hidden rounded-lg border border-slate-200 text-xs font-semibold"
    >
      {(["light", "dark", "system"] as const).map((c) => (
        <button
          key={c}
          type="button"
          aria-pressed={choice === c}
          aria-label={label[c]}
          title={label[c]}
          onClick={() => setChoice(c)}
          className={`flex cursor-pointer items-center justify-center border-0 px-2 py-1.5 ${
            choice === c
              ? "bg-[var(--doc-invert)] text-[var(--doc-invert-ink)]"
              : "bg-[var(--doc-surface)] text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          }`}
        >
          <svg
            viewBox="0 0 24 24"
            className="size-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d={paths[c]} />
          </svg>
        </button>
      ))}
    </div>
  );
}
