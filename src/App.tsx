import { AssistantRuntimeProvider, useLocalRuntime } from "@assistant-ui/react";
import { shopAdapter } from "./lib/runtime";
import { createA2AAdapter } from "./lib/a2a";
import { Thread } from "./components/Thread";
import { Canvas } from "./components/Canvas";

// ── The ONE seam to a real model ────────────────────────────────────────────
// By default the app uses a fully static, offline mock (`shopAdapter`).
// Set VITE_A2A_ENDPOINT in a .env file to point at a real A2A agent backend —
// it must emit A2UI specs per docs/A2UI_FORMAT.md. Nothing else changes.
const A2A_ENDPOINT = import.meta.env.VITE_A2A_ENDPOINT as string | undefined;
const adapter = A2A_ENDPOINT ? createA2AAdapter(A2A_ENDPOINT) : shopAdapter;

export default function App() {
  const runtime = useLocalRuntime(adapter);

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <div className="app">
        <div className="surface">
          <main className="workspace">
            <section className="chat-pane">
              <Thread />
            </section>
            <aside className="canvas-pane">
              <Canvas />
            </aside>
          </main>
        </div>
      </div>
    </AssistantRuntimeProvider>
  );
}
