import React, { useEffect, useState } from "react";
import { ArrowUpRight, BookOpen, Layers3 } from "lucide-react";

// Adapted from Tripzy AppShell and ui/kit.
export function useDarkMode() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("dejavu:theme", dark ? "dark" : "light");
    } catch {}
  }, [dark]);
  return [dark, () => setDark((d) => !d)];
}
export function Segmented({ value, options, onChange }) {
  return (
    <div className="segmented" role="group" aria-label="Use Hindsight memory">
      {options.map((o) => (
        <button
          type="button"
          key={o.label}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
export function Field({ label, ...props }) {
  return (
    <label className="field">
      {label}
      <input className="tz-input" required {...props} />
    </label>
  );
}
function formatMemory(text) {
  return text
    .split("\n")
    .slice(1)
    .filter((line) => {
      const idx = line.indexOf(":");
      return idx === -1 ? line.trim() !== "" : line.slice(idx + 1).trim() !== "";
    })
    .join("\n");
}

export function Evidence({ memories = [], pending = false, mode = true }) {
  return (
    <section className="evidence" data-tour="evidence-panel">
      <header>
        <Layers3 size={20} />
        <span>Memory panel</span>
        <b>{memories.length}</b>
      </header>
      {memories.length === 0 ? (
        <div className="empty">
          <BookOpen size={28} />
          <h3>
            {pending
              ? "Retrieving evidence…"
              : mode
                ? "No evidence selected"
                : "Memory is off"}
          </h3>
          <p>
            {mode
              ? "Historical records cited in your answer appear here."
              : "This answer uses no historical records."}
          </p>
        </div>
      ) : (
        memories.map((m) => (
          <details key={m.deal_id}>
            <summary>
              <small>
                {m.deal_id}{" "}
                {/outcome: won|· won ·/i.test(m.text)
                  ? " · Won"
                  : /outcome: lost|· lost ·/i.test(m.text)
                    ? " · Lost"
                    : ""}
              </small>
              <strong>
                {m.text
                  .split("\n")[0]
                  .replace(/^Deal D-[\w]+ at /, "")
                  .replace(/\.$/, "")}
              </strong>
              <ArrowUpRight size={15} />
            </summary>
            <pre>{formatMemory(m.text)}</pre>
          </details>
        ))
      )}
    </section>
  );
}
