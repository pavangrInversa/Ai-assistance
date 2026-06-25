// Decorative provider tabs like the Gemini reference screenshot.
// "StyleHub" is the active, working assistant; the others are showcase tabs.
import { ArrowUpRight, Maximize2 } from "lucide-react";

const TABS = ["StyleHub", "ChatGPT", "Claude", "Grok", "Gemini", "Perplexity"];

export function TopTabs({ active, onChange }: { active: string; onChange: (t: string) => void }) {
  return (
    <header className="topbar">
      <nav className="tabs">
        {TABS.map((t) => (
          <button
            key={t}
            className={`tab ${active === t ? "is-active" : ""}`}
            onClick={() => onChange(t)}
          >
            {t}
          </button>
        ))}
        <button className="tab tab-more">Explore More →</button>
      </nav>
      <div className="topbar-actions">
        <button className="icon-btn" aria-label="Open in new tab"><ArrowUpRight size={18} /></button>
        <button className="icon-btn" aria-label="Expand"><Maximize2 size={16} /></button>
      </div>
    </header>
  );
}
