// Generative UI: whenever the agent calls `search_products`, assistant-ui renders
// THIS component inline in the thread instead of raw tool output. We feed the
// tool's A2UI spec into our A2UI renderer → product cards appear "at the bottom".
import { makeAssistantToolUI } from "@assistant-ui/react";
import { Loader2, Sparkles } from "lucide-react";
import type { A2uiSpec } from "../lib/a2ui";
import { A2uiRenderer } from "./a2ui/A2uiRenderer";

type Args = { query: string; category: string | null };
type Result = { spec: A2uiSpec; count: number; category: string | null };

export const ProductSearchToolUI = makeAssistantToolUI<Args, Result>({
  toolName: "search_products",
  render: ({ args, result, status }) => {
    if (status.type === "running" || !result) {
      return (
        <div className="tool-loading">
          <Loader2 size={16} className="spin" />
          Searching the catalog for “{args?.query ?? "items"}”…
        </div>
      );
    }
    return (
      <div className="tool-result">
        <div className="tool-result-badge">
          <Sparkles size={13} /> Rendered by A2UI · {result.count} items
        </div>
        <A2uiRenderer spec={result.spec} />
      </div>
    );
  },
});
