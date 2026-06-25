// The responsive shell that gives the Claude/ChatGPT "artifact" behavior:
// - chat is a clean centered column until rich content exists
// - when results/details appear, a panel opens on the RIGHT (web) or as a
//   full-screen sheet (mobile)
// - a floating pill lets you reopen the panel after closing it
import { LayoutPanelLeft } from "lucide-react";
import { canvasStore, useCanvas } from "../lib/canvasStore";
import { Thread } from "./Thread";
import { Canvas } from "./Canvas";

export function Workspace() {
  const { open, results, saved, bag } = useCanvas();
  const hasContent = results.kind !== "empty" || saved.length > 0 || bag.length > 0;

  return (
    <main className={`workspace ${open ? "canvas-open" : "canvas-closed"}`}>
      <section className="chat-pane">
        <Thread />
        {!open && hasContent && (
          <button className="canvas-reopen" onClick={() => canvasStore.openCanvas()}>
            <LayoutPanelLeft size={16} />
            View results
            {bag.length > 0 && <span className="canvas-reopen-count">{bag.length}</span>}
          </button>
        )}
      </section>

      <aside className="canvas-pane" aria-hidden={!open}>
        <Canvas />
      </aside>
    </main>
  );
}
