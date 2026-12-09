"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

export type ThemeChoice = "system" | "light" | "dark";
const KEY = "teeark-theme";
const ORDER: ThemeChoice[] = ["system", "light", "dark"];
const LABEL: Record<ThemeChoice, string> = { system: "System", light: "Light", dark: "Dark" };

function apply(choice: ThemeChoice) {
  const root = document.documentElement;
  if (choice === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", choice);
}

/** Cycles System → Light → Dark. The choice is saved on this device only. */
export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [choice, setChoice] = useState<ThemeChoice>("system");

  useEffect(() => {
    let saved: ThemeChoice = "system";
    try {
      saved = (localStorage.getItem(KEY) as ThemeChoice | null) ?? "system";
    } catch {
      // Storage blocked (private browsing or strict settings): fall back to the device setting.
    }
    setChoice(ORDER.includes(saved) ? saved : "system");
  }, []);

  const next = ORDER[(ORDER.indexOf(choice) + 1) % ORDER.length];
  const Icon = choice === "light" ? Sun : choice === "dark" ? Moon : Monitor;

  return (
    <button
      type="button"
      onClick={() => {
        setChoice(next);
        try {
          localStorage.setItem(KEY, next);
        } catch {
          // Storage unavailable: the theme still changes for this visit.
        }
        apply(next);
      }}
      aria-label={`Theme: ${LABEL[choice]}. Switch to ${LABEL[next]}.`}
      title={`Theme: ${LABEL[choice]}`}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap text-espresso hover:text-brown ${
        compact ? "h-11 w-11" : "h-10 px-2 text-sm"
      }`}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
      {compact ? null : <span className="text-sm">Theme · {LABEL[choice]}</span>}
    </button>
  );
}

/** Runs before first paint so the saved theme never flashes. Rendered in <head> by the root layout. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${KEY}');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();`;
