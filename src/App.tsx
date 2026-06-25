import { useState } from "react";
import { AssistantRuntimeProvider, useLocalRuntime } from "@assistant-ui/react";
import { shopAdapter } from "./lib/runtime";
// import { TopTabs } from "./components/TopTabs";
import { Thread } from "./components/Thread";

export default function App() {
  // The local runtime drives the whole chat from our offline shop adapter.
  const runtime = useLocalRuntime(shopAdapter);
  const [active, setActive] = useState("StyleHub");

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <div className="app">
        <div className="surface">
          {/* <TopTabs active={active} onChange={setActive} /> */}
          {active === "StyleHub" ? (
            <Thread />
          ) : (
            <div className="placeholder">
              <div className="placeholder-card">
                <span className="placeholder-dot" />
                <strong>{active}</strong> is a showcase tab.
                <span>
                  Switch to <em>StyleHub</em> to chat and shop with A2UI cards.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </AssistantRuntimeProvider>
  );
}
