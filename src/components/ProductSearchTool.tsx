// Generative UI: when the agent calls `search_products`, we (1) push the results
// into the right-hand canvas, and (2) render a compact summary inline in the chat
// (the full grid lives in the canvas, Mindtrip-style).
import { useEffect } from "react";
import { makeAssistantToolUI } from "@assistant-ui/react";
import { Loader2, ArrowRight, Sparkles } from "lucide-react";
import { canvasStore } from "../lib/canvasStore";
import type { A2uiSpec } from "../lib/a2ui";

type Args = { query: string; category: string | null };
type Result = { spec: A2uiSpec; count: number; category: string | null };

export const ProductSearchToolUI = makeAssistantToolUI<Args, Result>({
  toolName: "search_products",
  render: function SearchRender({ args, result, status }) {
    // Publish the agent's own A2UI spec into the canvas once it's ready.
    useEffect(() => {
      if (result?.spec && args?.query) {
        canvasStore.showSpec(result.spec, args.query, result.count);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [result?.count, args?.query]);

    if (status.type === "running" || !result) {
      return (
        <div className="tool-loading">
          <Loader2 size={16} className="spin" />
          Searching the catalog for “{args?.query ?? "items"}”…
        </div>
      );
    }

    return (
      <button className="tool-summary" onClick={() => canvasStore.setTab("results")}>
        <span className="tool-summary-badge"><Sparkles size={13} /> A2UI</span>
        <span className="tool-summary-text">
          Found <strong>{result.count}</strong> {result.count === 1 ? "match" : "matches"} for “{args.query}”
          <em> — opened in the Canvas</em>
        </span>
        <ArrowRight size={16} className="tool-summary-arrow" />
      </button>
    );
  },
});
